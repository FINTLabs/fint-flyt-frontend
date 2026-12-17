import {
    mockGenericAuthorizationRepository,
} from '../utils/interceptions.js';

describe('Testing version page', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
    });

    function prep() {
        cy.visit('/changelog');
    }

    it('should show version page', () => {
        prep()
        cy.get('#version-content').should("be.visible")
    })
    it('should show the December changelog entry first', () => {
        prep()
        cy.get('#version-information h2').first().should('have.text', 'Desember 2026');
        cy.get('#version-information h2').first().parent().within(() => {
            cy.contains('li', '25 integrasjoner').should('be.visible');
            cy.contains('li', '50 verdikonverteringer')
                .should('be.visible')
                .and('contain.text', 'Last inn mer');
            cy.contains('li', 'Flere valg i verdikonverteringer.').should('be.visible');
        });

    })

});
