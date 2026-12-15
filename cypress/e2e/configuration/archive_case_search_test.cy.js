import {
    mockGenericAuthorizationRepository,
    mockGenericConfigurationRepository,
    mockGenericInstanceFlowTrackingRepository,
    mockGenericIntegrationRepository,
    mockGenericResourceRepository,
    mockGenericSourceApplicationRepository,
    mockGenericValueConvertingRepository,
} from '../../utils/interceptions.js';

const caseIdField = '#dnd-value-component-mapping\\.valueMappingPerKey\\.caseId\\.mappingString';

function openCaseIdField() {
    cy.intercept('POST', '**/integrasjoner', { fixture: 'postFixture.json' }).as('postIntegration');
    cy.visit('/integration/new');
    cy.get('#sourceApplicationId').select('2');
    cy.get('#sourceApplicationIntegrationId').select('sak');
    cy.get('#form-settings-confirm-btn').click();
    cy.wait('@postIntegration');
    cy.get('select[id="mapping.valueMappingPerKey.type.mappingString"]').select('BY_ID');
    cy.get('#mapping\\.valueMappingPerKey\\.caseId\\.mappingString').type('2024/1');
}

function search() {
    cy.get(caseIdField).find('button[aria-label="Søk"]').click();
    cy.wait('@getCaseTitle');
}

describe('Searching for a case by case number', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockGenericInstanceFlowTrackingRepository();
        mockGenericIntegrationRepository();
        mockGenericSourceApplicationRepository();
        mockGenericResourceRepository();
        mockGenericValueConvertingRepository();
        mockGenericConfigurationRepository();
        cy.viewport(3000, 2000);
    });

    it('shows the case title', () => {
        cy.intercept('GET', '**/api/intern/arkiv/saker/2024/1/tittel', {
            body: { value: 'Innsynsbegjæring' },
        }).as('getCaseTitle');
        openCaseIdField();

        search();

        cy.contains('Søkeresultat: Innsynsbegjæring').should('be.visible');
    });

    it('shows no match when the case is not found', () => {
        cy.intercept('GET', '**/api/intern/arkiv/saker/2024/1/tittel', {
            statusCode: 404,
            headers: { 'content-type': 'application/problem+json' },
            body: { status: 404, detail: 'Case with mappeId=2024/1 could not be found' },
        }).as('getCaseTitle');
        openCaseIdField();

        search();

        cy.contains('Søkeresultat: Ingen treff').should('be.visible');
    });

    [502, 504].forEach((statusCode) => {
        it(`shows an error, not no match, when the archive answers ${statusCode}`, () => {
            cy.intercept('GET', '**/api/intern/arkiv/saker/2024/1/tittel', {
                statusCode,
                headers: { 'content-type': 'application/problem+json' },
                body: { status: statusCode, detail: 'FINT request failed' },
            }).as('getCaseTitle');
            openCaseIdField();

            search();

            cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
            cy.contains('Ingen treff').should('not.exist');
        });
    });

    it('shows an error when the request fails', () => {
        cy.intercept('GET', '**/api/intern/arkiv/saker/2024/1/tittel', {
            forceNetworkError: true,
        }).as('getCaseTitle');
        openCaseIdField();

        search();

        cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
    });
});
