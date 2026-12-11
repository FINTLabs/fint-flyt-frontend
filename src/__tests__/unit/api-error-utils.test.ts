import { createApiError } from '../../shared/api/utils/apiErrorUtils';

const url = '/api/intern/konfigurasjoner';
const response = new Response(null, { status: 422, statusText: 'Unprocessable Content' });

describe('createApiError', () => {
    test('reads ApiErrorResponse', () => {
        const apiErrorResponse = {
            status: 422,
            error: 'Unprocessable Content',
            message: "Validation error: ['mapping must not be null']",
            path: url,
            timestamp: '2026-12-11T08:00:00Z',
        };

        expect(createApiError(response, apiErrorResponse, url)).toEqual({
            name: 'ProblemDetail',
            error: 'Unprocessable Content',
            status: 422,
            message: "Validation error: ['mapping must not be null']",
            path: url,
            timestamp: '2026-12-11T08:00:00Z',
            errors: undefined,
        });
    });

    test('reads ProblemDetail with errors', () => {
        const problemDetail = {
            type: 'about:blank',
            title: 'Unprocessable Content',
            status: 422,
            detail: "Validation errors: ['comment must not be blank', 'mapping must not be null']",
            instance: url,
            errors: ['comment must not be blank', 'mapping must not be null'],
        };

        expect(createApiError(response, problemDetail, url)).toEqual({
            name: 'ProblemDetail',
            error: 'Unprocessable Content',
            status: 422,
            message: "Validation errors: ['comment must not be blank', 'mapping must not be null']",
            path: url,
            timestamp: undefined,
            errors: ['comment must not be blank', 'mapping must not be null'],
        });
    });

    test('reads errors given as field and message', () => {
        const problemDetail = {
            status: 422,
            detail: 'Validation errors',
            errors: [
                { field: 'comment', message: 'must not be blank' },
                { message: 'configuration is not valid' },
                { field: '', message: 'has no field' },
            ],
        };

        expect(createApiError(response, problemDetail, url).errors).toEqual([
            'comment must not be blank',
            'configuration is not valid',
            'has no field',
        ]);
    });

    test('ignores errors it cannot read', () => {
        const problemDetail = {
            status: 422,
            detail: 'Validation errors',
            errors: [42, null, { field: 'comment' }, 'mapping must not be null'],
        };

        expect(createApiError(response, problemDetail, url).errors).toEqual([
            'mapping must not be null',
        ]);
    });

    test.each([undefined, 'not a list', [], [42]])('has no errors when errors is %j', (errors) => {
        expect(
            createApiError(response, { status: 422, detail: 'Failed', errors }, url).errors
        ).toBeUndefined();
    });

    test('prefers detail over message', () => {
        expect(
            createApiError(response, { detail: 'From detail', message: 'From message' }, url)
                .message
        ).toBe('From detail');
    });

    test('uses message when detail is empty', () => {
        expect(createApiError(response, { detail: '', message: 'From message' }, url).message).toBe(
            'From message'
        );
    });

    test('uses response status when body has no status', () => {
        expect(createApiError(response, { detail: 'Failed' }, url)).toMatchObject({
            status: 422,
            error: 'Error',
            path: url,
        });
    });

    test.each([
        ['no message', { status: 500, error: 'Internal Server Error' }],
        ['empty message', { message: '' }],
        ['text body', 'Internal Server Error'],
        ['empty body', null],
    ])('gives a generic error for %s', (_, body) => {
        const serverError = new Response(null, {
            status: 500,
            statusText: 'Internal Server Error',
        });

        expect(createApiError(serverError, body, url)).toEqual({
            name: 'ApiError',
            error: 'Internal Server Error',
            status: 500,
            message: 'Request failed (500 Internal Server Error)',
            path: url,
            errors: undefined,
        });
    });
});
