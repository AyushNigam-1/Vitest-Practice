import { assert, beforeEach, describe, expect, it, vi } from "vitest";
import { createApolloServer, DraftRepository } from "./graphql";

const server = createApolloServer();

const mockDraftRepo: DraftRepository = {
    findById: vi.fn(),
    deleteById: vi.fn(),
};

describe("App Test", () => {
    beforeEach(() => vi.clearAllMocks())

    it("Unauthenticated deleteDraft", async () => {
        const response = await server.executeOperation(
            {
                query: `
            mutation DeleteDraft($id: ID!) {
                deleteDraft(id: $id)
            }
        `,
                variables: { id: "draft-1" },
            },
            {
                contextValue: {
                    userId: null,
                    draftRepo: mockDraftRepo,
                },
            }
        );
        assert(response.body.kind === "single")
        expect(response.body.singleResult.errors?.[0].extensions?.code).toBe("UNAUTHENTICATED");
        expect(response.body.singleResult.data).toBeNull();
        expect(mockDraftRepo.deleteById).not.toHaveBeenCalled()
    });

    it("Forbidden deleteDraft", async () => {
        vi.mocked(mockDraftRepo.findById).mockResolvedValueOnce({ id: "draft-1", title: "test title", ownerId: "user-1" })

        const response = await server.executeOperation(
            {
                query: `
            mutation DeleteDraft($id: ID!) {
                deleteDraft(id: $id)
            }
        `,
                variables: { id: "draft-1" },
            },
            {
                contextValue: {
                    userId: "user-2",
                    draftRepo: mockDraftRepo,
                },
            }
        );
        assert(response.body.kind === "single")
        expect(response.body.singleResult.errors?.[0].extensions?.code).toBe("FORBIDDEN");
        expect(mockDraftRepo.deleteById).not.toHaveBeenCalled()
    });

    it("Authorized deleteDraft", async () => {
        vi.mocked(mockDraftRepo.findById).mockResolvedValueOnce({ id: "draft-1", title: "test title", ownerId: "user-1" })
        vi.mocked(mockDraftRepo.deleteById).mockResolvedValueOnce(true)

        const response = await server.executeOperation(
            {
                query: `
            mutation DeleteDraft($id: ID!) {
                deleteDraft(id: $id)
            }
        `,
                variables: { id: "draft-1" },
            },
            {
                contextValue: {
                    userId: "user-1",
                    draftRepo: mockDraftRepo,
                },
            }
        );
        assert(response.body.kind === "single")
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(mockDraftRepo.deleteById).toHaveBeenCalledWith("draft-1")
        expect(response.body.singleResult.data).toEqual({ deleteDraft: true })
    });

});