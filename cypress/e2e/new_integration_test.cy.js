// noinspection DuplicatedCode

import { mockGenericSourceApplicationRepository, mockGenericAuthorizationRepository, mockGenericIntegrationRepository,
    mockGenericValueConvertingRepository
} from '../utils/interceptions.js';

describe('Testing create new integration', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockGenericIntegrationRepository();
        mockGenericSourceApplicationRepository();
        mockGenericValueConvertingRepository();
    })

    function prep() {
        cy.visit('/integration/new')
    }

    it('should open and show form', () => {
        prep()
        cy.get('#integration-form').should('be.visible')
    })

    it('should fill form', () => {
        prep()
        cy.wait('@sourceApplications');
        cy.get('#sourceApplicationId')
            .find('option')
            .should('have.length', 5);
        
        cy.get('#sourceApplicationId').select('2');
        cy.get('#sourceApplicationId').should('have.value', '2');
        cy.get('#sourceApplicationId  option:selected').should('have.text', 'eGrunnerverv');
        
        cy.wait('@getAllIntegrationBySourceApplicationId');
        
        cy.get('#sourceApplicationIntegrationId').find('option').should('have.length', 3);
        cy.get('#sourceApplicationIntegrationId').select('sak');
        cy.get('#sourceApplicationIntegrationId').should('have.value', 'sak');
        cy.get('#sourceApplicationIntegrationId  option:selected').should(
            'have.text',
            '[sak] Arkivsak'
        );
        
        cy.get('#destination').should('contain', 'Arkivsystem');
    })

    it('should not allow submit on incomplete form', () => {
        prep()
        cy.get('#sourceApplicationId').select('2')

        cy.get('#form-settings-confirm-btn').should('be.disabled')

        cy.get('#sourceApplicationIntegrationId').select('sak')

        cy.get('#form-settings-confirm-btn').should('be.enabled')

    })

    it('should submit complete form and navigate to configuration form', () => {
        prep()
        cy.wait('@sourceApplications');
        cy.get('#sourceApplicationId');
        cy.get('#sourceApplicationId').select('2');
        cy.get('#sourceApplicationIntegrationId').select('sak');
        cy.get('#form-settings-confirm-btn').click()
        cy.wait('@postIntegration').its('request.body').should('deep.equal', {
                "sourceApplicationId": "2",
                "sourceApplicationIntegrationId": "sak",
                "destination": "fylkesrad",
                "state": "DEACTIVATED"
            }
        )
        cy.url().should('contain', '/configuration/new');
    })

    it('should show error message when creating integration fails', () => {
        cy.intercept('POST', '**/integrasjoner', {
            statusCode: 409,
            headers: { 'content-type': 'application/problem+json' },
            body: {
                type: 'about:blank',
                title: 'Conflict',
                status: 409,
                detail: 'Integration already exists',
                instance: '/api/intern/integrasjoner',
            },
        }).as('postIntegrationError');
        prep()
        cy.get('#sourceApplicationId').select('2');
        cy.get('#sourceApplicationIntegrationId').select('sak');
        cy.get('#form-settings-confirm-btn').click()
        cy.wait('@postIntegrationError')
        cy.get('#integration-form-snackbar')
            .should('contain.text', 'Kunne ikke opprette integrasjonen')
            .and('contain.text', 'Integration already exists');
        cy.url().should('contain', '/integration/new');
    })
});