// Parse the same way the redirect will, then require the same origin. This
// rejects `//host`, `/\host` and tab/newline tricks that a prefix check misses.
const PLACEHOLDER_ORIGIN = 'http://return-to.invalid';

export function sanitizeReturnTo(input: unknown): string {
    if (typeof input !== 'string' || !input.startsWith('/')) return '/';
    try {
        const url = new URL(input, PLACEHOLDER_ORIGIN);
        if (url.origin !== PLACEHOLDER_ORIGIN) return '/';
        return url.pathname + url.search + url.hash;
    } catch {
        return '/';
    }
}
