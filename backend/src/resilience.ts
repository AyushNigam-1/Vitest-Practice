import { logger } from "./logger";

export interface Session {
    userId: string;
    createdAt: number;
    expiresAt: number;
}

export function createSession(userId: string, ttlSeconds: number): Session {
    const now = Date.now();
    return {
        userId,
        createdAt: now,
        expiresAt: now + ttlSeconds * 1000,
    };
}

export function isSessionValid(session: Session): boolean {
    return Date.now() < session.expiresAt;
}

export async function withRetry<T>(
    operation: () => Promise<T>,
    options: { maxAttempts?: number; baseDelayMs?: number } = {}
): Promise<T> {
    const { maxAttempts = 3, baseDelayMs = 100 } = options;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;
            if (attempt === maxAttempts) break;

            const delayMs = baseDelayMs * 2 ** (attempt - 1); // 100ms, 200ms, ...
            logger.warn("operation.retrying", { attempt, delayMs });
            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
    }

    throw lastError;
}