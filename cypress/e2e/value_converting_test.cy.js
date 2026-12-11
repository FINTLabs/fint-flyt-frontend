import {
    mockGenericAuthorizationRepository,
    mockGenericResourceRepository,
    mockGenericValueConvertingRepository,
} from '../utils/interceptions.js';

describe('Testing value converting page', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockGenericValueConvertingRepository();
        mockGenericResourceRepository();
    });

    function prep() {
        cy.visit('/valueconverting');
    }

    it('should show page with table and button', () => {
        prep();
        cy.get('#value-convertings-table').should('be.visible');
        cy.get('#new-button').should('be.visible');
    });

    it('should expand panel and show correct content', () => {
        prep();
        cy.contains('#value-convertings-table td', /^dokumenttype til dokumenttype v1$/)
            .closest('tr')
            .contains('button[aria-expanded="false"]', /^Vis mer$/)
            .click();
        cy.get('#value-converting-panel-0 h1').should('have.text', 'Konvertering(er)');
        cy.get('#value-converting-panel-0 table tbody tr').should('have.length', 3);
    });

    it('should navigate to page 2 on more than 8 value convertings', () => {
        prep();
        cy.get('#table-row-0 > :nth-child(3)').should(
            'contain.text',
            'dokumenttype til dokumenttype v1'
        );
        cy.contains('nav button', /^1$/).should('have.attr', 'aria-current', 'true');
        cy.contains('nav button', /^2$/).click();
        cy.contains('nav button', /^2$/).should('have.attr', 'aria-current', 'true');
        cy.get('#table-row-0 > :nth-child(3)').should(
            'contain.text',
            'journalposttype til dokumenttype v1'
        );
    });

    it('should keep converting map disabled until from and to fields are filled', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#add-icon').should('be.disabled');

        cy.get('#fromApplicationId').select('1');
        cy.get('#add-icon').should('be.disabled');
        cy.get('#fromTypeId').select('mediatype');
        cy.get('#add-icon').should('be.disabled');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#add-icon').should('be.disabled');

        cy.get('#toTypeId').select('filformat');
        cy.get('#add-icon').should('not.be.disabled');
    });

    it('Empty select option should be disabled before and after a value is chosen', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#fromApplicationId option[value=""]').should('be.disabled');
        cy.get('#fromApplicationId').select('1');
        cy.get('#fromApplicationId option[value=""]').should('be.disabled');
    });

    it('should open and fill new converting form', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#displayName').type('testkonvertering', { delay: 0 });
        cy.get('#fromApplicationId').select('1');
        cy.get('#fromTypeId').select('mediatype');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#toTypeId').select('filformat');
        cy.get('#add-icon').click();
        cy.get('#convertingArray\\.0\\.from').type('test');

        cy.get('#convertingArray\\.0\\.to').click().type('doc').type('{downArrow}').type('{enter}');

        cy.get('#submit-button').click();
        cy.wait('@postValueconverting')
            .its('request.body')
            .should('deep.equal', {
                convertingMap: { test: 'kodeverk/format/systemid/DOCX' },
                displayName: 'testkonvertering',
                fromApplicationId: 1,
                fromTypeId: 'mediatype',
                toApplicationId: 'fylkesrad',
                toTypeId: 'filformat',
            });
    });

    it('should show error message when saving value converting fails', () => {
        cy.intercept('POST', '**/value-convertings', {
            statusCode: 409,
            headers: { 'content-type': 'application/problem+json' },
            body: {
                type: 'about:blank',
                title: 'Conflict',
                status: 409,
                detail: 'Value converting already exists',
                instance: '/api/intern/value-convertings',
            },
        }).as('postValueconvertingError');
        prep();
        cy.get('#new-button').click();
        cy.get('#displayName').type('testkonvertering', { delay: 0 });
        cy.get('#fromApplicationId').select('1');
        cy.get('#fromTypeId').select('mediatype');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#toTypeId').select('filformat');
        cy.get('#add-icon').click();
        cy.get('#convertingArray\\.0\\.from').type('test');
        cy.get('#convertingArray\\.0\\.to').click().type('doc').type('{downArrow}').type('{enter}');
        cy.get('#submit-button').click();
        cy.wait('@postValueconvertingError');
        cy.get('#valueconverting').should(
            'contain.text',
            'Feila under lagring, feilmelding: Value converting already exists, status: 409'
        );
        cy.get('#displayName').should('have.value', 'testkonvertering');
    });

    it('should fail when trying to save new value converting without all required fields', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#displayName').type('testkonvertering', { delay: 0 });
        cy.get('#submit-button').click();
        cy.get('#from-to-container').should('contain.text', 'Påkrevd felt');
        cy.get('#add-icon').should('be.disabled');
    });

    it('should open and fill converting form based on existing', () => {
        prep();
        cy.get('#table-row-0');
        cy.get('#table-row-0 #value-converting-1-action-toggle > button').click();
        cy.get('[data-testid="action-menu-content"]').contains('Lag ny basert på denne').click();
        cy.wait('@getValueconverting');
        cy.get('#add-icon').click();
        cy.get('#convertingArray\\.1\\.from').type('test2');
        cy.get('#convertingArray\\.1\\.to').type('html');
        cy.get('#submit-button').click();

        cy.get('#name-container').should('contain.text', 'Navn må være unikt');
        cy.get('#displayName').type(' ny versjon', { delay: 0 });
        cy.get('#submit-button').click();

        cy.wait('@postValueconverting')
            .its('request.body')
            .should('deep.equal', {
                convertingMap: {
                    test: 'kodeverk/format/systemid/M2V',
                    test2: 'html',
                },
                displayName: 'dokumenttype til dokumenttype v1 ny versjon',
                id: 1,
                fromApplicationId: 2,
                fromTypeId: 'text',
                toApplicationId: 'fylkesrad',
                toTypeId: 'text',
            });
    });

    it('should show optional columns when sorted or filtered by related fields', () => {
        prep();
        cy.get('#value-convertings-table thead').should('not.contain', 'Opprettet');
        cy.get('#value-convertings-table thead').should('not.contain', 'Til');

        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="filters-form"] select').select('fylkesrad');
        cy.get('[data-testid="filters-submit"]').click();
        cy.get('#value-convertings-table thead').should('contain', 'Til');

        cy.contains('button', 'Sorter').click();
        cy.contains('[role="menuitemradio"]', 'Opprettet').click();
        cy.get('#value-convertings-table thead').should('contain', 'Opprettet');
    });
});
