import { ActionMenu, Button, HStack } from '@navikt/ds-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChevronDownIcon } from '../../../../shared/components/icons';
import { useInstanceFilters } from '../FilterContext';

export default function QuickFiltersDropdownMenu() {
    const { t } = useTranslation('translations', {
        keyPrefix: 'pages.instances.filter.quickFilter',
    });
    const { setQuickFilters } = useInstanceFilters();

    const [isOpen, setIsOpen] = useState(false);

    const handleSelectOption = (key: string) => {
        if (key === 'tryAgain') {
            setQuickFilters({
                statuses: ['FAILED'],
                storageStatuses: ['STORED'],
            });
        } else if (key === 'failedToday') {
            setQuickFilters({
                statuses: ['FAILED'],
                timeCurrentPeriod: 'TODAY',
            });
        }

        setIsOpen(false);
    };

    return (
        <ActionMenu open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
            <ActionMenu.Trigger>
                <Button
                    data-color="neutral"
                    variant="secondary-neutral"
                    icon={<ChevronDownIcon aria-hidden />}
                    iconPosition="right"
                    className={'table-toolbar-button right'}
                    size={'small'}
                >
                    <HStack gap="space-8">{t('title')}</HStack>
                </Button>
            </ActionMenu.Trigger>
            <ActionMenu.Content>
                <ActionMenu.Item onClick={() => handleSelectOption('tryAgain')}>
                    {t('tryAgain')}
                </ActionMenu.Item>
                <ActionMenu.Item onClick={() => handleSelectOption('failedToday')}>
                    {t('failedToday')}
                </ActionMenu.Item>
            </ActionMenu.Content>
        </ActionMenu>
    );
}
