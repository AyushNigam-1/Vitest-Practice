import type { TestProject } from "vitest/node";
import { MongoDBContainer } from "@testcontainers/mongodb";
import { RedisContainer } from "@testcontainers/redis";

export default async function setup({ provide }: TestProject) {
    const [mongoContainer, redisContainer] = await Promise.all([
        new MongoDBContainer("mongo:7").start(),
        new RedisContainer("redis:7-alpine").start(),
    ]);

    provide("MONGO_URI", mongoContainer.getConnectionString());
    provide("REDIS_URL", redisContainer.getConnectionUrl());

    return async () => {
        await Promise.all([mongoContainer.stop(), redisContainer.stop()]);
    };
}