import Redis from "ioredis";
import { Db, MongoClient } from "mongodb";
import { MongoCachedDraftRepository } from "./draftRepo";
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it, vi } from "vitest";

describe("MongoCachedDraftRepository", () => {
    let client: MongoClient;
    let db: Db;
    let redis: Redis;
    let repo: MongoCachedDraftRepository;

    beforeAll(async () => {
        const mongoUri = inject("MONGO_URI");
        const redisUrl = inject("REDIS_URL");

        client = new MongoClient(mongoUri, { directConnection: true });
        await client.connect();
        db = client.db("skribe_test");

        redis = new Redis(redisUrl);
        repo = new MongoCachedDraftRepository(db, redis);
    });

    beforeEach(async () => {
        await db.collection("drafts").deleteMany({});
        await redis.flushdb();
    });

    afterAll(async () => {
        await client.close();
        await redis.quit();
    });

    it("Cache miss populates Redis", async () => {
        await repo.create({ id: "d-1", title: "First", ownerId: "u-1" })
        expect(await redis.get("draft:d-1")).toBe(null)
        const draft = await repo.findById("d-1")
        expect(draft).toStrictEqual({ "id": "d-1", "title": "First", "ownerId": "u-1" })
        expect(await redis.get("draft:d-1")).toStrictEqual(JSON.stringify({ "id": "d-1", "title": "First", "ownerId": "u-1" }))
    });

    it("Cache hit skips MongoDB", async () => {
        await repo.create({ id: "d-1", title: "First", ownerId: "u-1" })
        await repo.findById("d-1")
        await db.collection("drafts").deleteOne({ id: "d-1" })
        const draft = await repo.findById("d-1")
        expect(draft).toStrictEqual({ "id": "d-1", "title": "First", "ownerId": "u-1" })
    });

    it("Delete invalidates both MongoDB and Redis", async () => {
        await repo.create({ id: "d-1", title: "First", ownerId: "u-1" })
        await repo.findById("d-1")
        const deleted = await repo.deleteById("d-1")
        expect(deleted).toBeTruthy()
        expect(await redis.get("draft:d-1")).toBeNull()
        expect(await repo.findById("d-1")).toBeNull()
    });

});