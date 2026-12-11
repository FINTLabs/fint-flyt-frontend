import { Button, HStack, Select, VStack } from '@navikt/ds-react';
import { useTranslation } from 'react-i18next';

import {
    DEFAULT_INTEGRATION_SORT,
    INTEGRATION_SORT_COLUMNS,
    IntegrationSort,
    isIntegrationSortColumn,
} from '../integrationSort';

const columns = Object.keys(INTEGRATION_SORT_COLUMNS).filter(isIntegrationSortColumn);

type Props = {
    sort: IntegrationSort[] | undefined;
    onChange: (sort: IntegrationSort[] | undefined) => void;
};

export function IntegrationSortEditor({ sort, onChange }: Props) {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.integrations' });
    const criteria = sort ?? DEFAULT_INTEGRATION_SORT;
    const available = columns.filter(
        (column) => !criteria.some(({ orderBy }) => orderBy === column)
    );

    function update(index: number, changes: Partial<IntegrationSort>) {
        onChange(criteria.map((rule, i) => (i === index ? { ...rule, ...changes } : rule)));
    }

    function moveUp(index: number) {
        const next = [...criteria];
        [next[index - 1], next[index]] = [next[index], next[index - 1]];
        onChange(next);
    }

    return (
        <VStack gap="space-16" className="integration-sort-options">
            {criteria.map(({ orderBy, direction }, index) => (
                <VStack gap="space-8" key={index}>
                    <Select
                        label={t('sort.column', { priority: index + 1 })}
                        data-testid={`integration-sort-column-${index + 1}`}
                        size="small"
                        value={orderBy}
                        onChange={({ target: { value } }) => {
                            if (isIntegrationSortColumn(value)) update(index, { orderBy: value });
                        }}
                    >
                        {columns
                            .filter((column) => column === orderBy || available.includes(column))
                            .map((column) => (
                                <option key={column} value={column}>
                                    {t(`table.column.${INTEGRATION_SORT_COLUMNS[column]}`)}
                                </option>
                            ))}
                    </Select>
                    <Select
                        label={t('sort.direction', { priority: index + 1 })}
                        data-testid={`integration-sort-direction-${index + 1}`}
                        size="small"
                        value={direction}
                        onChange={({ target: { value } }) => {
                            update(index, {
                                direction: value === 'descending' ? 'descending' : 'ascending',
                            });
                        }}
                    >
                        <option value="ascending">{t('sort.ascending')}</option>
                        <option value="descending">{t('sort.descending')}</option>
                    </Select>
                    <HStack gap="space-8">
                        {index > 0 && (
                            <Button
                                aria-label={t('sort.moveUpCriterion', { priority: index + 1 })}
                                type="button"
                                variant="tertiary-neutral"
                                size="small"
                                onClick={() => moveUp(index)}
                            >
                                {t('sort.moveUp')}
                            </Button>
                        )}
                        {criteria.length > 1 && (
                            <Button
                                aria-label={t('sort.removeCriterion', { priority: index + 1 })}
                                type="button"
                                variant="tertiary-neutral"
                                size="small"
                                onClick={() => onChange(criteria.filter((_, i) => i !== index))}
                            >
                                {t('sort.remove')}
                            </Button>
                        )}
                    </HStack>
                </VStack>
            ))}
            <VStack gap="space-8" align="start">
                {available.length > 0 && (
                    <Button
                        type="button"
                        variant="secondary"
                        size="small"
                        onClick={() =>
                            onChange([
                                ...criteria,
                                { orderBy: available[0], direction: 'ascending' },
                            ])
                        }
                    >
                        {t('sort.add')}
                    </Button>
                )}
                {sort && (
                    <Button
                        type="button"
                        variant="tertiary-neutral"
                        size="small"
                        onClick={() => onChange(undefined)}
                    >
                        {t('sort.reset')}
                    </Button>
                )}
            </VStack>
        </VStack>
    );
}
