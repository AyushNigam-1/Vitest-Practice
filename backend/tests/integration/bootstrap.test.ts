import { describe, expect, inject, it } from "vitest";
import { MongoClient } from "mongodb";
import { Redis } from "ioredis";

describe("Integration Container Bootstrap", () => {
    it("connects to MongoDB container via inject()", async () => {
        const mongoUri = inject("MONGO_URI");
        const client = new MongoClient(mongoUri, { directConnection: true });

        try {
            await client.connect();
            const result = await client.db("admin").command({ ping: 1 });
            expect(result.ok).toBe(1);
        } finally {
            await client.close();
        }
    });

    it("connects to Redis container via inject()", async () => {
        const redisUrl = inject("REDIS_URL");
        const redis = new Redis(redisUrl);

        try {
            const pong = await redis.ping();
            expect(pong).toBe("PONG");
        } finally {
            await redis.quit();
        }
    });
});