import { Table } from '@navikt/ds-react';
import { useCallback, useContext, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import useInstanceFlowTrackingRepository from '../../../shared/api/useInstanceFlowTrackingRepository';
import useIntegrationConfigurationRepository from '../../../shared/api/useIntegrationConfigurationRepository';
import TableLoader from '../../../shared/components/table/TableLoader';
import {
    useTablePageError,
    useTablePagination,
} from '../../../shared/components/table/TablePageContext';
import { AuthorizationContext } from '../../../shared/context/AuthorizationContext';
import { SourceApplicationContext } from '../../../shared/context/SourceApplicationContext';
import { sourceApplicationsToSelectable } from '../../../shared/util/formUtil';
import { getDestinationDisplayName, getStateDisplayName } from '../../../shared/util/tableUtil';
import { ISourceApplication } from '../../configuration/types/SourceApplication';
import { IIntegrationDetailedStatistics } from '../../instances/types/Event';
import { IIntegration } from '../../newIntegration/types/Integration';
import {
    DEFAULT_INTEGRATION_SORT,
    INTEGRATION_SORT_COLUMNS,
    IntegrationSort,
    IntegrationSortColumn,
    isIntegrationSortColumn,
} from '../integrationSort';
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
    sort?: IntegrationSort[];
    reloadPreviousPages?: boolean;
};

const EMPTY_LIST = {
    content: [] as IIntegration[],
    nextPage: 0,
    totalPages: 0,
    needsPageReconciliation: false,
};

