import Redis from "ioredis";
import { Db, MongoClient } from "mongodb";
import { MongoCachedDraftRepository } from "./draftRepo";
import { afterAll, assert, beforeAll, beforeEach, describe, expect, inject, it, vi } from "vitest";
import request from "supertest"
import { createApolloServer } from "../../src/graphql";
import { signToken } from "../../src/tokenService";
import { createApp } from "../../src/app";

describe("API Integration Flow", () => {
    const server = createApolloServer()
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

    it("Query warms Redis cache through Apollo", async () => {
        await repo.create({ id: "draft-1", title: "First", ownerId: "u-1" })
        const response = await server.executeOperation(
            {
                query: `
            query Draft($id: ID!) {
                draft(id: $id){ id title ownerId }
            }
        `,
                variables: { id: "draft-1" },
            },
            {
                contextValue: {
                    userId: null,
                    draftRepo: repo,
                },
            }
        );
        assert(response.body.kind === "single")
        expect(response.body.singleResult.data?.draft).toEqual({ id: "draft-1", title: "First", ownerId: "u-1" });
        expect(await redis.get("draft:draft-1")).toStrictEqual(JSON.stringify({ "id": "draft-1", "title": "First", "ownerId": "u-1" }))
    });

    it("Forbidden deleteDraft preserves both MongoDB and Redis", async () => {
        await repo.create({ id: "d-1", title: "First", ownerId: "user-1" })
        await repo.findById("d-1")
        const response = await server.executeOperation(
            {
                query: `
            mutation DeleteDraft($id: ID!) {
                deleteDraft(id: $id)
            }
        `,
                variables: { id: "d-1" },
            },
            {
                contextValue: {
                    userId: "user-2",
                    draftRepo: repo,
                },
            }
        );
        assert(response.body.kind === "single")
        expect(response.body.singleResult.errors?.[0].extensions?.code).toBe("FORBIDDEN")
        expect(await db.collection("drafts").findOne({ id: "d-1" })).not.toBeNull();
        expect(await repo.findById("d-1")).toStrictEqual({ "id": "d-1", "title": "First", "ownerId": "user-1" })
        expect(await redis.get("draft:d-1")).toStrictEqual(JSON.stringify({ "id": "d-1", "title": "First", "ownerId": "user-1" }))
    });

    it("Authorized end-to-end flow (HTTP auth → GraphQL delete → cache invalidation)", async () => {
        const token = signToken("user-1")
        const app = createApp()
        const res = await request(app).get("/me").set("Authorization", `Bearer ${token}`);

        await repo.create({ id: "d-1", title: "First", ownerId: res.body.userId })
        await repo.findById("d-1")
        const response = await server.executeOperation(
            {
                query: `
            mutation DeleteDraft($id: ID!) {
                deleteDraft(id: $id)
            }
        `,
                variables: { id: "d-1" },
            },
            {
                contextValue: {
                    userId: res.body.userId,
                    draftRepo: repo,
                },
            }
        );
        assert(response.body.kind === "single")
        expect(response.body.singleResult.data).toEqual({ deleteDraft: true })
        expect(await redis.get("draft:d-1")).toBeNull()
    });

});