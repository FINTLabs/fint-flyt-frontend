function createAbortSignal(timeout?: number): AbortSignal | undefined {
    if (!timeout) {
        return undefined;
    }

    const controller = new AbortController();
    setTimeout(() => controller.abort(), timeout);
    return controller.signal;
}

export function resolveAbortSignal(
    signal?: AbortSignal,
    timeout?: number
): AbortSignal | undefined {
    const timeoutSignal = createAbortSignal(timeout);

    if (signal && timeoutSignal) {
        const controller = new AbortController();
        const onAbort = () => controller.abort();

        if (signal.aborted || timeoutSignal.aborted) {
            controller.abort();
            return controller.signal;
        }

        signal.addEventListener('abort', onAbort, { once: true });
        timeoutSignal.addEventListener('abort', onAbort, { once: true });
        return controller.signal;
    }

    return signal ?? timeoutSignal;
}

export function buildSearchParams(
    params?: Record<string, string | string[] | number | boolean | null | undefined>
): URLSearchParams {
    const searchParams = new URLSearchParams();

    if (!params) {
        return searchParams;
    }

    Object.entries(params).forEach(([key, value]) => {
        if (value == null) {
            return;
        }

        (Array.isArray(value) ? value : [value]).forEach((v) => {
            searchParams.append(key, String(v));
        });
    });

    return searchParams;
}

export function getTokenExpiration(token: string): number {
    try {
        const jwt = token.replace('Bearer ', '');
        const payload = JSON.parse(atob(jwt.split('.')[1]));

        return payload.exp * 1000;
    } catch {
        return 0;
    }
}

export function isTokenValid(
    token: string | null,
    expiresAt: number,
    refreshBufferMs = 60_000
): boolean {
    if (!token) {
        return false;
    }

    return Date.now() < expiresAt - refreshBufferMs;
}

export async function parseResponse(response: Response): Promise<unknown> {
    if (response.status === 204 || response.headers.get('content-length') === '0') {
        return null;
    }

    const contentType = response.headers.get('content-type');
    const mediaType = contentType?.split(';')[0].trim().toLowerCase();
    const isJson = mediaType === 'application/json' || mediaType?.endsWith('+json');

    if (isJson) {
        try {
            return await response.json();
        } catch {
            return null;
        }
    }

    if (!contentType) {
        try {
            await response.body?.cancel();
        } catch {
            // ignore cancel errors
        }
        return null;
    }

    try {
        return await response.text();
    } catch {
        return null;
    }
}
