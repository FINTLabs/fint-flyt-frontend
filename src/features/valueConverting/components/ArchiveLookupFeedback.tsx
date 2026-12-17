import { Button, InlineMessage, VStack } from '@navikt/ds-react';
import { useTranslation } from 'react-i18next';

export default function ArchiveLookupFeedback({
    failed,
    retry,
}: {
    failed: boolean;
    retry: () => void;
}) {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.valueConverting' });
    if (!failed) return null;
    return (
        <VStack gap="space-4">
            <InlineMessage status="error">{t('lookupError')}</InlineMessage>
            <Button type="button" variant="tertiary" size="small" onClick={retry}>
                {t('retryLookup')}
            </Button>
        </VStack>
    );
}
