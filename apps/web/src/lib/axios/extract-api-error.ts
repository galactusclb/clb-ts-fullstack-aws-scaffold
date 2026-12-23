import { ApiError } from '@/utils/api/api-error';

type ApiPayload = {
    error?: string | { message?: string; code?: string };
    message?: string;
    details?: unknown;
};

export const extractApiError = (response: { status: number; data: unknown }): ApiError => {
    const payload =
        response.data && typeof response.data === 'object'
            ? (response.data as ApiPayload)
            : undefined;

    const error = payload?.error;
    const message =
        (typeof error === 'string' ? error : error?.message) ||
        payload?.message ||
        'Request failed';
    const code =
        (typeof error === 'string' ? undefined : error?.code) ??
        errorCodeFromDetails(payload?.details);
    return new ApiError(message, { status: response.status, code, details: payload?.details });
};

function errorCodeFromDetails(details: unknown): string | undefined {
    if (!details || typeof details !== 'object' || Array.isArray(details)) return undefined;
    const { code } = details as { code?: unknown };
    return typeof code === 'string' ? code : undefined;
}
