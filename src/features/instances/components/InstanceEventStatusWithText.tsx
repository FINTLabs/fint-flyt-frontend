import { BodyShort, HStack, Link, Tooltip, VStack } from '@navikt/ds-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
    CheckmarkCircleFillIcon,
    InformationSquareFillIcon,
    MinusCircleIcon,
    PersonPencilFillIcon,
    XMarkOctagonFillIcon,
} from '../../../shared/components/icons';

type InstanceEventStatusWithTextProps = {
    event: string;
    onShowError?: () => void;
};

type InstanceStatusWithTextProps = {
    status: string;
};

type IconProps = {
    text: string;
};

const errorEvents = new Set([
    'FAILED',
    'ERROR',
    'INSTANCE_RECEIVAL_ERROR',
    'INSTANCE_DISPATCHING_ERROR',
    'INSTANCE_MAPPING_ERROR',
]);

const ErrorIcon = ({ text }: IconProps) => (
    <XMarkOctagonFillIcon color="var(--ax-text-danger-subtle)" title={text} fontSize="1.5rem" />
);

const SuccessIcon = ({ text }: IconProps) => (
    <CheckmarkCircleFillIcon color="var(--ax-text-success-subtle)" title={text} fontSize="1.5rem" />
);

const InfoIcon = ({ text }: IconProps) => (
    <InformationSquareFillIcon title={text} fontSize="1.5rem" color="var(--ax-text-info-subtle)" />
);

const CancelIcon = ({ text }: IconProps) => (
    <MinusCircleIcon title={text} fontSize="1.5rem" color="var(--ax-text-neutral-subtle)" />
);

const ManuallyProcessedIcon = ({ text, success }: IconProps & { success: boolean }) => (
    <PersonPencilFillIcon
        title={text}
        fontSize="1.5rem"
        color={success ? 'var(--ax-text-success-subtle)' : 'var(--ax-text-neutral-subtle)'}
    />
);

const StatusIcon = ({ status, text }: { status: string; text: string }) => {
    if (status === 'FAILED' || status === 'ERROR') {
        return <ErrorIcon text={text} />;
    } else if (status === 'TRANSFERRED' || status === 'SUCCESS') {
        return <SuccessIcon text={text} />;
    } else if (status === 'ABORTED') {
        return <CancelIcon text={text} />;
    } else if (status === 'INSTANCE_MANUALLY_PROCESSED') {
        return <ManuallyProcessedIcon text={text} success={true} />;
    } else if (status === 'INSTANCE_MANUALLY_REJECTED') {
        return <ManuallyProcessedIcon text={text} success={false} />;
    } else {
        return <InfoIcon text={text} />;
    }
};

const InstanceStatusWithTooltip = ({ status }: InstanceStatusWithTextProps) => {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.instances' });
    const text = useMemo(() => t(status), []);

    return (
        <Tooltip content={text}>
            <VStack align={'center'}>
                <StatusIcon status={status} text={text} />
            </VStack>
        </Tooltip>
    );
};

const InstanceEventStatusWithText = ({ event, onShowError }: InstanceEventStatusWithTextProps) => {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.instances' });
    const eventText = useMemo(() => t(`filter.associatedEventNames.${event}`), [event]);

    const eventIconType = useMemo(() => {
        if (errorEvents.has(event)) {
            return 'ERROR';
        } else if (event === 'INSTANCE_DISPATCHED') {
            return 'SUCCESS';
        } else {
            return event;
        }
    }, [event]);

    return (
        <HStack align={'center'} gap="space-8" wrap={false}>
            <StatusIcon status={eventIconType} text={eventText} />
            <BodyShort>
                {eventText}.
                {onShowError && (
                    <>
                        {` `}
                        <Link style={{ cursor: 'pointer' }} onClick={onShowError}>
                            {t('showError')}
                        </Link>
                    </>
                )}
            </BodyShort>
        </HStack>
    );
};

export { InstanceEventStatusWithText, InstanceStatusWithTooltip };
