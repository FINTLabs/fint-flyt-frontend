import {
    mockGenericSourceApplicationRepository,
    mockGenericAuthorizationRepository,
    mockGenericInstanceFlowTrackingRepository,
    mockGenericIntegrationRepository,
    mockSelectablesFromInstanceFlowTrackingRepository,
    mockGenericInstanceRepository,
} from '../utils/interceptions.js';

describe('Testing instance list', () => {
    beforeEach(() => {
        mockGenericAuthorizationRepository();
        mockSelectablesFromInstanceFlowTrackingRepository();
        mockGenericIntegrationRepository();
        mockGenericSourceApplicationRepository();
        mockGenericInstanceFlowTrackingRepository();
        mockGenericInstanceRepository();
    });

    function prep() {
        cy.visit('/integration/instance/list');
    }

    it('should open and show table and content', () => {
        prep();
        cy.get('#instance-table').should('be.visible');
        cy.get('#instance-table thead tr th').should('have.length', 10);
        cy.get('#instance-table > tbody > tr').should('have.length', 20); // 20 because it is an expandable table

        cy.get('#instance-row-0 [aria-label="Overført"]').should('be.visible');
        cy.get('#instance-row-3 [aria-label="Feilet"]').should('be.visible');
    });

    it('instance table should contain correct headers', () => {
        prep();
        cy.get('#instance-table').should('be.visible');
        let columns = [
            'Kildeapplikasjon',
            'Integrasjonsnavn',
            'Kildeapp. integrasjon-id',
            'Kildeapp. instans-id',
            'Tidspunkt',
            'Status',
            'Mellomlagring',
            'Destinasjons instans-id',
            ''
        ];
        columns.forEach((column) => {
            cy.get('#instance-table > :nth-child(1)').should('contain.text', column);
        });
        cy.get('#instance-table > :nth-child(1)').should('not.contain.text', 'not_a_column');
        cy.wait('@getMetadata');
    });

    it('open table and check for content in panel', () => {
        prep();
        cy.viewport(3000, 2000);

        cy.get('#instance-row-0').should('be.visible');
        cy.get('#instance-panel-0').should('not.exist');
        cy.get('#instance-row-0').click();
        cy.get('#instance-panel-0').should('be.visible');
        cy.get('#instance-panel-0 tbody tr').should('have.length', 2);
        cy.get('#instance-panel-0 tbody tr')
            .first()
            .find('a')
            .should('contain.text', 'Vis feilmelding');
    });

    it('should not show createdBy column when no events are triggered by a user', () => {
        prep();
        cy.viewport(3000, 2000);

        cy.get('#instance-row-0').click();
        cy.wait('@getHendelser');
        cy.get('#instance-panel-0').should('be.visible');
        cy.get('#instance-panel-0 thead')
            .should('not.contain.text', 'Utført av')
            .and('not.contain.text', 'Kommentar');
    });

    it('should show createdBy column and user name when an event is triggered by a user', () => {
        cy.intercept(
            'GET',
            '**/instance-flow-tracking/events?size=10&sort=timestamp%2Cdesc&sourceApplicationId=2&sourceApplicationInstanceId=*&sourceApplicationIntegrationId=journalpost',
            { fixture: 'hendelserWithUser.json' }
        ).as('getHendelserWithUser');

        prep();
        cy.viewport(3000, 2000);

        cy.get('#instance-row-0').click();
        cy.wait('@getHendelserWithUser');
        cy.get('#instance-panel-0').should('be.visible');
        cy.get('#instance-panel-0 thead')
            .should('contain.text', 'Utført av')
            .and('not.contain.text', 'Kommentar');
        cy.get('#instance-panel-0 tbody tr')
            .first()
            .should('contain.text', 'Test Testesen');
        cy.get('#instance-panel-0 tbody tr')
            .eq(1)
            .find('td')
            .eq(2)
            .should('have.text', '');
    });

    it('shows the author and comment action in separate history columns', () => {
        cy.intercept(
            'GET',
            '**/instance-flow-tracking/events?size=10&sort=timestamp%2Cdesc&sourceApplicationId=2&sourceApplicationInstanceId=*&sourceApplicationIntegrationId=journalpost',
            { fixture: 'hendelserWithUserAndComment.json' }
        ).as('getHendelserWithUserAndComment');

        prep();
        cy.viewport(3000, 2000);

        cy.get('#instance-row-0').click();
        cy.wait('@getHendelserWithUserAndComment');
        cy.get('#instance-panel-0').should('be.visible');
        cy.get('#instance-panel-0 thead th').eq(2).should('have.text', 'Utført av');
        cy.get('#instance-panel-0 thead th').eq(3).should('have.text', 'Kommentar');

        cy.get('#instance-panel-0 tbody tr')
            .first()
            .should('contain.text', 'Manuelt behandlet')
            .within(() => {
                cy.get('td').eq(2).should('have.text', 'Test Testesen');
                cy.get('td').eq(3).contains('button', 'Vis kommentar').click();
            });
        cy.contains('Manuelt overført etter feil i mapping').should('be.visible');
        cy.contains('dialog[open] button', 'Lukk').click();

        cy.get('#instance-panel-0 tbody tr').eq(1).within(() => {
            cy.get('td').eq(2).should('have.text', '');
            cy.get('td').eq(3).should('have.text', '');
        });
    });

    it('saves a long comment, shows it with the new status and clears the next dialog', () => {
        // Aksel's autosizing textarea can report a deferred resize in the browser.
        cy.on('uncaught:exception', (error) => {
            if (error.message.includes('ResizeObserver loop completed with undelivered notifications')) {
                return false;
            }
        });

        const comment = 'Vurdert av saksbehandler. '.repeat(12).trim();
        let summaries;
        cy.fixture('filter/instanser.json').then((instances) => {
            const failed = instances.find((instance) => instance.status === 'FAILED');
            summaries = [
                { ...failed, sourceApplicationInstanceId: 'first-instance', comment: null },
                { ...failed, sourceApplicationInstanceId: 'next-instance', comment: null },
            ];
        });
        cy.intercept('GET', '**/instance-flow-tracking/summaries?size=10', (request) => {
            request.reply({ body: summaries });
        }).as('manualSummaries');
        cy.intercept(
            'POST',
            '**/instance-flow-tracking/events/instance-manually-rejected',
            (request) => {
                const summary = summaries.find(
                    (instance) =>
                        instance.sourceApplicationInstanceId === request.body.sourceApplicationInstanceId
                );
                summary.status = 'ABORTED';
                summary.comment = request.body.comment ?? null;
                request.reply({ statusCode: 200, body: { comment: summary.comment } });
            }
        ).as('manualStatus');

        prep();
        cy.wait('@manualSummaries');
        cy.get('#0-action-toggle > button').click();
        cy.get('#statusButton').click();
        cy.get('dialog[open] select').select('instance-manually-rejected');
        cy.get('dialog[open] textarea:not([aria-hidden=true])').type(comment, { delay: 0 });
        cy.contains('dialog[open] button', 'Lagre').click();
        cy.wait('@manualStatus').its('request.body').should('deep.include', {
            sourceApplicationInstanceId: 'first-instance',
            comment,
        });
        cy.wait('@manualSummaries');

        cy.get('#instance-row-0 [aria-label="Avbrutt"]').then(([$status]) => {
            const status = $status.getBoundingClientRect();
            cy.get('#instance-row-1 [aria-label="Feilet"]').should(([$otherStatus]) => {
                expect($otherStatus.getBoundingClientRect().left).to.be.closeTo(status.left, 1);
            });
            cy.contains('#instance-row-0 button', 'Vis kommentar')
                .should(([$button]) => {
                    const button = $button.getBoundingClientRect();
                    expect(button.left).to.be.greaterThan(status.right);
                    expect(button.top + button.height / 2).to.be.closeTo(
                        status.top + status.height / 2,
                        1
                    );
                })
                .click();
        });
        cy.get('dialog[open]').should('contain.text', comment);
        cy.contains('dialog[open] button', 'Lukk').click();

        cy.get('#instance-row-1').should('not.contain.text', 'Vis kommentar');
        cy.get('#1-action-toggle > button').click();
        cy.get('#statusButton').click();
        cy.get('dialog[open] textarea:not([aria-hidden=true])').should('have.value', '');
        cy.get('dialog[open] select').should('have.value', '');
        cy.get('dialog[open] select').select('instance-manually-rejected');
        cy.contains('dialog[open] button', 'Lagre').click();
        cy.wait('@manualStatus').then(({ request }) => {
            expect(request.body.sourceApplicationInstanceId).to.equal('next-instance');
            expect(request.body).not.to.have.property('comment');
        });
    });

    it('it should post correct id for retry', () => {
        prep();

        cy.viewport(3000, 2000);
        cy.get('#3-action-toggle > button').click();
        cy.get('#retryButton').click();

        cy.wait('@postRetry').its('response.statusCode').should('be.oneOf', [200])
        cy.contains('Kunne ikke starte ny kjøring av instansen').should('not.exist');
        cy.get('#3-action-toggle > button').click();
        cy.get('#retryButton').should('have.attr', 'aria-disabled', 'true');
    });

    it('should show error message when retry fails', () => {
        cy.intercept(
            { method: 'POST', url: '**/handlinger/instanser/*/prov-igjen', times: 1 },
            {
                statusCode: 500,
                headers: { 'content-type': 'application/problem+json' },
                body: { type: 'about:blank', title: 'Internal Server Error', status: 500 },
            }
        ).as('postRetryError');
        prep();

        cy.viewport(3000, 2000);
        cy.get('#3-action-toggle > button').click();
        cy.get('#retryButton').click();

        cy.wait('@postRetryError');
        cy.contains('Kunne ikke starte ny kjøring av instansen. Prøv igjen senere.').should(
            'be.visible'
        );
        cy.get('#3-action-toggle > button').click();
        cy.get('#retryButton').should('not.have.attr', 'aria-disabled');
        cy.get('#retryButton').click();
        cy.wait('@postRetry').its('response.statusCode').should('eq', 200);
        cy.contains('Kunne ikke starte ny kjøring av instansen').should('not.exist');
    });

    it('should show the filters form in modal when the Filters button is clicked', () => {
        prep();

        cy.get('[data-testid="filters-form"]').should('not.exist'); // Adjust selector as needed
        cy.get('[data-testid="filters-form-button"]').should('have.text', 'Filtrer tabellen');

        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="filters-form"]').should('be.visible');
    });

    it('should open the filter menu and select a status', () => {
        prep();

        cy.get('[data-testid="active-filters"]').should('have.text', 'Ingen aktive filtre');


        cy.get('[data-testid="filters-form-button"]').click();

        cy.get('[data-testid="time-filter"]').should('exist');
        cy.get('[data-testid="time-filter"]').click();

        cy.get('[data-testid="integration-filter"]').should('exist');
        cy.get('[data-testid="integration-filter"]').click();

        cy.get('[data-testid="instance-filter"]').should('exist');
        cy.get('[data-testid="instance-filter"]').click();

        cy.get('[data-testid="status-filter"]').should('exist');
        cy.get('[data-testid="status-filter"]').click();
        cy.get('[data-testid="status-options"]').within(() => {
            cy.get('input[type="checkbox"]').should('have.length', 4);
            cy.contains('label', /^Overført$/).click();
            cy.get('input[type="checkbox"]:checked').should('have.value', 'TRANSFERRED');
        });

        cy.get('[data-testid="advanced-filter"]').should('exist');
        cy.get('[data-testid="advanced-filter"]').click();

        cy.contains('button', 'Tilbakestill').should('be.visible');
        cy.get('[data-testid="filters-submit"]').should('have.text', 'Søk');

    });

    it('should show icon indicating active filters', () => {
        prep();

        cy.get('[data-testid="filters-form-button"]').click();
        cy.get('[data-testid="status-filter"]').click();
        cy.contains('[data-testid="status-options"] label', /^Overført$/).click();
        cy.get('[data-testid="filters-submit"]').click();

        cy.wait('@newSummariesWithFilter').then((interception) => {
            expect(interception).to.exist;
            expect(interception.response.statusCode).to.eq(200);
        });

            cy.get('[data-testid="active-filters"] > ul > li').should('have.length', 1);
            cy.get('[data-testid="active-filters"] > ul > li').first().should('have.text', 'Status: Overført');

            cy.get('[data-testid="active-filters"] > button').click();
            cy.get('[data-testid="active-filters"]').should('have.text', 'Ingen aktive filtre');

    });
});
