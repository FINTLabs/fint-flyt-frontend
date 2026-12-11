import { Box, Button, HStack, Loader, Table, Tooltip } from '@navikt/ds-react';
import { format } from 'date-fns';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import useInstanceFlowTrackingRepository from '../../../shared/api/useInstanceFlowTrackingRepository';
import { IAlertMessage } from '../../../shared/types/TableTypes';
import { IInstanceEvents, IInstanceEventsResponse } from '../types/Event';
import InstanceEventCommentDialog from './InstanceEventCommentDialog';
import InstanceEventErrorDialog from './InstanceEventErrorDialog';
import { InstanceEventStatusWithText } from './InstanceEventStatusWithText';

type Props = {
    id: string;
    instanceId: string;
    sourceApplicationId: number;
    sourceApplicationIntegrationId: string;
    onError: (error: IAlertMessage | undefined) => void;
};

const InstancePanel: React.FunctionComponent<Props> = (props: Props) => {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.instances' });
    const InstanceFlowTrackingRepository = useInstanceFlowTrackingRepository();
    const [selectedRow, setSelectedRow] = useState<IInstanceEvents>();
    const [openErrorDialog, setOpenErrorDialog] = React.useState(false);
    const [openCommentDialog, setOpenCommentDialog] = React.useState(false);
    const [selectedInstances, setSelectedInstances] = useState<IInstanceEventsResponse>();
    const [rowCount, setRowCount] = useState<string>('10');

    const showCreatedByColumn = selectedInstances?.content.some(
        (event) => event.createdByActor?.type === 'USER'
    );
    const showCommentColumn = selectedInstances?.content.some((event) => Boolean(event.comment));

    useEffect(() => {
        getSelectedInstances(
            rowCount,
            'timestamp,desc',
            props.sourceApplicationId,
            props.instanceId,
            props.sourceApplicationIntegrationId
        );
    }, [rowCount]);

    const getSelectedInstances = async (
        rowCount: string,
        sortProperty: string,
        sourceApplicationId: number,
        instanceId: string,
        sourceApplicationIntegrationId: string
    ) => {
        props.onError(undefined);
        try {
            const eventResponse = await InstanceFlowTrackingRepository.getEventsByInstanceId(
                rowCount,
                sortProperty,
                sourceApplicationIntegrationId,
                sourceApplicationId,
                instanceId
            );
            const events: IInstanceEventsResponse = eventResponse.data;

            if (events) {
                events.content.sort(
                    (a: IInstanceEvents, b: IInstanceEvents) =>
                        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
                );
                setSelectedInstances(events);
            } else {
                props.onError({ message: t('errorMessage') });
            }
        } catch (e) {
            props.onError({ message: t('errorMessage') });
            console.error('Error: ', e);
        }
    };

    return (
        <>
            <Box id={props.id} padding="space-16" background={"neutral-soft"} borderRadius="12">
                {selectedInstances && selectedInstances.content.length > 0 ? (
                    <Box>
                        <InstanceEventErrorDialog
                            errors={selectedRow?.errors}
                            open={openErrorDialog}
                            setOpen={setOpenErrorDialog}
                            isScrubbed={selectedRow?.isScrubbed}
                        />
                        <InstanceEventCommentDialog
                            comment={selectedRow?.comment}
                            open={openCommentDialog}
                            onClose={() => setOpenCommentDialog(false)}
                        />
                        <Table size={'small'}>
                            <Table.Header>
                                <Table.Row>
                                    <Table.HeaderCell scope="col">
                                        {t('table.column.timestamp')}
                                    </Table.HeaderCell>
                                    <Table.HeaderCell scope="col">
                                        {t('table.column.event')}
                                    </Table.HeaderCell>
                                    {showCreatedByColumn && (
                                        <Table.HeaderCell scope="col">
                                            {t('table.column.createdBy')}
                                        </Table.HeaderCell>
                                    )}
                                    {showCommentColumn && (
                                        <Table.HeaderCell scope="col">
                                            {t('table.column.comment')}
                                        </Table.HeaderCell>
                                    )}
                                    <Tooltip content={t('table.column.archiveInstanceId')}>
                                        <Table.HeaderCell scope="col">
                                            {t('table.column.archiveInstanceIdShort')}
                                        </Table.HeaderCell>
                                    </Tooltip>
                                    <Tooltip content={t('table.column.configurationId')}>
                                        <Table.HeaderCell scope="col">
                                            {t('table.column.configurationIdShort')}
                                        </Table.HeaderCell>
                                    </Tooltip>
                                    <Table.HeaderCell scope="col">
                                        {t('table.column.correlationId')}
                                    </Table.HeaderCell>
                                </Table.Row>
                            </Table.Header>
                            <Table.Body>
                                {selectedInstances?.content.map((instanceEvent, i) => {
                                    return (
                                        <Table.Row key={i}>
                                            <Table.DataCell>
                                                {format(instanceEvent.timestamp, 'dd/MM/yy HH:mm')}
                                            </Table.DataCell>
                                            <Table.DataCell>
                                                <InstanceEventStatusWithText
                                                    event={instanceEvent.category}
                                                    onShowError={
                                                        instanceEvent.type === 'ERROR'
                                                            ? () => {
                                                                  setSelectedRow(instanceEvent);
                                                                  setOpenErrorDialog(true);
                                                              }
                                                            : undefined
                                                    }
                                                />
                                            </Table.DataCell>
                                            {showCreatedByColumn && (
                                                <Table.DataCell>
                                                    {instanceEvent.createdByActor?.type ===
                                                        'USER' && instanceEvent.createdBy}
                                                </Table.DataCell>
                                            )}
                                            {showCommentColumn && (
                                                <Table.DataCell>
                                                    {instanceEvent.comment && (
                                                        <Button
                                                            type="button"
                                                            size="xsmall"
                                                            variant="tertiary"
                                                            onClick={() => {
                                                                setSelectedRow(instanceEvent);
                                                                setOpenCommentDialog(true);
                                                            }}
                                                        >
                                                            {t('showComment')}
                                                        </Button>
                                                    )}
                                                </Table.DataCell>
                                            )}
                                            <Table.DataCell>
                                                {
                                                    instanceEvent.instanceFlowHeaders
                                                        .archiveInstanceId
                                                }
                                            </Table.DataCell>
                                            <Table.DataCell>
                                                {instanceEvent.instanceFlowHeaders.configurationId}
                                            </Table.DataCell>
                                            <Table.DataCell>
                                                {instanceEvent.instanceFlowHeaders.correlationId}
                                            </Table.DataCell>
                                        </Table.Row>
                                    );
                                })}
                            </Table.Body>
                        </Table>
                    </Box>
                ) : (
                    <Loader />
                )}
                <HStack justify={'center'} marginBlock="space-20 space-0">
                    {!selectedInstances?.last && (
                        <>
                            <Button
                                variant="secondary"
                                size={'xsmall'}
                                onClick={() => setRowCount((prev) => String(Number(prev) + 10))}
                            >
                                {t('filter.loadMore')}
                            </Button>
                        </>
                    )}
                </HStack>
            </Box>
        </>
    );
};

export default InstancePanel;
