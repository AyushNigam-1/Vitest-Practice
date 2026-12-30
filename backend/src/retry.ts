// retry.ts
export type RetryOptions = {
    retries?: number;
    baseDelayMs?: number;
};

export async function withRetry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const { retries = 3, baseDelayMs = 100 } = options;

    let lastError: unknown;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;
            if (attempt === retries) break;

            const delay = baseDelayMs * 2 ** attempt;
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }

    throw lastError;
}