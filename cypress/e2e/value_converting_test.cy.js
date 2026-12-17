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

    it('should show 50 rows by default and append the next page with load more', () => {
        prep();
        cy.wait('@getValueconvertings').its('request.query.size').should('equal', '50');
        cy.contains('select', '50').should('have.value', '50').select('10');
        cy.get('#table-row-0 > :nth-child(3)').should(
            'contain.text',
            'dokumenttype til dokumenttype v1'
        );
        cy.wait('@getValueconvertings').its('request.query').should('include', { page: '0', size: '10' });
        cy.contains('button', 'Last inn mer').click();
        cy.wait('@getValueconvertings').its('request.query').should('include', { page: '1', size: '10' });
        cy.get('#table-row-0 > :nth-child(3)').should(
            'contain.text',
            'dokumenttype til dokumenttype v1'
        );
        cy.get('#table-row-10 > :nth-child(3)').should(
            'contain.text',
            'journalposttype til dokumenttype v1'
        );
        cy.contains('button', 'Last inn mer').should('not.exist');
        cy.contains('select', '50').select('50');
        cy.wait('@getValueconvertings').its('request.query').should('include', { page: '0', size: '50' });
    });


    it('should reset to page zero when returning to a previous batch size', () => {
        prep();
        cy.wait('@getValueconvertings');
        cy.contains('select', '50').select('10');
        cy.wait('@getValueconvertings');
        cy.contains('button', 'Last inn mer').click();
        cy.wait('@getValueconvertings');
        cy.contains('select', '50').select('25');
        cy.wait('@getValueconvertings').its('request.query').should('include', { page: '0', size: '25' });
        cy.contains('select', '50').select('10');
        cy.wait('@getValueconvertings').its('request.query').should('include', { page: '0', size: '10' });
        cy.get('#table-row-10').should('not.exist');
        cy.get('#table-row-0').should('contain.text', 'dokumenttype til dokumenttype v1');
    });

    it('should use applied filters when loading more while a filter draft is edited', () => {
        prep();
        cy.wait('@getValueconvertings');
        cy.contains('select', '50').select('10');
        cy.wait('@getValueconvertings');
        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="name-filter"]').click();
        cy.get('[data-testid="filters-form"] input').type('Unapplied name');
        cy.get('[data-testid="filters-form-button"]').click();
        cy.contains('button', 'Last inn mer').click();
        cy.wait('@getValueconvertings').its('request.query').should((query) => {
            expect(query.page).to.equal('1');
            expect(query.displayName).to.be.undefined;
        });
    });


    it('should retain loaded rows and retry the same page when loading more fails', () => {
        prep();
        cy.wait('@getValueconvertings');
        cy.contains('select', '50').select('10');
        cy.wait('@getValueconvertings');
        cy.intercept({ method: 'GET', pathname: '**/value-convertings', query: { page: '1' }, times: 1 }, {
            statusCode: 500,
            body: { message: 'Failed to load next page' },
        }).as('failedNextPage');
        cy.contains('button', 'Last inn mer').click();
        cy.wait('@failedNextPage');
        cy.get('#table-row-0').should('be.visible');
        cy.contains('button', 'Last inn mer').click();
        cy.wait('@getValueconvertings').its('request.query.page').should('equal', '1');
        cy.get('#table-row-10').should('be.visible');
    });

    it('should enable adding rows when selections are filled and require a row to save', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#add-icon').should('be.disabled');

        cy.get('#fromApplicationId').select('1');
        cy.get('#add-icon').should('be.disabled');
        cy.get('#fromTypeId').select('text');
        cy.get('#add-icon').should('be.disabled');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#add-icon').should('be.disabled');

        cy.get('#toTypeId').select('filformat');
        cy.get('#add-icon').should('not.be.disabled');

        cy.get('#displayName').type('testkonvertering', { delay: 0 });
        cy.get('#submit-button').click();
        cy.get('#valueconverting').should('contain.text', 'Det kreves minst én konvertering');
    });

    it('Empty select option should be disabled before and after a value is chosen', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#fromApplicationId option[value=""]').should('be.disabled');
        cy.get('#fromApplicationId').select('1');
        cy.get('#fromApplicationId option[value=""]').should('be.disabled');
    });

    it('should use the choices and input dependency from the template response', () => {
        cy.fixture('valueconverting/template.json').then((template) => {
            template.to.type.selectables[1] = { displayName: 'Fritekst', value: 'free-text' };
            template.conversions.to.inputOverride.value = 'free-text';
            cy.intercept('GET', '**/api/intern/value-convertings/template', template).as(
                'customTemplate'
            );
        });

        prep();
        cy.get('#new-button').click();
        cy.wait('@customTemplate');
        cy.get('#fromApplicationId').select('1');
        cy.get('#fromTypeId').select('text');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#toTypeId').select('Fritekst');
        cy.get('#add-icon').click();
        cy.get('textarea[id="convertingArray.0.to"]').should('be.visible');
    });

    it('should save an edit with the existing name and a source application missing from the lookup', () => {
        cy.intercept('GET', '**/authorization/sourceapplications', [
            { id: 1, displayName: 'Kildeapplikasjon 1', available: true },
        ]);
        cy.intercept('PUT', '**/value-convertings/1', { fixture: 'postFixture.json' }).as(
            'putValueConverting'
        );

        prep();
        cy.get('#table-row-0 #value-converting-1-action-toggle > button').click();
        cy.get('[data-testid="action-menu-content"]').contains('Rediger').click();
        cy.wait('@getValueConvertingTemplate');
        cy.get('#displayName').should('have.value', 'dokumenttype til dokumenttype v1');
        cy.get('#fromApplicationId').should('have.value', '2');
        cy.get('textarea[id="convertingArray.0.to"]').should(
            'have.value',
            'kodeverk/format/systemid/M2V'
        );
        cy.get('#submit-button').click();
        cy.wait('@putValueConverting')
            .its('request.body')
            .should('include', {
                fromApplicationId: 2,
                displayName: 'dokumenttype til dokumenttype v1',
            })
            .its('convertingMap')
            .should('deep.equal', { test: 'kodeverk/format/systemid/M2V' });
    });

    it('should open and fill new converting form', () => {
        prep();
        cy.get('#new-button').click();
        cy.get('#displayName').type('testkonvertering', { delay: 0 });
        cy.get('#fromApplicationId').select('1');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#toTypeId').select('filformat');
        cy.get('#fromTypeId').select('mediatype');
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
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#toTypeId').select('filformat');
        cy.get('#fromTypeId').select('mediatype');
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

describe('Value converting with archive resource types', () => {
    const classificationSystemId =
        'https://api.felleskomponent.no/arkiv/noark/klassifikasjonssystem/systemid/1';
    const targetInput = '#convertingArray\\.0\\.to';

    const archiveType = (value, displayName, selection, archiveFieldKey = value) => ({
        value,
        displayName,
        archiveFieldKey,
        selection: { type: 'DYNAMIC_STRING_OR_SEARCH_SELECT', ...selection },
    });

    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockGenericValueConvertingRepository();
        mockGenericResourceRepository();
        cy.fixture('valueconverting/template.json').then((template) => {
            cy.intercept('GET', '**/api/intern/value-convertings/template', {
                ...template,
                targetTypes: [
                    archiveType('arkivdel', 'Arkivdel', {
                        selectablesSources: [{ urlTemplate: 'api/intern/arkiv/kodeverk/arkivdel' }],
                        referenceTemplate: {
                            urlTemplate:
                                'https://api.felleskomponent.no/arkiv/noark/arkivdel/{identifierType}/{identifierValue}',
                            identifierTypes: ['systemid'],
                        },
                    }),
                    archiveType('avskrivningsmate', 'Avskrivningsmåte', {
                        selectables: [{ displayName: '[BU] Besvart med brev', value: 'BU' }],
                    }),
                    archiveType('filformat', 'Filformat', {
                        selectablesSources: [{ urlTemplate: 'api/intern/arkiv/kodeverk/format' }],
                    }),
                    archiveType('klassifikasjonssystem', 'Klassifikasjonssystem', {
                        selectablesSources: [
                            { urlTemplate: 'api/intern/arkiv/kodeverk/klassifikasjonssystem' },
                        ],
                    }),
                    archiveType(
                        'klasse',
                        'KlasseID',
                        {
                            selectablesSources: [
                                {
                                    urlTemplate: 'api/intern/arkiv/kodeverk/klasse',
                                    valueRefPerRequestParamKey: {
                                        klassifikasjonssystemLink: 'klassifikasjonssystem',
                                    },
                                },
                            ],
                        },
                        'klasseId'
                    ),
                ],
            }).as('getArchiveTargetTemplate');
        });
    });

    function openNewConversion(targetType) {
        cy.visit('/valueconverting');
        cy.get('#new-button').click();
        cy.wait('@getArchiveTargetTemplate');
        cy.get('#displayName').type('Ny arkivkonvertering');
        cy.get('#fromApplicationId').select('1');
        cy.get('#toApplicationId').select('fylkesrad');
        cy.get('#toTypeId').select(targetType);
        cy.get('#fromTypeId').select('text');
        cy.get('#add-icon').click();
        cy.get('#convertingArray\\.0\\.from').type('kildeverdi');
    }

    it('should clear mediatype when leaving filformat and save plain text without a resource', () => {
        openNewConversion('filformat');
        cy.get('#fromTypeId').select('mediatype');
        cy.get('#toTypeId').select('text');
        cy.get('#fromTypeId option[value="mediatype"]').should('not.exist');
        cy.get('#fromTypeId').should('have.prop', 'value', '');
        cy.get('#add-icon').should('be.disabled');
        cy.get('#convertingArray\\.0\\.from').should('have.value', 'kildeverdi');

        cy.get('#fromTypeId').select('text');
        cy.get('textarea[id="convertingArray.0.to"]').type('Fritekst');
        cy.get('#submit-button').click();
        cy.wait('@postValueconverting').its('request.body').should((body) => {
            expect(body.fromTypeId).to.equal('text');
            expect(body.toTypeId).to.equal('text');
            expect(body.convertingMap).to.deep.equal({ kildeverdi: 'Fritekst' });
        });
    });


    it('should fetch dependency choices once for multiple conversion rows', () => {
        cy.intercept('GET', '**/arkiv/kodeverk/klassifikasjonssystem', {
            body: [{ displayName: 'Testsystem', id: classificationSystemId }],
        }).as('sharedClassificationSystems');
        openNewConversion('klasse');
        cy.wait('@sharedClassificationSystems');
        cy.get('#add-icon').click();
        cy.get('#convertingArray\\.1\\.to-klassifikasjonssystem').should('be.visible');
        cy.get('@sharedClassificationSystems.all').should('have.length', 1);
    });

    it('should show lookup failures and retry the archive lookup', () => {
        cy.intercept({ method: 'GET', pathname: '**/arkiv/kodeverk/arkivdel', times: 1 }, {
            statusCode: 500, body: {},
        }).as('failedArchiveLookup');
        openNewConversion('arkivdel');
        cy.wait('@failedArchiveLookup');
        cy.contains('Kunne ikke hente ressursene fra arkivet.').should('be.visible');
        cy.intercept('GET', '**/arkiv/kodeverk/arkivdel', {
            body: [{ displayName: 'Recovered archive part', id: 'archive-part-1' }],
        }).as('retriedArchiveLookup');
        cy.contains('button', 'Prøv igjen').click();
        cy.wait('@retriedArchiveLookup');
        cy.contains('Kunne ikke hente ressursene fra arkivet.').should('not.exist');
        cy.get(targetInput).click();
        cy.contains('[role="option"]', 'Recovered archive part').should('be.visible');
    });


    it('should build, save and reopen a FINT URL with the archive template builder', () => {
        const referenceUrl = 'https://api.felleskomponent.no/arkiv/noark/arkivdel/systemid/ABCDE';
        openNewConversion('arkivdel');
        cy.get(targetInput).click();
        cy.contains('[role="option"]', 'Verdikonvertering').should('not.exist');
        cy.contains('[role="option"]', 'Sett sammen referanse med ID').click();
        cy.get(targetInput + '-identifier-value').type('ABCDE');
        cy.get('#submit-button').click();
        cy.wait('@postValueconverting')
            .its('request.body')
            .should((body) => {
                expect(body.toTypeId).to.equal('arkivdel');
                expect(body.convertingMap).to.deep.equal({ kildeverdi: referenceUrl });
            });
        cy.intercept('GET', '**/value-convertings/1', {
            body: {
                id: 1,
                displayName: 'Ny arkivkonvertering',
                fromApplicationId: 1,
                fromTypeId: 'text',
                toApplicationId: 'fylkesrad',
                toTypeId: 'arkivdel',
                convertingMap: { kildeverdi: referenceUrl },
            },
        });
        cy.get('#table-row-0 #value-converting-1-action-toggle > button').click();
        cy.get('[data-testid="action-menu-content"]').contains('Rediger').click();
        cy.get(targetInput + '-identifier-value').should('have.value', 'ABCDE');
    });

    it('should show static choices, clear the previous target on type change and use a dependent lookup', () => {
        cy.intercept('GET', '**/arkiv/kodeverk/klassifikasjonssystem', {
            body: [{ displayName: 'Testsystem', id: classificationSystemId }],
        });
        cy.intercept(
            {
                method: 'GET',
                pathname: '**/arkiv/kodeverk/klasse',
                query: { klassifikasjonssystemLink: classificationSystemId },
            },
            { body: [{ displayName: 'Testklasse', id: 'T01' }] }
        ).as('getDependentClasses');

        openNewConversion('avskrivningsmate');
        cy.get(targetInput).click();
        cy.contains('[role="option"]', 'Besvart med brev').click();
        cy.get(targetInput).click();
        cy.contains('[role="option"]', 'Nullstill feltet').click();
        cy.get(targetInput).should('have.value', '');
        cy.get(targetInput).click();
        cy.contains('[role="option"]', 'Egendefinert verdi').click();
        cy.get(targetInput + '-custom').type('Midlertidig verdi');
        cy.get('#toTypeId').select('klasse');
        cy.get('#convertingArray\\.0\\.from').should('have.value', 'kildeverdi');
        cy.get(targetInput + '-klassifikasjonssystem').click();
        cy.contains('[role="option"]', 'Testsystem').click();
        cy.wait('@getDependentClasses');
        cy.get(targetInput).click();
        cy.contains('[role="option"]', 'Testklasse').click();
        cy.get('#submit-button').click();
        cy.wait('@postValueconverting').its('request.body.convertingMap').should('deep.equal', {
            kildeverdi: 'T01',
        });
    });

    it('should edit a saved text conversion with its original type ID', () => {
        cy.intercept('PUT', '**/value-convertings/1', { fixture: 'postFixture.json' }).as(
            'putLegacyConversion'
        );
        cy.visit('/valueconverting');
        cy.get('#table-row-0 #value-converting-1-action-toggle > button').click();
        cy.get('[data-testid="action-menu-content"]').contains('Rediger').click();
        cy.wait('@getArchiveTargetTemplate');
        cy.get('#toTypeId option:checked').should('have.text', 'Tekst');
        cy.get('textarea[id="convertingArray.0.to"]')
            .should('have.value', 'kodeverk/format/systemid/M2V')
            .clear()
            .type('Oppdatert fritekst');
        cy.get('#submit-button').click();
        cy.wait('@putLegacyConversion')
            .its('request.body')
            .should((body) => {
                expect(body.toTypeId).to.equal('text');
                expect(body.convertingMap).to.deep.equal({ test: 'Oppdatert fritekst' });
            });
    });
});
