import { parseResponse } from '../../shared/api/utils/fetchUtils';

const body = { status: 422, detail: 'Validation error' };

function responseWithContentType(contentType: string, responseBody = JSON.stringify(body)) {
    return new Response(responseBody, { status: 422, headers: { 'content-type': contentType } });
}

describe('parseResponse', () => {
    test.each([
        'application/json',
        'application/json;charset=UTF-8',
        'application/problem+json',
        'application/problem+json; charset=utf-8',
        'Application/Problem+JSON',
        'application/vnd.api+json',
    ])('parses %s as JSON', async (contentType) => {
        expect(await parseResponse(responseWithContentType(contentType))).toEqual(body);
    });

    test.each(['text/plain', 'text/plain;charset=UTF-8', 'text/html'])(
        'reads %s as text',
        async (contentType) => {
            expect(
                await parseResponse(responseWithContentType(contentType, 'User authorized'))
            ).toBe('User authorized');
        }
    );

    test('returns null for problem+json that is not valid JSON', async () => {
        expect(
            await parseResponse(responseWithContentType('application/problem+json', 'not json'))
        ).toBeNull();
    });

    test('returns null for 204 No Content', async () => {
        expect(await parseResponse(new Response(null, { status: 204 }))).toBeNull();
    });

    test('returns null without content type', async () => {
        const response = new Response(new Uint8Array([1, 2, 3]), { status: 500 });
        response.headers.delete('content-type');
        expect(await parseResponse(response)).toBeNull();
    });
});
