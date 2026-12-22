import { createContext, useContext, type ReactNode } from "react";

type CacheMap = Map<string, unknown>;

const CacheContext = createContext<CacheMap | null>(null);

export function CacheProvider({
    cache,
    children,
}: {
    cache: CacheMap;
    children: ReactNode;
}) {
    return (
        <CacheContext.Provider value={cache}>{children}</CacheContext.Provider>
    );
}

export function useCache() {
    const cache = useContext(CacheContext);
    if (!cache) {
        throw new Error("useCache must be used inside a CacheProvider");
    }
    return cache;
}