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
        cy.get('#version-information li').first().should('contain.text', '25 integrasjoner');

    })

});
