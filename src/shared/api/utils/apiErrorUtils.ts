export interface ProblemDetail {
    name: string;
    error: string;
    status: number;
    message: string;
    path: string;
    timestamp?: string;
    errors?: string[];
}

// Reads both ApiErrorResponse ({ error, message, ... }) and RFC 9457 problem details
// ({ title, detail, errors, ... }).
type ErrorResponseBody = Partial<Omit<ProblemDetail, 'errors'>> & {
    title?: string;
    detail?: unknown;
    errors?: unknown;
};

function nonEmptyString(value: unknown): string | undefined {
    return typeof value === 'string' && value.length > 0 ? value : undefined;
}

// Accepts 'path message' strings and { field, message } objects.
function readErrors(errors: unknown): string[] | undefined {
    if (!Array.isArray(errors)) {
        return undefined;
    }

    const messages = errors.flatMap((error: unknown) => {
        if (typeof error === 'string') {
            return [error];
        }
        if (typeof error === 'object' && error !== null) {
            const { field, message } = error as { field?: unknown; message?: unknown };
            if (typeof message === 'string') {
                return [nonEmptyString(field) ? `${field} ${message}` : message];
            }
        }
        return [];
    });

    return messages.length > 0 ? messages : undefined;
}

export function createApiError(
    response: Response,
    responseData: unknown,
    url: string
): ProblemDetail {
    const problem: ErrorResponseBody =
        typeof responseData === 'object' && responseData !== null
            ? (responseData as ErrorResponseBody)
            : {};
    const message = nonEmptyString(problem.detail) ?? nonEmptyString(problem.message);
    const errors = readErrors(problem.errors);

    if (message) {
        return {
            name: 'ProblemDetail',
            error: problem.error ?? problem.title ?? 'Error',
            status: problem.status ?? response.status,
            message,
            timestamp: problem.timestamp,
            path: problem.path ?? url,
            errors,
        };
    }

    return {
        name: 'ApiError',
        error: response.statusText,
        status: response.status,
        message: `Request failed (${response.status} ${response.statusText})`,
        path: url,
        errors,
    };
}
