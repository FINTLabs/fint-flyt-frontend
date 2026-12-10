import {
    BodyShort,
    Button,
    Checkbox,
    CheckboxGroup,
    HStack,
    Select,
    VStack,
} from '@navikt/ds-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';

import { PlusIcon } from '../../../shared/components/icons';
import { ActiveFilterChip, ActiveFilters } from '../../../shared/components/table/ActiveFilters';
import { FilterDropdownMenu } from '../../../shared/components/table/FilterDropdownMenu';
import { TableToolbar } from '../../../shared/components/table/TableToolbar';
import { ISelect } from '../../../shared/types/Select';
import {
    DEFAULT_INTEGRATION_SORT,
    INTEGRATION_SORT_COLUMNS,
    IntegrationSort,
} from '../integrationSort';
import { IntegrationSortEditor } from './IntegrationSortEditor';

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
    sort?: IntegrationSort[];
    onApply: (filters: IntegrationFilters, sort?: IntegrationSort[]) => void;
};

export function IntegrationToolbar({ sourceApplicationOptions, filters, sort, onApply }: Props) {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.integrations' });
    const [draft, setDraft] = useState(filters);
    const [draftSort, setDraftSort] = useState(sort);
    const sortSummary = (sort ?? DEFAULT_INTEGRATION_SORT)
        .map(
            ({ orderBy, direction }) =>
                `${t(`table.column.${INTEGRATION_SORT_COLUMNS[orderBy]}`)} (${t(`sort.${direction}`)})`
        )
        .join(' → ');

    function applyFilters(next: IntegrationFilters) {
        setDraft(next);
        onApply(next, sort);
    }

    const clearFilters = () => applyFilters(EMPTY_INTEGRATION_FILTERS);
    const chips: ActiveFilterChip[] = filters.sourceApplicationIds.map((id) => {
        const name = sourceApplicationOptions.find((option) => option.value === id)?.label ?? id;
        return {
            key: `source-application-${id}`,
            label: `${t('table.column.sourceApplicationId')}: ${name}`,
            onRemove: () =>
                applyFilters({
                    ...filters,
                    sourceApplicationIds: filters.sourceApplicationIds.filter(
                        (value) => value !== id
                    ),
                }),
        };
    });

    if (filters.state) {
        const status = t(filters.state === 'ACTIVE' ? 'filter.active' : 'filter.deactivated');
        chips.push({
            key: 'status',
            label: `${t('table.column.state')}: ${status}`,
            onRemove: () => applyFilters({ ...filters, state: '' }),
        });
    }

    return (
        <TableToolbar
            start={
                <FilterDropdownMenu
                    className="integration-filter-menu"
                    defaultActiveId="source-application"
                    numberOfActiveFilters={chips.length}
                    triggerLabel={t('filter.trigger')}
                    clearLabel={t('filter.reset')}
                    searchLabel={t('filter.apply')}
                    onOpen={() => {
                        setDraft(filters);
                        setDraftSort(sort);
                    }}
                    onClear={() => onApply(EMPTY_INTEGRATION_FILTERS)}
                    onSave={() => onApply(draft, draftSort)}
                    sections={[
                        {
                            id: 'source-application',
                            label: t('table.column.sourceApplicationId'),
                            content: (
                                <CheckboxGroup
                                    legend={t('filter.sourceApplication')}
                                    size="small"
                                    value={draft.sourceApplicationIds}
                                    onChange={(sourceApplicationIds: string[]) =>
                                        setDraft((current) => ({
                                            ...current,
                                            sourceApplicationIds,
                                        }))
                                    }
                                >
                                    <VStack
                                        gap="1"
                                        className="integration-source-application-options"
                                        data-testid="source-application-options"
                                    >
                                        {sourceApplicationOptions.map(({ value, label }) => (
                                            <Checkbox key={value} value={value}>
                                                {label}
                                            </Checkbox>
                                        ))}
                                    </VStack>
                                </CheckboxGroup>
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
                        {
                            id: 'sort',
                            label: t('sort.label'),
                            content: (
                                <IntegrationSortEditor sort={draftSort} onChange={setDraftSort} />
                            ),
                        },
                    ]}
                />
            }
            footer={
                <VStack gap="2">
                    {chips.length > 0 && (
                        <ActiveFilters
                            chips={chips}
                            emptyLabel=""
                            removeAllLabel={t('filter.removeAll')}
                            onClearAll={clearFilters}
                        />
                    )}
                    <BodyShort size="small" aria-live="polite">
                        {t('sort.summary', { criteria: sortSummary })}
                    </BodyShort>
                </VStack>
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
