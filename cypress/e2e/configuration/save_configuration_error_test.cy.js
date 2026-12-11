import {
    mockGenericAuthorizationRepository,
    mockGenericConfigurationRepository,
    mockGenericIntegrationRepository,
    mockGenericResourceRepository,
    mockGenericSourceApplicationRepository,
    mockGenericValueConvertingRepository,
} from '../../utils/interceptions.js';

const validationErrors = [
    'mapping.objectMappingPerKey[newCase].valueMappingPerKey[tittel] contains references to instance values that are not present in metadata: [$if{tittel}, $if{beskrivelse}]',
    'mapping.valueMappingPerKey[type] contains value that is not parsable as type=STRING',
];
const validationMessage = `Validation errors: [${validationErrors.map((e) => `'${e}'`).join(', ')}]`;

function prep() {
    cy.visit('/integration/new');
    cy.get('#sourceApplicationId').select('2');
    cy.get('#sourceApplicationIntegrationId').select('sak');
    cy.get('#form-settings-confirm-btn').click();
    cy.wait('@postIntegration');
    cy.get('#column-0').should('be.visible');
}

function saveConfiguration(response) {
    cy.intercept('POST', '**/konfigurasjoner', response).as('postConfigurationError');
    cy.get('#form-submit-btn').click();
    cy.wait('@postConfigurationError');
}

function shouldShowValidationErrors() {
    cy.get('#integration-form-snackbar-saved')
        .should('contain.text', 'Feilet under lagring')
        .and('contain.text', 'Validation errors:')
        .and('not.contain.text', 'Request failed');
    cy.get('#integration-form-snackbar-saved li').should(($items) => {
        const texts = $items.toArray().map((item) => item.innerText);
        expect(texts).to.include(
            'contains references to instance values that are not present in metadata:'
        );
        expect(texts).to.include('$if{tittel}');
        expect(texts).to.include('$if{beskrivelse}');
        expect(texts).to.include('contains value that is not parsable as type=STRING');
    });
    cy.get('#integration-form-snackbar-saved')
        .should('contain.text', 'newCase.tittel')
        .and('not.contain.text', 'objectMappingPerKey');
}

describe('Testing error message when saving configuration fails', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockGenericIntegrationRepository();
        mockGenericSourceApplicationRepository();
        mockGenericResourceRepository();
        mockGenericValueConvertingRepository();
        mockGenericConfigurationRepository();
    });

    it('should list validation errors from ApiErrorResponse', () => {
        prep();
        saveConfiguration({
            statusCode: 422,
            headers: { 'content-type': 'application/json' },
            body: {
                status: 422,
                error: 'Unprocessable Content',
                message: validationMessage,
                path: '/api/intern/konfigurasjoner',
                timestamp: '2026-12-11T08:00:00Z',
            },
        });
        shouldShowValidationErrors();
    });

    it('should list validation errors from ProblemDetail errors', () => {
        prep();
        saveConfiguration({
            statusCode: 422,
            headers: { 'content-type': 'application/problem+json' },
            body: {
                type: 'about:blank',
                title: 'Unprocessable Content',
                status: 422,
                detail: 'Validation errors',
                instance: '/api/intern/konfigurasjoner',
                errors: validationErrors,
            },
        });
        shouldShowValidationErrors();
    });

    it('should list validation errors from ProblemDetail detail', () => {
        prep();
        saveConfiguration({
            statusCode: 422,
            headers: { 'content-type': 'application/problem+json' },
            body: {
                type: 'about:blank',
                title: 'Unprocessable Content',
                status: 422,
                detail: validationMessage,
                instance: '/api/intern/konfigurasjoner',
            },
        });
        shouldShowValidationErrors();
    });

    it('should show detail from ProblemDetail', () => {
        prep();
        saveConfiguration({
            statusCode: 400,
            headers: { 'content-type': 'application/problem+json' },
            body: {
                type: 'about:blank',
                title: 'Bad Request',
                status: 400,
                detail: 'Failed to read request',
                instance: '/api/intern/konfigurasjoner',
            },
        });
        cy.get('#integration-form-snackbar-saved')
            .should('contain.text', 'Feilet under lagring')
            .and('contain.text', 'Failed to read request');
    });
});