function IntegrationTable({ id }: { id: string }) {
    const { getIntegrations } = useIntegrationConfigurationRepository();
    const { getStatisticsForIntegrations } = useInstanceFlowTrackingRepository();
    const { latestMetadata } = useContext(SourceApplicationContext);
    const { getAllSourceApplications, getActiveUserSourceApps } = useContext(AuthorizationContext);

    const { t } = useTranslation('translations', { keyPrefix: 'pages.integrations' });
    const onError = useTablePageError();
    const { setPaginationMeta } = useTablePagination();

    const [query, setQuery] = useState<IntegrationQuery>({
        page: 0,
        size: 25,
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
                const firstPage = request.reloadPreviousPages ? 0 : request.page;
                const responses = await Promise.all(
                    Array.from({ length: request.page - firstPage + 1 }, (_, index) =>
                        getIntegrations(firstPage + index, request.size, {
                            sort: request.sort,
                            filters: request.filters,
                            signal,
                        })
                    )
                );
                if (signal.aborted) return;

                const loadedIds = new Set(
                    request.page === 0 ? [] : integrations.content.map(({ id }) => id)
                );
                const newIntegrations = responses.flatMap(({ data }) => data.content).filter(
                    ({ id }) => {
                        if (id === undefined) return true;
                        if (loadedIds.has(id)) return false;
                        loadedIds.add(id);
                        return true;
                    }
                );
                setIntegrations((previous) => ({
                    ...previous,
                    content:
                        request.page === 0
                            ? newIntegrations
                            : [...previous.content, ...newIntegrations],
                    nextPage: request.page + 1,
                    totalPages: responses.at(-1)?.data.totalPages ?? 0,
                }));

                const ids = newIntegrations.flatMap(({ id }) => (id === undefined ? [] : [id]));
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
                    if (request.reloadPreviousPages) {
                        setIntegrations((previous) => ({
                            ...previous,
                            needsPageReconciliation: true,
                        }));
                    }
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

    const resetQuery = useCallback(
        (changes: Partial<Pick<IntegrationQuery, 'size' | 'filters' | 'sort'>>) => {
            setIntegrations(EMPTY_LIST);
            setDetailedStats([]);
            setFetchedContentIds([]);
            setIsLoading(true);
            setQuery((previous) => ({
                ...previous,
                ...changes,
                page: 0,
                reloadPreviousPages: false,
            }));
        },
        []
    );

    function applyIntegrationUpdate(
        id: string,
        change: Pick<IIntegration, 'state' | 'activeConfigurationId'>
    ) {
        setIntegrations((previous) => {
            const updated = previous.content.find((integration) => integration.id === id);
            if (!updated) return previous;

            return {
                ...previous,
                // A status change can move the integration across server-side page boundaries.
                needsPageReconciliation:
                    previous.needsPageReconciliation || updated.state !== change.state,
                content: previous.content.flatMap((integration) => {
                    if (integration.id !== id) return [integration];
                    if (query.filters.state && query.filters.state !== change.state) return [];
                    return [{ ...integration, ...change }];
                }),
            };
        });
    }

    const { nextPage, totalPages, needsPageReconciliation } = integrations;
    useEffect(() => {
        setPaginationMeta({
            loadMoreControls: {
                size: query.size,
                options: PAGE_SIZES,
                sizeLabel: t('numberPerPage'),
                loadMoreLabel: t('filter.loadMore'),
                onSizeChange: (size) => resetQuery({ size }),
                isLoading,
                onLoadMore:
                    nextPage < totalPages
                        ? () => {
                              setIsLoading(true);
                              setIntegrations((previous) => ({
                                  ...previous,
                                  needsPageReconciliation: false,
                              }));
                              setQuery((previous) => ({
                                  ...previous,
                                  page: nextPage,
                                  reloadPreviousPages: needsPageReconciliation,
                              }));
                          }
                        : undefined,
            },
        });
    }, [
        isLoading,
        needsPageReconciliation,
        nextPage,
        query.size,
        resetQuery,
        setPaginationMeta,
        t,
        totalPages,
    ]);

    const sourceApplicationOptions = sourceApplicationsToSelectable(
        sourceApplications.filter((application) =>
            authorizedSourceApplicationIds.includes(String(application.id))
        )
    );

    const appliedSort = query.sort ?? DEFAULT_INTEGRATION_SORT;
    const primarySort = appliedSort[0];

    function sortByColumn(orderBy: string) {
        if (!isIntegrationSortColumn(orderBy)) return;

        if (
            query.sort?.length === 1 &&
            primarySort.orderBy === orderBy &&
            primarySort.direction === 'descending'
        ) {
            resetQuery({ sort: undefined });
        } else {
            const direction =
                primarySort.orderBy === orderBy && primarySort.direction === 'ascending'
                    ? 'descending'
                    : 'ascending';
            resetQuery({ sort: [{ orderBy, direction }] });
        }
    }

    function sortableHeader(column: IntegrationSortColumn) {
        const index = appliedSort.findIndex(({ orderBy }) => orderBy === column);
        const criterion = appliedSort[index];
        const secondaryDirection =
            index > 0 ? (criterion.direction === 'ascending' ? '↑' : '↓') : '';
        return (
            <Table.ColumnHeader
                align={column === 'id' ? 'center' : undefined}
                sortKey={column}
                sortable
            >
                {t(`table.column.${INTEGRATION_SORT_COLUMNS[column]}`)}
                {criterion && appliedSort.length > 1 && (
                    <>
                        <span
                            aria-hidden="true"
                            className="integration-sort-priority"
                            data-sort-priority={`${index + 1}${secondaryDirection}`}
                        />
                        <span className="sr-only">
                            {' '}
                            {t('sort.priorityDescription', {
                                priority: index + 1,
                                direction: t(`sort.${criterion.direction}`),
                            })}
                        </span>
                    </>
                )}
            </Table.ColumnHeader>
        );
    }

    const table = (
        <Table sort={primarySort} onSortChange={sortByColumn} id={id}>
            <Table.Header>
                <Table.Row>
                    <Table.ColumnHeader />
                    {sortableHeader('id')}
                    {sortableHeader('sourceApplicationName')}
                    {sortableHeader('sourceApplicationIntegrationId')}
                    {sortableHeader('integrationName')}
                    {sortableHeader('destinationLabel')}
                    {sortableHeader('state')}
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
                ) : nextPage > 0 && integrations.content.length === 0 ? (
                    <Table.Row>
                        <Table.DataCell colSpan={12}>{t('table.noIntegrations')}</Table.DataCell>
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
                                            key={`${value.state}:${value.activeConfigurationId ?? ''}`}
                                            id={'panel-' + i}
                                            onError={onError}
                                            onIntegrationUpdated={applyIntegrationUpdate}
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
                sort={query.sort}
                onApply={(filters, sort) => resetQuery({ filters, sort })}
            />
            {table}
        </>
    );
}

export default IntegrationTable;
