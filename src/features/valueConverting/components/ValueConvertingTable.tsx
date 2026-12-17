import { ActionMenu, Alert, BodyLong, Button, HStack, Modal, Table } from '@navikt/ds-react';
import React, { ReactElement, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import useIntegrationConfigurationRepository from '../../../shared/api/useIntegrationConfigurationRepository';
import {
    ArrowRightIcon,
    FilesIcon,
    PencilWritingIcon,
    TrashIcon,
} from '../../../shared/components/icons';
import TableLoader from '../../../shared/components/table/TableLoader';
import {
    useTablePageError,
    useTablePagination,
} from '../../../shared/components/table/TablePageContext';
import { TableRowActionsMenu } from '../../../shared/components/table/TableRowActionsMenu';
import { AuthorizationContext } from '../../../shared/context/AuthorizationContext';
import { IAlertContent } from '../../../shared/types/AlertContent';
import { Page } from '../../../shared/types/TableTypes';
import { getDestinationDisplayName } from '../../../shared/util/tableUtil';
import { formatTimestampToReadableText } from '../../../shared/util/timeAndDateUtils';
import { ISourceApplication } from '../../configuration/types/SourceApplication';
import { useValueConvertingFilters } from '../tableToolbar/FilterContext';
import { toApiDateTime } from '../tableToolbar/TimeFilter';
import { IValueConverting } from '../types/ValueConverting';
import { getVisibleOptionalColumns } from '../util/valueConvertingTableColumns';
import ValueConvertingPanel from './ValueConvertingPanel';

type Props = {
    onValueConvertingSelected: (id: number) => void;
    onValueConvertingEdit: (id: number) => void;
    onAlert: (content: IAlertContent) => void;
};

const ValueConvertingTable: React.FunctionComponent<Props> = (props: Props) => {
    const IntegrationConfigurationRepository = useIntegrationConfigurationRepository();
    const { getAllSourceApplications } = useContext(AuthorizationContext);

    const history = useNavigate();
    const onError = useTablePageError();
    const { rowsPerPage, setRowsPerPage, setPaginationMeta } = useTablePagination();
    const { t, i18n } = useTranslation('translations', { keyPrefix: 'pages.valueConverting' });
    const { appliedFilters: filters, refreshKey, refresh } = useValueConvertingFilters();

    const ref = useRef<HTMLDialogElement>(null);
    const [idToDelete, setIdToDelete] = useState<number | null>(null);

    const [sourceApplications, setSourceApplications] = useState<ISourceApplication[]>([]);
    const [valueConvertings, setValueConvertings] = useState<Page<IValueConverting> | undefined>();
    const [isLoading, setIsLoading] = useState(true);
    const [request, setRequest] = useState({ page: 0, refreshKey, size: rowsPerPage, revision: 0 });
    const page =
        request.refreshKey === refreshKey && request.size === rowsPerPage ? request.page : 0;

    const sourceAppDisplayNameById = useMemo(
        () => new Map(sourceApplications.map((app) => [app.id, app.displayName])),
        [sourceApplications]
    );

    const visibleOptionalColumns = useMemo(() => getVisibleOptionalColumns(filters), [filters]);

    useEffect(() => {
        setPaginationMeta({
            loadMoreControls: {
                size: rowsPerPage,
                options: [10, 25, 50, 100, 1000].map((value) => ({ value, label: String(value) })),
                sizeLabel: t('numberPerPage'),
                loadMoreLabel: t('loadMore'),
                onSizeChange: (size) => {
                    setRequest((previous) => ({
                        page: 0,
                        refreshKey,
                        size,
                        revision: previous.revision + 1,
                    }));
                    setRowsPerPage(size);
                },
                isLoading,
                onLoadMore: valueConvertings?.last
                    ? undefined
                    : () => {
                          if (isLoading) return;
                          setRequest((previous) => ({
                              page: valueConvertings ? (valueConvertings.number ?? 0) + 1 : 0,
                              refreshKey,
                              size: rowsPerPage,
                              revision: previous.revision + 1,
                          }));
                      },
            },
        });
    }, [
        valueConvertings,
        setPaginationMeta,
        rowsPerPage,
        setRowsPerPage,
        isLoading,
        refreshKey,
        t,
    ]);

    useEffect(() => {
        getAllSourceApplications(false).then(setSourceApplications);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        let active = true;
        onError(undefined);
        setIsLoading(true);
        if (page === 0) setValueConvertings(undefined);

        const sourceApplicationIds = filters.sourceApplicationIds
            .map(Number)
            .filter((id: number) => Number.isFinite(id));

        IntegrationConfigurationRepository.getValueConvertings({
            page,
            size: rowsPerPage,
            sortProperty: filters.sort.orderBy,
            sortDirection: filters.sort.direction,
            excludeConvertingMap: false,
            sourceApplicationIds:
                sourceApplicationIds.length > 0 ? sourceApplicationIds : undefined,
            createdFrom: filters.createdFrom ? toApiDateTime(filters.createdFrom) : undefined,
            createdTo: filters.createdTo ? toApiDateTime(filters.createdTo) : undefined,
            modifiedFrom: filters.modifiedFrom ? toApiDateTime(filters.modifiedFrom) : undefined,
            modifiedTo: filters.modifiedTo ? toApiDateTime(filters.modifiedTo) : undefined,
            fromTypeId: filters.fromTypeId ? filters.fromTypeId : undefined,
            toTypeId: filters.toTypeId ? filters.toTypeId : undefined,
            displayName: filters.displayName ? filters.displayName : undefined,
        })
            .then((valueConvertingResponse) => {
                if (!active) return;
                onError(undefined);
                const result = valueConvertingResponse.data;
                setValueConvertings((previous) => ({
                    ...result,
                    content:
                        page === 0
                            ? result.content
                            : [...(previous?.content ?? []), ...result.content],
                }));
            })
            .catch(() => {
                if (!active) return;
                onError({ message: t('errorMessage') });
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey, page, rowsPerPage, request.revision]);

    async function handleNewOrEditConvertingClick(id: number) {
        props.onValueConvertingSelected(id);
    }

    async function handleEditConvertingClick(id: number) {
        props.onValueConvertingEdit(id);
    }

    async function handleDeleteConvertingClick(id: number) {
        IntegrationConfigurationRepository.deleteValueConverting(id)
            .then(() => {
                refresh();
                props.onAlert({
                    severity: 'success',
                    message: t('deletedSuccessfully'),
                });
            })
            .catch(() => {
                props.onAlert({
                    severity: 'error',
                    message: t('deletedFailed'),
                });
            })
            .finally(() => {
                setIdToDelete(null);
                ref.current?.close();
            });
    }

    function openDeleteModal(id: number) {
        setIdToDelete(id);
        ref.current?.showModal();
    }

    function actionMenu(value: IValueConverting): ReactElement {
        return (
            <TableRowActionsMenu id={`value-converting-${value.id}`}>
                <ActionMenu.Item
                    onClick={() => {
                        handleNewOrEditConvertingClick(value.id).then(() =>
                            history('/valueconverting')
                        );
                    }}
                    icon={<FilesIcon />}
                >
                    {t('button.basedOn')}
                </ActionMenu.Item>
                <ActionMenu.Item
                    onClick={() => {
                        handleEditConvertingClick(value.id);
                    }}
                    icon={<PencilWritingIcon />}
                >
                    {t('button.edit')}
                </ActionMenu.Item>
                <ActionMenu.Divider />
                <ActionMenu.Item
                    onClick={() => {
                        openDeleteModal(value.id);
                    }}
                    icon={<TrashIcon />}
                    variant="danger"
                >
                    {t('button.delete')}
                </ActionMenu.Item>
            </TableRowActionsMenu>
        );
    }

    return (
        <>
            <Table id={'value-convertings-table'} size={'small'}>
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell scope="col"></Table.HeaderCell>
                        <Table.ColumnHeader scope="col">{t('column.id')}</Table.ColumnHeader>
                        <Table.ColumnHeader scope="col">
                            {t('column.displayName')}
                        </Table.ColumnHeader>
                        <Table.ColumnHeader scope="col">
                            {t('column.fromApplication')}
                        </Table.ColumnHeader>

                        <Table.ColumnHeader scope="col">{t('column.type')}</Table.ColumnHeader>
                        {visibleOptionalColumns.createdAt && (
                            <Table.ColumnHeader scope="col" align="center">
                                {t('column.createdAt')}
                            </Table.ColumnHeader>
                        )}
                        {visibleOptionalColumns.modifiedAt && (
                            <Table.ColumnHeader scope="col" align="center">
                                {t('column.modifiedAt')}
                            </Table.ColumnHeader>
                        )}
                        {visibleOptionalColumns.toApplication && (
                            <Table.ColumnHeader scope="col">
                                {t('column.toApplication')}
                            </Table.ColumnHeader>
                        )}
                        <Table.HeaderCell scope="col" align="right"></Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {!valueConvertings && <TableLoader columnLength={10} tableSize={'small'} />}
                    {valueConvertings?.content?.map((value, i) => {
                        return (
                            <Table.ExpandableRow
                                expandOnRowClick
                                id={'table-row-' + i}
                                key={value.id}
                                contentGutter="none"
                                content={
                                    <ValueConvertingPanel
                                        id={i}
                                        existingValueConverting={value}
                                        fromApplicationDisplayName={
                                            sourceAppDisplayNameById.get(value.fromApplicationId) ??
                                            value.fromApplicationId.toString()
                                        }
                                    />
                                }
                            >
                                <Table.DataCell scope="row">{value.id}</Table.DataCell>
                                <Table.DataCell scope="row">{value.displayName}</Table.DataCell>

                                <Table.DataCell scope="row">
                                    {sourceAppDisplayNameById.get(value.fromApplicationId) ??
                                        value.fromApplicationId}
                                </Table.DataCell>

                                <Table.DataCell scope="row">
                                    <HStack align="center" gap="space-8">
                                        {value.fromTypeId} <ArrowRightIcon /> {value.toTypeId}{' '}
                                    </HStack>
                                </Table.DataCell>

                                {visibleOptionalColumns.createdAt && (
                                    <Table.DataCell scope="row" align="center">
                                        {value.createdAt
                                            ? formatTimestampToReadableText(
                                                  value.createdAt,
                                                  i18n.language,
                                                  false
                                              )
                                            : ''}
                                    </Table.DataCell>
                                )}
                                {visibleOptionalColumns.modifiedAt && (
                                    <Table.DataCell scope="row" align="center">
                                        {value.lastModifiedAt
                                            ? formatTimestampToReadableText(
                                                  value.lastModifiedAt,
                                                  i18n.language,
                                                  false
                                              )
                                            : ''}
                                    </Table.DataCell>
                                )}

                                {visibleOptionalColumns.toApplication && (
                                    <Table.DataCell scope="row">
                                        {getDestinationDisplayName(value.toApplicationId)}
                                    </Table.DataCell>
                                )}
                                <Table.DataCell scope="row" align={'right'}>
                                    {actionMenu(value)}
                                </Table.DataCell>
                            </Table.ExpandableRow>
                        );
                    })}
                </Table.Body>
            </Table>
            {valueConvertings && valueConvertings.content.length === 0 && (
                <Alert variant="info">{t('column.noValueConvertings')}</Alert>
            )}
            <Modal
                ref={ref}
                size={'medium'}
                onClose={() => {
                    setIdToDelete(null);
                    ref.current?.close();
                }}
                header={{ heading: t('deleteModal.title') }}
            >
                <Modal.Body>
                    <BodyLong>{t('deleteModal.body')}</BodyLong>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        type="button"
                        variant="secondary"
                        size="small"
                        onClick={() => {
                            setIdToDelete(null);
                            ref.current?.close();
                        }}
                    >
                        {t('deleteModal.cancel')}
                    </Button>
                    <Button
                        type="button"
                        variant="danger"
                        size="small"
                        onClick={() => {
                            if (idToDelete != null) {
                                handleDeleteConvertingClick(idToDelete);
                            }
                        }}
                    >
                        {t('button.delete')}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ValueConvertingTable;
