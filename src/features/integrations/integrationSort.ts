export const INTEGRATION_SORT_COLUMNS = {
    id: 'id',
    sourceApplicationName: 'sourceApplicationId',
    sourceApplicationIntegrationId: 'sourceApplicationIntegrationId',
    integrationName: 'sourceApplicationIntegrationIdDisplayName',
    destinationLabel: 'destination',
    state: 'state',
} as const;

export type IntegrationSortColumn = keyof typeof INTEGRATION_SORT_COLUMNS;

export type IntegrationSort = {
    orderBy: IntegrationSortColumn;
    direction: 'ascending' | 'descending';
};

export const DEFAULT_INTEGRATION_SORT: IntegrationSort[] = [
    { orderBy: 'state', direction: 'ascending' },
    { orderBy: 'sourceApplicationName', direction: 'ascending' },
    { orderBy: 'integrationName', direction: 'ascending' },
];

export function isIntegrationSortColumn(value: string): value is IntegrationSortColumn {
    return Object.hasOwn(INTEGRATION_SORT_COLUMNS, value);
}
