import { renderToStaticMarkup } from 'react-dom/server';

import { createApiError } from '../../shared/api/utils/apiErrorUtils';
import { parseResponse } from '../../shared/api/utils/fetchUtils';
import { ValidationErrorContent } from '../../shared/components/AlertMessage';

const validationErrors = [
    'mapping.objectMappingPerKey[newCase].valueMappingPerKey[tittel] contains references to instance values that are not present in metadata: [$if{tittel}, $if{beskrivelse}]',
    'mapping.valueMappingPerKey[type] contains value that is not parsable as type=STRING',
];
const validationMessage = `Validation errors: [${validationErrors.map((e) => `'${e}'`).join(', ')}]`;

function render(message: string, errors?: string[]) {
    return renderToStaticMarkup(<ValidationErrorContent message={message} errors={errors} />);
}

describe('ValidationErrorContent', () => {
    test('lists validation errors parsed from the message', () => {
        const html = render(validationMessage);

        expect(html).toContain('<strong>Validation errors:</strong>');
        expect(html).toContain('>newCase.tittel</div>');
        expect(html).toContain(
            '<li>contains references to instance values that are not present in metadata:</li>'
        );
        expect(html).toContain('<li>$if{tittel}</li><li>$if{beskrivelse}</li>');
        expect(html).toContain('>type</div>');
        expect(html).toContain('<li>contains value that is not parsable as type=STRING</li>');
    });

    test('lists errors the same way as the message', () => {
        expect(render('Validation errors', validationErrors)).toBe(render(validationMessage));
    });

    test('prefers errors over the message', () => {
        const html = render("Validation error: ['comment must not be blank']", [
            'mapping must not be null',
        ]);

        expect(html).toContain('mapping');
        expect(html).not.toContain('comment');
    });

    test('parses the message when errors is empty', () => {
        expect(render(validationMessage, [])).toBe(render(validationMessage));
    });

    test.each([
        'Configuration with id=5 is completed and cannot be edited',
        'Validation error without list',
    ])('shows the message as text: %s', (message) => {
        expect(render(message)).toBe(message);
    });
});

describe('configuration save error', () => {
    async function renderError(response: Response) {
        const error = createApiError(
            response,
            await parseResponse(response),
            '/api/intern/konfigurasjoner'
        );
        return render(error.message, error.errors);
    }

    test('ApiErrorResponse and ProblemDetail show the same validation errors', async () => {
        const apiErrorResponse = new Response(
            JSON.stringify({
                status: 422,
                error: 'Unprocessable Content',
                message: validationMessage,
                path: '/api/intern/konfigurasjoner',
                timestamp: '2026-12-11T08:00:00Z',
            }),
            { status: 422, headers: { 'content-type': 'application/json' } }
        );
        const problemDetail = new Response(
            JSON.stringify({
                type: 'about:blank',
                title: 'Unprocessable Content',
                status: 422,
                detail: validationMessage,
                instance: '/api/intern/konfigurasjoner',
                errors: validationErrors,
            }),
            { status: 422, headers: { 'content-type': 'application/problem+json' } }
        );

        const expected = render(validationMessage);
        expect(await renderError(apiErrorResponse)).toBe(expected);
        expect(await renderError(problemDetail)).toBe(expected);
    });

    test('ProblemDetail with errors as field and message shows the same validation errors', async () => {
        const response = new Response(
            JSON.stringify({
                type: 'about:blank',
                title: 'Unprocessable Content',
                status: 422,
                detail: validationMessage,
                instance: '/api/intern/konfigurasjoner',
                errors: validationErrors.map((e) => {
                    const containsIndex = e.indexOf(' contains ');
                    return {
                        field: e.substring(0, containsIndex),
                        message: e.substring(containsIndex + 1),
                    };
                }),
            }),
            { status: 422, headers: { 'content-type': 'application/problem+json' } }
        );
        const error = createApiError(
            response,
            await parseResponse(response),
            '/api/intern/konfigurasjoner'
        );

        expect(error.errors).toEqual(validationErrors);
        expect(render(error.message, error.errors)).toBe(render(validationMessage));
    });

    test('ProblemDetail without errors falls back to parsing detail', async () => {
        const problemDetail = new Response(
            JSON.stringify({ status: 422, detail: validationMessage }),
            { status: 422, headers: { 'content-type': 'application/problem+json' } }
        );

        expect(await renderError(problemDetail)).toBe(render(validationMessage));
    });
});
