import crypto from "node:crypto";

export function generateTokenId(): string {
    return crypto.randomUUID();
}