import type { Collection, Db } from "mongodb";
import type { Redis } from "ioredis";
import type { Draft, DraftRepository } from "../../src/graphql";

const CACHE_TTL_SECONDS = 60;

export class MongoCachedDraftRepository implements DraftRepository {
    private collection: Collection<Draft>;

    constructor(
        db: Db,
        private redis: Redis
    ) {
        this.collection = db.collection<Draft>("drafts");
    }

    private cacheKey(id: string): string {
        return `draft:${id}`;
    }

    async create(draft: Draft): Promise<Draft> {
        await this.collection.insertOne({ ...draft });
        return draft;
    }

    async findById(id: string): Promise<Draft | null> {
        const cached = await this.redis.get(this.cacheKey(id));
        if (cached) {
            return JSON.parse(cached) as Draft;
        }

        const doc = await this.collection.findOne({ id }, { projection: { _id: 0 } });
        if (!doc) return null;

        await this.redis.set(this.cacheKey(id), JSON.stringify(doc), "EX", CACHE_TTL_SECONDS);
        return doc;
    }

    async deleteById(id: string): Promise<boolean> {
        const result = await this.collection.deleteOne({ id });
        await this.redis.del(this.cacheKey(id));
        return result.deletedCount === 1;
    }
}