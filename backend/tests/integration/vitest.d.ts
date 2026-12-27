declare module "vitest" {
    export interface ProvidedContext {
        MONGO_URI: string;
        REDIS_URL: string;
    }
}

export { };