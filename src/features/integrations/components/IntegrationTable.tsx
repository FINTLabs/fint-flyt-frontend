import { Button, HStack, SortState, Table } from '@navikt/ds-react';
import { useContext, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import useInstanceFlowTrackingRepository from '../../../shared/api/useInstanceFlowTrackingRepository';
import useIntegrationConfigurationRepository from '../../../shared/api/useIntegrationConfigurationRepository';
import { CustomSelect } from '../../../shared/components/table/pagination/CustomSelect';
import TableLoader from '../../../shared/components/table/TableLoader';
import { useTablePageError } from '../../../shared/components/table/TablePageContext';
import { AuthorizationContext } from '../../../shared/context/AuthorizationContext';
import { SourceApplicationContext } from '../../../shared/context/SourceApplicationContext';
import { sourceApplicationsToSelectable } from '../../../shared/util/formUtil';
import {
    getDestinationDisplayName,
    getStateDisplayName,
    handleSortByColumn,
    toApiSortDirection,
} from '../../../shared/util/tableUtil';
import { ISourceApplication } from '../../configuration/types/SourceApplication';
import { IIntegrationDetailedStatistics } from '../../instances/types/Event';
import { IIntegration } from '../../newIntegration/types/Integration';
import IntegrationPanel from './IntegrationPanel';
import {
    EMPTY_INTEGRATION_FILTERS,
    IntegrationFilters,
    IntegrationToolbar,
} from './IntegrationToolbar';

const PAGE_SIZES = [10, 25, 50, 100].map((size) => ({ value: size, label: String(size) }));

type IntegrationQuery = {
    page: number;
    size: number;
    filters: IntegrationFilters;
    sort?: SortState;
};

const EMPTY_LIST = { content: [] as IIntegration[], nextPage: 0, totalPages: 0 };

function IntegrationTable({ id }: { id: string }) {
    const { getIntegrations } = useIntegrationConfigurationRepository();
    const { getStatisticsForIntegrations } = useInstanceFlowTrackingRepository();
    const { latestMetadata } = useContext(SourceApplicationContext);
    const { getAllSourceApplications, getActiveUserSourceApps } = useContext(AuthorizationContext);

    const { t } = useTranslation('translations', { keyPrefix: 'pages.integrations' });
    const onError = useTablePageError();

    const [query, setQuery] = useState<IntegrationQuery>({
        page: 0,
        size: 50,
        filters: EMPTY_INTEGRATION_FILTERS,
    });
    const [integrations, setIntegrations] = useState(EMPTY_LIST);
    const [sourceApplications, setSourceApplications] = useState<ISourceApplication[]>([]);
    const [authorizedSourceApplicationIds, setAuthorizedSourceApplicationIds] = useState<string[]>(
        []
    );
    const [detailedStats, setDetailedStats] = useState<IIntegrationDetailedStatistics[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [fetchedContentIds, setFetchedContentIds] = useState<string[]>([]);

    const integrationNames = useMemo(
        () =>
            new Map(
                latestMetadata?.map((metadata) => [
                    `${metadata.sourceApplicationId}:${metadata.sourceApplicationIntegrationId}`,
                    metadata.integrationDisplayName,
                ])
            ),
        [latestMetadata]
    );

    useEffect(() => {
        let active = true;
        void Promise.all([getAllSourceApplications(false), getActiveUserSourceApps()]).then(
            ([applications, authorizedIds]) => {
                if (active) {
                    setSourceApplications(applications);
                    setAuthorizedSourceApplicationIds(authorizedIds);
                }
            }
        );
        return () => {
            active = false;
        };
    }, [getAllSourceApplications, getActiveUserSourceApps]);

    const loadIntegrations = useEffectEvent(
        async (request: IntegrationQuery, signal: AbortSignal) => {
            onError(undefined);

            try {
                const { data } = await getIntegrations(
                    request.page,
                    request.size,
                    request.sort?.orderBy,
                    toApiSortDirection(request.sort?.direction),
                    request.filters,
                    signal
                );
                if (signal.aborted) return;

                setIntegrations((previous) => {
                    const previousIds = new Set(
                        previous.content.map((integration) => integration.id)
                    );
                    const content =
                        request.page === 0
                            ? data.content
                            : [
                                  ...previous.content,
                                  ...data.content.filter(
                                      (integration) => !previousIds.has(integration.id)
                                  ),
                              ];
                    return {
                        content,
                        nextPage: request.page + 1,
                        totalPages: data.totalPages ?? 0,
                    };
                });

                const ids = data.content.flatMap(({ id }) => (id === undefined ? [] : [id]));
                if (ids.length) {
                    const stats = await getStatisticsForIntegrations(ids).catch((error) => {
                        console.error(error);
                    });
                    if (stats && !signal.aborted) {
                        setDetailedStats((previous) => [...previous, ...stats.data.content]);
                    }
                }
            } catch (error) {
                if (!signal.aborted) {
                    onError({ message: t('errorMessage') });
                    console.error(error);
                }
            } finally {
                if (!signal.aborted) setIsLoading(false);
            }
        }
    );

    useEffect(() => {
        const controller = new AbortController();
        void loadIntegrations(query, controller.signal);
        return () => controller.abort();
    }, [query]);

    function resetQuery(changes: Partial<Omit<IntegrationQuery, 'page'>>) {
        setIntegrations(EMPTY_LIST);
        setDetailedStats([]);
        setFetchedContentIds([]);
        setIsLoading(true);
        setQuery((previous) => ({ ...previous, ...changes, page: 0 }));
    }

    const sourceApplicationOptions = sourceApplicationsToSelectable(
        sourceApplications.filter((application) =>
            authorizedSourceApplicationIds.includes(String(application.id))
        )
    );

    const table = (
        <Table
            sort={query.sort}
            onSortChange={(sortKey) =>
                handleSortByColumn(sortKey, query.sort, (sort) => resetQuery({ sort }))
            }
            id={id}
        >
            <Table.Header>
                <Table.Row>
                    <Table.ColumnHeader />
                    <Table.ColumnHeader align={'center'} sortKey="id" sortable>
                        {t('table.column.id')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader>{t('table.column.sourceApplicationId')}</Table.ColumnHeader>
                    <Table.ColumnHeader sortKey="sourceApplicationIntegrationId" sortable>
                        {t('table.column.sourceApplicationIntegrationId')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader>
                        {t('table.column.sourceApplicationIntegrationIdDisplayName')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader>{t('table.column.destination')}</Table.ColumnHeader>
                    <Table.ColumnHeader sortKey="state" sortable>
                        {t('table.column.state')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader align={'center'}>
                        {t('table.column.total')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader align={'center'}>
                        {t('table.column.inProgress')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader align={'center'}>
                        {t('table.column.transferred')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader align={'center'}>
                        {t('table.column.aborted')}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader align={'center'}>
                        {t('table.column.failed')}
                    </Table.ColumnHeader>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                {isLoading && integrations.content.length === 0 ? (
                    <TableLoader columnLength={12} />
                ) : integrations.content.length === 0 ? (
                    <Table.Row>
                        <Table.DataCell colSpan={12}>{t('table.noElements')}</Table.DataCell>
                    </Table.Row>
                ) : (
                    integrations.content.map((value, i) => {
                        const displayName =
                            integrationNames.get(
                                `${value.sourceApplicationId}:${value.sourceApplicationIntegrationId}`
                            ) ?? value.displayName;
                        const stats = detailedStats.find((stat) => stat.integrationId === value.id);
                        return (
                            <Table.ExpandableRow
                                expandOnRowClick
                                key={value.id ?? i}
                                onOpenChange={(open) => {
                                    setFetchedContentIds((prev) => {
                                        if (open && value.id) {
                                            return prev.includes(value.id)
                                                ? prev
                                                : [...prev, value.id];
                                        }
                                        return prev;
                                    });
                                }}
                                content={
                                    fetchedContentIds.find((id) => value.id === id) && (
                                        <IntegrationPanel
                                            id={'panel-' + i}
                                            onError={(error) => {
                                                onError(error);
                                            }}
                                            integration={{ ...value, displayName }}
                                        />
                                    )
                                }
                            >
                                <Table.DataCell align={'center'}>{value.id}</Table.DataCell>
                                <Table.DataCell scope="row">
                                    {
                                        sourceApplications.find(
                                            (sa) => sa.id === Number(value.sourceApplicationId)
                                        )?.displayName
                                    }
                                </Table.DataCell>
                                <Table.DataCell>
                                    {value.sourceApplicationIntegrationId}
                                </Table.DataCell>
                                <Table.DataCell>{displayName}</Table.DataCell>
                                <Table.DataCell>
                                    {getDestinationDisplayName(value.destination ?? '')}
                                </Table.DataCell>
                                <Table.DataCell>
                                    {getStateDisplayName(value.state ?? '')}
                                </Table.DataCell>
                                {isLoading && !stats ? (
                                    <TableLoader columnLength={5} type={'cells'} />
                                ) : (
                                    <>
                                        <Table.DataCell
                                            align={'center'}
                                            data-testid={`integration-${i}-total`}
                                        >
                                            {stats?.total || '-'}
                                        </Table.DataCell>
                                        <Table.DataCell align={'center'}>
                                            {stats?.inProgress || '-'}
                                        </Table.DataCell>
                                        <Table.DataCell align={'center'}>
                                            {stats?.transferred || '-'}
                                        </Table.DataCell>
                                        <Table.DataCell
                                            align={'center'}
                                            data-testid={`integration-${i}-aborted`}
                                        >
                                            {stats?.aborted || '-'}
                                        </Table.DataCell>
                                        <Table.DataCell align={'center'}>
                                            {stats?.failed || '-'}
                                        </Table.DataCell>
                                    </>
                                )}
                            </Table.ExpandableRow>
                        );
                    })
                )}
            </Table.Body>
        </Table>
    );

    return (
        <>
            <IntegrationToolbar
                sourceApplicationOptions={sourceApplicationOptions}
                filters={query.filters}
                onApply={(filters) => resetQuery({ filters })}
            />
            {table}
            <HStack justify="center" gap="10">
                <CustomSelect
                    options={PAGE_SIZES}
                    label={t('numberPerPage')}
                    hideLabel
                    value={query.size}
                    onChange={(size) => resetQuery({ size: Number(size) })}
                />
                {integrations.nextPage < integrations.totalPages && (
                    <Button
                        type="button"
                        variant="secondary"
                        size="small"
                        loading={isLoading}
                        onClick={() => {
                            setIsLoading(true);
                            setQuery((previous) => ({ ...previous, page: integrations.nextPage }));
                        }}
                    >
                        {t('filter.loadMore')}
                    </Button>
                )}
            </HStack>
        </>
    );
}

export default IntegrationTable;
