import {
    mockGenericSourceApplicationRepository,
    mockGenericAuthorizationRepository,
    mockGenericConfigurationRepository,
    mockGenericInstanceFlowTrackingRepository,
    mockGenericIntegrationRepository,
} from '../utils/interceptions.js';

describe('Testing integration list', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockGenericIntegrationRepository();
        mockGenericSourceApplicationRepository();
        mockGenericInstanceFlowTrackingRepository();
        mockGenericConfigurationRepository();
    });

    function prep() {
        cy.visit('/integration/list');
    }

    it('should open and show table with correct columns', () => {
        prep();
        let tableHeaderTitles = [
            '',
            'Id',
            'Kildeapplikasjon Sorteringsprioritet 2, Stigende',
            'Kildeapp. integrasjon-id',
            'Integrasjonsnavn Sorteringsprioritet 3, Stigende',
            'Destinasjon/base',
            'Status Sorteringsprioritet 1, Stigende',
            'Totalt',
            'Under behandling',
            'Overført',
            'Avbrutt',
            'Feilet',
        ];
        cy.get('#integration-table').should('be.visible');

        cy.get('#integration-table').within(() => {
            cy.get('thead tr th')
                .should('have.length', tableHeaderTitles.length)
                .each(($th, index) => {
                    expect($th.text().replace(/\s+/g, ' ').trim()).to.eq(tableHeaderTitles[index]);
                });
        });

        cy.wait('@getIntegrations');
        cy.get('#integration-table tbody tr').should('have.length', 4);
    });

    it('should load and show stats', () => {
        prep();
        cy.get('#integration-table').should('be.visible');
        cy.wait('@getStatisticsForIntegrations');
        cy.get('[data-testid="integration-0-total"]').should('have.text', '4');
        cy.get('[data-testid="integration-1-total"]').should('have.text', '1');
        cy.get('[data-testid="integration-0-aborted"]').should('have.text', '3');
        cy.get('[data-testid="integration-1-aborted"]').should('have.text', '-');
    });

    it('should contain correct displayName', () => {
        prep();
        cy.wait('@getIntegrations');

        cy.get('#integration-table')
            .find('tbody tr')
            .first()
            .find('td')
            .eq(4)
            .should('have.text', 'Arkivsak');
    });

    it('filters, appends the next page and resets the list when the query changes', () => {
        const active = Array.from({ length: 27 }, (_, index) => ({
            id: index + 100,
            sourceApplicationId: index < 12 ? 3 : 2,
            sourceApplicationIntegrationId: String(index),
            destination: 'fylkesrad',
            state: 'ACTIVE',
        }));
        const all = [...active, { ...active[0], id: 200, state: 'DEACTIVATED' }];

        cy.intercept({ method: 'GET', pathname: '**/integrasjoner' }, (req) => {
            const params = new URL(req.url).searchParams;
            const page = Number(params.get('side'));
            const size = Number(params.get('antall'));
            const state = params.get('state');
            const apps = params.getAll('sourceApplicationIds');
            const matches = all.filter(
                (integration) =>
                    (!state || state === integration.state) &&
                    (!apps.length || apps.includes(String(integration.sourceApplicationId)))
            );
            req.reply({
                content: matches.slice(page * size, (page + 1) * size),
                totalElements: matches.length,
                totalPages: Math.ceil(matches.length / size),
            });
        }).as('integrationPage');

        prep();
        cy.wait('@integrationPage').then(({ request }) => {
            expect(request.query).to.deep.equal({ side: '0', antall: '25' });
        });
        cy.contains('#integration-table th', 'Status').should(
            'have.attr',
            'aria-sort',
            'ascending'
        );
        cy.contains('#integration-table th', 'Kildeapplikasjon').within(() => {
            cy.get('[data-sort-priority="2↑"]').should('exist');
            cy.contains('button', /Kildeapplikasjon\s+Sorteringsprioritet 2, Stigende/).should(
                'be.visible'
            );
        });
        cy.contains('#integration-table th', 'Integrasjonsnavn')
            .find('[data-sort-priority="3↑"]')
            .should('exist');

        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="source-application-options"] input[value="3"]').check();
        cy.get('[data-testid="source-application-options"] input[value="2"]').check();
        cy.get('[data-testid="status-filter"]').click();
        cy.get('[data-testid="filters-form"] select').select('ACTIVE');
        cy.get('[data-testid="filters-submit"]').click();

        cy.wait('@integrationPage').then(({ request }) => {
            const params = new URL(request.url).searchParams;
            expect(params.getAll('sourceApplicationIds')).to.have.members(['2', '3']);
            expect(params.get('state')).to.equal('ACTIVE');
            expect(params.get('side')).to.equal('0');
        });

        const chips = '[data-testid="active-filters"]';
        cy.get(chips).within(() => {
            cy.contains('button', 'Kildeapplikasjon: Digisak').should('be.visible');
            cy.contains('button', 'Kildeapplikasjon: eGrunnerverv').should('be.visible');
            cy.contains('button', 'Status: Aktiv').should('be.visible');
        });

        const rows = '#integration-table > tbody > tr:not([aria-hidden])';
        cy.get(rows).should('have.length', 25);
        cy.contains('button', /^Last inn mer$/).click();
        cy.wait('@integrationPage').then(({ request }) => {
            const params = new URL(request.url).searchParams;
            expect(params.getAll('sourceApplicationIds')).to.have.members(['2', '3']);
            expect(params.get('state')).to.equal('ACTIVE');
            expect(params.get('side')).to.equal('1');
        });
        cy.get(rows).should('have.length', 27);
        cy.get(rows).first().children('td').eq(1).should('have.text', '100');
        cy.get(rows).last().children('td').eq(1).should('have.text', '126');
        cy.contains('button', /^Last inn mer$/).should('not.exist');

        cy.contains('#integration-table th button', /^Id$/).click();
        cy.wait('@integrationPage').its('request.query').should('include', {
            side: '0',
            sort: 'id:ASC',
        });
        cy.get(rows).should('have.length', 25);

        cy.contains(`${chips} button`, 'Kildeapplikasjon: Digisak').click();
        cy.wait('@integrationPage').its('request.query').should('include', {
            side: '0',
            sourceApplicationIds: '2',
            state: 'ACTIVE',
        });
        cy.get(rows).should('have.length', 15);

        cy.contains(`${chips} button`, 'Status: Aktiv').click();
        cy.wait('@integrationPage').then(({ request }) => {
            expect(request.query.sourceApplicationIds).to.equal('2');
            expect(request.query).not.to.have.property('state');
        });

        cy.contains(`${chips} button`, /^Fjern alle$/).click();
        cy.get(chips).should('not.exist');
        cy.wait('@integrationPage').then(({ request }) => {
            expect(request.query).to.deep.equal({
                side: '0',
                antall: '25',
                sort: 'id:ASC',
            });
        });

        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="status-filter"]').click();
        cy.get('[data-testid="filters-form"] select').select('ACTIVE');
        cy.get('[data-testid="filters-submit"]').click();
        cy.wait('@integrationPage').its('request.query').should('include', {
            sort: 'id:ASC',
            state: 'ACTIVE',
        });
        cy.get('[data-testid="filters-form-button"]').click();
        cy.contains('[data-testid="filters-form"] button', /^Tilbakestill$/).click();
        cy.wait('@integrationPage').its('request.query').should('deep.equal', {
            side: '0',
            antall: '25',
            sort: 'id:ASC',
        });

        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="sort-filter"]').click();
        cy.get('[data-testid="integration-sort-column-1"]').select('sourceApplicationName');
        cy.get('[data-testid="integration-sort-direction-1"]').select('descending');
        cy.contains('button', /^Legg til sortering$/).click();
        cy.get('[data-testid="integration-sort-column-2"]').select('integrationName');
        cy.get('[data-testid="filters-submit"]').click();

        const expectedSort = ['sourceApplicationName:DESC', 'integrationName:ASC'];
        cy.wait('@integrationPage').then(({ request }) => {
            const params = new URL(request.url).searchParams;
            expect(params.get('side')).to.equal('0');
            expect(params.getAll('sort')).to.deep.equal(expectedSort);
        });
        cy.contains(
            'p',
            /Sortering · Kildeapplikasjon \(Synkende\) → Integrasjonsnavn \(Stigende\)/
        );
        cy.contains('button', /^Last inn mer$/).click();
        cy.wait('@integrationPage').then(({ request }) => {
            const params = new URL(request.url).searchParams;
            expect(params.get('side')).to.equal('1');
            expect(params.getAll('sort')).to.deep.equal(expectedSort);
        });

        cy.get('[data-testid="filters-form-button"]').click();
        cy.contains('button', /^Bruk standardsortering$/).click();
        cy.get('[data-testid="filters-submit"]').click();
        cy.wait('@integrationPage').its('request.query').should('deep.equal', {
            side: '0',
            antall: '25',
        });

        cy.get('[data-testid="load-more-pagination"] select').select('10');
        cy.wait('@integrationPage').its('request.query').should('deep.equal', {
            side: '0',
            antall: '10',
        });
        cy.get(rows).should('have.length', 10);
        cy.contains('button', /^Last inn mer$/).click();
        cy.wait('@integrationPage').its('request.query').should('deep.equal', {
            side: '1',
            antall: '10',
        });
        cy.get(rows).should('have.length', 20);
    });

    it('distinguishes an empty integration list from a failed request', () => {
        cy.intercept(
            { method: 'GET', pathname: '**/integrasjoner' },
            { body: { content: [], totalElements: 0, totalPages: 0 } }
        ).as('emptyIntegrationPage');

        prep();
        cy.wait('@emptyIntegrationPage');
        cy.contains('#integration-table', 'Ingen integrasjoner å vise').should('be.visible');

        cy.intercept(
            { method: 'GET', pathname: '**/integrasjoner' },
            { statusCode: 503, body: {} }
        ).as('failedIntegrationPage');
        cy.reload();
        cy.wait('@failedIntegrationPage');
        cy.contains('Det oppsto en feil under henting av data').should('be.visible');
        cy.contains('#integration-table', 'Ingen integrasjoner å vise').should('not.exist');
    });

    it('keeps the filter actions visible at a narrow viewport while the source list scrolls', () => {
        cy.viewport(390, 560);
        const applications = Array.from({ length: 20 }, (_, index) => ({
            id: index + 1,
            displayName: `Kildeapplikasjon ${index + 1}`,
            available: true,
        }));

        cy.intercept('GET', '**/authorization/sourceapplications', applications);
        cy.fixture('me.json').then((user) => {
            cy.intercept('GET', '**/authorization/me', {
                ...user,
                sourceApplicationIds: applications.map(({ id }) => id),
            });
        });

        prep();
        cy.get('[data-testid="filters-form-button"]').click();

        const options = '[data-testid="source-application-options"]';
        cy.get(options).should(($options) => {
            expect($options[0].scrollHeight).to.be.greaterThan($options[0].clientHeight);
        });
        cy.get(options).scrollTo('bottom');
        cy.get(`${options} input[value="20"]`).check();

        cy.get('[data-testid="filters-form"]').within(() => {
            for (const label of ['Søk', 'Tilbakestill']) {
                cy.contains('button', label).should(($button) => {
                    const button = $button[0];
                    const { left, right, top, bottom } = button.getBoundingClientRect();
                    const elementAtCenter = button.ownerDocument.elementFromPoint(
                        (left + right) / 2,
                        (top + bottom) / 2
                    );
                    expect(button.contains(elementAtCenter), label).to.be.true;
                });
            }
            cy.contains('button', /^Søk$/).click();
        });

        cy.contains(
            '[data-testid="active-filters"] button',
            'Kildeapplikasjon: Kildeapplikasjon 20'
        ).should('be.visible');
        cy.get('[data-testid="filters-form-button"]').click();
        cy.contains('[data-testid="filters-form"] button', /^Tilbakestill$/).click();
        cy.get('[data-testid="active-filters"]').should('not.exist');
    });

    it('updates the active row and preserves statistics without refetching the list', () => {
        let integration = {
            id: 2,
            sourceApplicationId: 2,
            sourceApplicationIntegrationId: 'journalpost',
            destination: 'fylkesrad',
            state: 'ACTIVE',
            activeConfigurationId: 5,
        };
        const active = { id: 5, integrationId: 2, completed: true, version: 2 };
        const previous = { ...active, id: 4, version: 1 };

        cy.intercept({ method: 'GET', pathname: '**/integrasjoner' }, (req) => {
            if (integration.state === 'DEACTIVATED') {
                req.reply({ statusCode: 502, body: {} });
                return;
            }
            req.reply({ content: [integration], totalElements: 1, totalPages: 1 });
        }).as('integrationPage');
        cy.intercept('GET', '**/konfigurasjoner/5?*', active);
        cy.intercept(
            {
                method: 'GET',
                pathname: '**/konfigurasjoner',
                query: { integrasjonId: '2', ferdigstilt: 'true' },
            },
            { content: [active, previous], totalElements: 2, totalPages: 1 }
        );
        cy.intercept('PATCH', '**/integrasjoner/2', (req) => {
            integration = { ...integration, state: 'DEACTIVATED', activeConfigurationId: null };
            req.reply(integration);
        }).as('deactivateIntegration');

        prep();
        cy.wait('@integrationPage');
        cy.wait('@getStatisticsForIntegrations');
        cy.get('[data-testid="integration-0-total"]').should('have.text', '1');
        cy.contains('#integration-table tbody td', /^journalpost$/)
            .closest('tr')
            .contains('button', /^Vis mer$/)
            .click();

        const completedRows = '#completed-config-table tbody tr';
        const menu = '[data-testid="action-menu-content"]';
        const activeConfiguration = '[data-testid="active-configuration"]';
        cy.get(activeConfiguration).contains(/Versjon\s+2/).should('be.visible');
        cy.get(completedRows).last().find('button').click();
        cy.get(menu).should('not.contain.text', 'Deaktiver');
        cy.get(menu).contains(/^Aktiver$/).should('be.visible');
        cy.get(activeConfiguration).click();

        cy.get(completedRows).first().find('button').click();
        cy.get(menu).contains(/^Deaktiver$/).click();
        cy.contains('button', 'Ja, jeg er sikker').click();

        cy.wait('@deactivateIntegration')
            .its('request.body')
            .should('deep.equal', { state: 'DEACTIVATED' });
        cy.contains('#integration-table tbody td', /^journalpost$/)
            .closest('tr')
            .contains('td', /^Deaktivert$/)
            .should('be.visible');
        cy.get(activeConfiguration).should('contain.text', 'Ingen aktiv konfigurasjon');
        cy.get('[data-testid="integration-0-total"]').should('have.text', '1');
        cy.get('@integrationPage.all').should('have.length', 1);
        cy.get(completedRows).should('have.length', 2).first().find('button').click();
        cy.get(menu).should('not.contain.text', 'Deaktiver');
        cy.get(menu).contains(/^Aktiver$/).should('be.visible');
    });

    it('keeps loaded rows and fills the page boundary after deactivation changes the server order', () => {
        const integrations = Array.from({ length: 55 }, (_, index) => ({
            id: index + 2,
            sourceApplicationId: 2,
            sourceApplicationIntegrationId: `integration-${index + 2}`,
            destination: 'fylkesrad',
            state: 'ACTIVE',
            activeConfigurationId: index === 0 ? 5 : null,
        }));

        cy.intercept({ method: 'GET', pathname: '**/integrasjoner' }, (req) => {
            const page = Number(req.query.side);
            const size = Number(req.query.antall);
            const ordered = [
                ...integrations.filter(({ state }) => state === 'ACTIVE'),
                ...integrations.filter(({ state }) => state === 'DEACTIVATED'),
            ];
            req.reply({
                content: ordered.slice(page * size, (page + 1) * size),
                totalElements: ordered.length,
                totalPages: Math.ceil(ordered.length / size),
            });
        }).as('integrationPage');
        cy.intercept('GET', '**/konfigurasjoner/5?*', { id: 5, version: 1 });
        cy.intercept('PATCH', '**/integrasjoner/2', (req) => {
            integrations[0] = {
                ...integrations[0],
                state: 'DEACTIVATED',
                activeConfigurationId: null,
            };
            req.reply(integrations[0]);
        }).as('deactivateIntegration');

        prep();
        cy.wait('@integrationPage');
        const rows = '#integration-table > tbody > tr:not([aria-hidden])';
        cy.get(rows).should('have.length', 25);
        cy.contains('#integration-table td', /^integration-2$/)
            .closest('tr')
            .contains('button', /^Vis mer$/)
            .click();
        cy.get('#completed-config-table tbody tr').first().find('button').click();
        cy.get('[data-testid="action-menu-content"]').contains(/^Deaktiver$/).click();
        cy.contains('button', 'Ja, jeg er sikker').click();
        cy.wait('@deactivateIntegration');
        cy.get(rows).should('have.length', 25);
        cy.get('[data-testid="active-configuration"]').should('contain.text', 'Ingen aktiv konfigurasjon');

        cy.contains('button', /^Last inn mer$/).click();
        cy.wait('@integrationPage');
        cy.wait('@integrationPage');
        cy.get(rows).should('have.length', 51);
        cy.contains('#integration-table td', /^integration-27$/).should('be.visible');

        cy.contains('button', /^Last inn mer$/).click();
        cy.wait('@integrationPage').its('request.query.side').should('equal', '2');
        cy.get(rows).should('have.length', 55).then(($rows) => {
            const ids = Array.from($rows, (row) => Number(row.children[1].textContent));
            expect(ids).to.have.members(integrations.map(({ id }) => id));
        });
    });

    it('should open panel', () => {
        prep();
        cy.contains('#integration-table tbody td', /^journalpost$/)
            .closest('tr')
            .contains('button[aria-expanded="false"]', /^Vis mer$/)
            .click();
        cy.wait('@getConfigDrafts2');
        cy.wait('@getConfigCompleted2');

        cy.get('#integration-panel-container').should('be.visible');
        cy.get('[data-testid="active-configuration"]').should(
            'contain.text',
            'Ingen aktiv konfigurasjon'
        );
        cy.get('#integration-panel-container table').should('have.length', 2);
        cy.get('#integration-panel-container table')
            .first()
            .find('tbody tr')
            .should('have.length', 1);
        cy.get('#integration-panel-container table')
            .last()
            .find('tbody tr')
            .should('have.length', 3);
        cy.contains('#integration-table tbody td', /^journalpost$/)
            .closest('tr')
            .contains('button[aria-expanded="true"]', /^Vis mindre$/)
            .click();
        cy.get('#integration-panel-container').should('not.be.visible');
    });
});
