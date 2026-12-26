import crypto from "node:crypto";
import { env } from "./env";
import { logger } from "./logger";
import { generateTokenId } from "./cryptoHelper";

export function signToken(userId: string): string {
    const tokenId = generateTokenId();
    const payload = `${tokenId}.${userId}`;
    const signature = crypto
        .createHmac("sha256", env.JWT_SECRET)
        .update(payload)
        .digest("hex");

    logger.info("token.signed", { userId, tokenId });
    return `${payload}.${signature}`;
}

export function verifyToken(token: string): { valid: boolean; userId?: string } {
    const parts = token.split(".");
    if (parts.length !== 3) {
        logger.warn("token.invalid_format");
        return { valid: false };
    }

    const [tokenId, userId, signature] = parts;
    const expected = crypto
        .createHmac("sha256", env.JWT_SECRET)
        .update(`${tokenId}.${userId}`)
        .digest("hex");

    if (signature !== expected) {
        logger.warn("token.invalid_signature", { userId });
        return { valid: false };
    }

    return { valid: true, userId };
}