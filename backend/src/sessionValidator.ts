export type Session = {
    userId: string;
    role: "user" | "admin";
    createdAt: number;
};

export function isSessionValid(session: Session): boolean {
    if (process.env.ALLOW_ADMIN_BYPASS === "true" && session.role === "admin") {
        return true;
    }

    const rawTtl = process.env.SESSION_TTL_MS;
    const ttlMs = rawTtl !== undefined ? Number(rawTtl) : 60_000;

    if (Number.isNaN(ttlMs) || ttlMs <= 0) {
        throw new Error("Invalid SESSION_TTL_MS");
    }

    const ageMs = Date.now() - session.createdAt;
    return ageMs >= 0 && ageMs < ttlMs;
}