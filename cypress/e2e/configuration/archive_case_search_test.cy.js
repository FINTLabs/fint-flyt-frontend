import {
    mockGenericAuthorizationRepository,
    mockGenericConfigurationRepository,
    mockGenericInstanceFlowTrackingRepository,
    mockGenericIntegrationRepository,
    mockGenericResourceRepository,
    mockGenericSourceApplicationRepository,
    mockGenericValueConvertingRepository,
} from '../../utils/interceptions.js';

// The exact path, so a URL joined without a slash after the base path does not match.
const caseExists = (caseId) => ({
    method: 'GET',
    pathname: `/api/intern/arkiv/saker/${caseId}/finnes`,
});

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
    cy.wait('@getCase');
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

    it('shows that the case exists', () => {
        cy.intercept(caseExists('2024/1'), { statusCode: 204 }).as('getCase');
        openCaseIdField();

        search();

        cy.contains('Søkeresultat: Saken finnes').should('be.visible');
    });

    // Until the template in intgr-conf-service uses /finnes, it points to /tittel, which answers with the title.
    it('shows that the case exists, without the title, for the old title URL', () => {
        cy.fixture('arkiv/template.json').then((template) => {
            cy.intercept(
                { method: 'GET', pathname: '**/api/intern/konfigurasjoner/arkiv/template' },
                JSON.parse(JSON.stringify(template).replace('{caseId}/finnes', '{caseId}/tittel'))
            );
        });
        cy.intercept(
            { method: 'GET', pathname: '/api/intern/arkiv/saker/2024/1/tittel' },
            { body: { value: 'Innsynsbegjæring' } }
        ).as('getCase');
        openCaseIdField();

        search();

        cy.contains('Søkeresultat: Saken finnes').should('be.visible');
        cy.contains('Innsynsbegjæring').should('not.exist');
    });

    it('shows no match when the case is not found', () => {
        cy.intercept(caseExists('2024/1'), {
            statusCode: 404,
            headers: { 'content-type': 'application/problem+json' },
            body: { status: 404, detail: 'Case with mappeId=2024/1 could not be found' },
        }).as('getCase');
        openCaseIdField();

        search();

        cy.contains('Søkeresultat: Ingen treff').should('be.visible');
    });

    [502, 504].forEach((statusCode) => {
        it(`shows an error, not no match, when the archive answers ${statusCode}`, () => {
            cy.intercept(caseExists('2024/1'), {
                statusCode,
                headers: { 'content-type': 'application/problem+json' },
                body: { status: statusCode, detail: 'FINT request failed' },
            }).as('getCase');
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
            cy.intercept(caseExists('2024/1'), {
                statusCode: 200,
                headers: { 'content-type': contentType },
                body,
            }).as('getCase');
            openCaseIdField();

            search();

            cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
            cy.contains('Ingen treff').should('not.exist');
        });
    });

    it('ignores a slower answer to an earlier search', () => {
        cy.intercept(caseExists('2024/1'), {
            statusCode: 404,
            delay: 1500,
            headers: { 'content-type': 'application/problem+json' },
            body: { status: 404, detail: 'Case with mappeId=2024/1 could not be found' },
        }).as('getFirstCase');
        cy.intercept(caseExists('2024/2'), {
            statusCode: 502,
            headers: { 'content-type': 'application/problem+json' },
            body: { status: 502, detail: 'FINT request failed' },
        }).as('getCase');
        openCaseIdField();
        cy.get(caseIdField).find('button[aria-label="Søk"]').click();
        cy.get('#mapping\\.valueMappingPerKey\\.caseId\\.mappingString').clear().type('2024/2');

        search();
        cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
        cy.wait('@getFirstCase');

        cy.contains('Ingen treff').should('not.exist');
        cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
    });

    it('shows an error when the request fails', () => {
        cy.intercept(caseExists('2024/1'), {
            forceNetworkError: true,
        }).as('getCase');
        openCaseIdField();

        search();

        cy.contains('Søket feilet. Prøv igjen senere.').should('be.visible');
    });
});
