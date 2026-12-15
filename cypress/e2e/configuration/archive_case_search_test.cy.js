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

    [
        { name: 'truncated JSON', contentType: 'application/json', body: '{"value":"Innsyn' },
        { name: 'an empty body', contentType: 'application/json', body: '' },
        { name: 'no value', contentType: 'application/json', body: '{}' },
        { name: 'a null value', contentType: 'application/json', body: '{"value":null}' },
        { name: 'a blank value', contentType: 'application/json', body: '{"value":" "}' },
        { name: 'HTML', contentType: 'text/html', body: '<html></html>' },
    ].forEach(({ name, contentType, body }) => {
        it(`shows an error, not no match, when a 200 has ${name}`, () => {
            cy.intercept('GET', '**/api/intern/arkiv/saker/2024/1/tittel', {
                statusCode: 200,
                headers: { 'content-type': contentType },
                body,
            }).as('getCaseTitle');
            openCaseIdField();

            search();

            cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
            cy.contains('Ingen treff').should('not.exist');
        });
    });

    it('ignores a slower answer to an earlier search', () => {
        cy.intercept('GET', '**/api/intern/arkiv/saker/2024/1/tittel', {
            statusCode: 404,
            delay: 1500,
            headers: { 'content-type': 'application/problem+json' },
            body: { status: 404, detail: 'Case with mappeId=2024/1 could not be found' },
        }).as('getFirstCaseTitle');
        cy.intercept('GET', '**/api/intern/arkiv/saker/2024/2/tittel', {
            statusCode: 502,
            headers: { 'content-type': 'application/problem+json' },
            body: { status: 502, detail: 'FINT request failed' },
        }).as('getCaseTitle');
        openCaseIdField();
        cy.get(caseIdField).find('button[aria-label="Søk"]').click();
        cy.get('#mapping\\.valueMappingPerKey\\.caseId\\.mappingString').clear().type('2024/2');

        search();
        cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
        cy.wait('@getFirstCaseTitle');

        cy.contains('Ingen treff').should('not.exist');
        cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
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
