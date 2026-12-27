import { ApolloServer } from "@apollo/server";
import { GraphQLError } from "graphql";

export interface Draft {
    id: string;
    title: string;
    ownerId: string;
}

export interface DraftRepository {
    findById(id: string): Promise<Draft | null>;
    deleteById(id: string): Promise<boolean>;
}

export interface GraphQLContext {
    userId: string | null;
    draftRepo: DraftRepository;
}

const typeDefs = `#graphql
  type Draft {
    id: ID!
    title: String!
    ownerId: ID!
  }

  type Query {
    draft(id: ID!): Draft
  }

  type Mutation {
    deleteDraft(id: ID!): Boolean!
  }
`;

const resolvers = {
    Query: {
        draft: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
            return ctx.draftRepo.findById(args.id);
        },
    },
    Mutation: {
        deleteDraft: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
            if (!ctx.userId) {
                throw new GraphQLError("Authentication required", {
                    extensions: { code: "UNAUTHENTICATED" },
                });
            }

            const draft = await ctx.draftRepo.findById(args.id);
            if (!draft) {
                throw new GraphQLError("Draft not found", {
                    extensions: { code: "NOT_FOUND" },
                });
            }

            if (draft.ownerId !== ctx.userId) {
                throw new GraphQLError("Forbidden", {
                    extensions: { code: "FORBIDDEN" },
                });
            }

            return ctx.draftRepo.deleteById(args.id);
        },
    },
};

export function createApolloServer() {
    return new ApolloServer<GraphQLContext>({ typeDefs, resolvers });
}