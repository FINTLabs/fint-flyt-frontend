import { Button, HStack, Select, UNSAFE_Combobox } from '@navikt/ds-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';

import { PlusIcon } from '../../../shared/components/icons';
import { FilterDropdownMenu } from '../../../shared/components/table/FilterDropdownMenu';
import { TableToolbar } from '../../../shared/components/table/TableToolbar';
import { ISelect } from '../../../shared/types/Select';

export type IntegrationFilters = {
    sourceApplicationIds: string[];
    state: string;
};

export const EMPTY_INTEGRATION_FILTERS: IntegrationFilters = {
    sourceApplicationIds: [],
    state: '',
};

type Props = {
    sourceApplicationOptions: ISelect[];
    filters: IntegrationFilters;
    onApply: (filters: IntegrationFilters) => void;
};

export function IntegrationToolbar({ sourceApplicationOptions, filters, onApply }: Props) {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.integrations' });
    const [draft, setDraft] = useState(filters);

    return (
        <TableToolbar
            start={
                <FilterDropdownMenu
                    defaultActiveId="source-application"
                    numberOfActiveFilters={
                        filters.sourceApplicationIds.length + Number(!!filters.state)
                    }
                    triggerLabel={t('filter.trigger')}
                    clearLabel={t('filter.reset')}
                    searchLabel={t('filter.apply')}
                    onClear={() => {
                        setDraft(EMPTY_INTEGRATION_FILTERS);
                        onApply(EMPTY_INTEGRATION_FILTERS);
                    }}
                    onSave={() => onApply(draft)}
                    sections={[
                        {
                            id: 'source-application',
                            label: t('table.column.sourceApplicationId'),
                            content: (
                                <UNSAFE_Combobox
                                    label={t('filter.sourceApplication')}
                                    size="small"
                                    options={sourceApplicationOptions}
                                    isMultiSelect
                                    selectedOptions={sourceApplicationOptions.filter((option) =>
                                        draft.sourceApplicationIds.includes(option.value)
                                    )}
                                    onToggleSelected={(id, isSelected) =>
                                        setDraft((current) => ({
                                            ...current,
                                            sourceApplicationIds: isSelected
                                                ? [...current.sourceApplicationIds, id]
                                                : current.sourceApplicationIds.filter(
                                                      (value) => value !== id
                                                  ),
                                        }))
                                    }
                                />
                            ),
                        },
                        {
                            id: 'status',
                            label: t('table.column.state'),
                            content: (
                                <Select
                                    label={t('table.column.state')}
                                    size="small"
                                    value={draft.state}
                                    onChange={(event) =>
                                        setDraft({ ...draft, state: event.target.value })
                                    }
                                >
                                    <option value="">{t('filter.all')}</option>
                                    <option value="ACTIVE">{t('filter.active')}</option>
                                    <option value="DEACTIVATED">{t('filter.deactivated')}</option>
                                </Select>
                            ),
                        },
                    ]}
                />
            }
            end={
                <HStack gap="2" align="center">
                    <Button
                        as={RouterLink}
                        to="/integration/new"
                        size="small"
                        icon={<PlusIcon aria-hidden />}
                    >
                        {t('button.newIntegration')}
                    </Button>
                </HStack>
            }
        />
    );
}
