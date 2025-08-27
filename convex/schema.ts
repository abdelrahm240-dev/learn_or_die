import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles with game stats
  profiles: defineTable({
    userId: v.id("users"),
    username: v.string(),
    level: v.string(), // A1, A2, B1, B2, C1, C2
    gems: v.number(),
    gamesPlayed: v.number(),
    gamesWon: v.number(),
    likes: v.number(),
    ranking: v.number(),
    shields: v.object({
      gray: v.number(), // protects 2 times
      gold: v.number(), // protects for 10 rounds
    }),
    reviveCards: v.number(),
    helpers: v.number(),
  }).index("by_user", ["userId"])
    .index("by_ranking", ["ranking"]),

  // Friend relationships
  friendships: defineTable({
    requesterId: v.id("users"),
    addresseeId: v.id("users"),
    status: v.union(v.literal("pending"), v.literal("accepted"), v.literal("blocked")),
  }).index("by_requester", ["requesterId"])
    .index("by_addressee", ["addresseeId"]),

  // Chat messages between friends
  messages: defineTable({
    senderId: v.id("users"),
    receiverId: v.id("users"),
    content: v.string(),
    read: v.boolean(),
  }).index("by_conversation", ["senderId", "receiverId"]),

  // Game rooms
  gameRooms: defineTable({
    hostId: v.id("users"),
    roomId: v.string(),
    password: v.optional(v.string()),
    maxPlayers: v.number(), // 2, 4, or 7
    currentPlayers: v.array(v.id("users")),
    status: v.union(v.literal("waiting"), v.literal("playing"), v.literal("finished")),
    currentRound: v.number(),
    questions: v.array(v.object({
      id: v.string(),
      type: v.union(v.literal("grammar"), v.literal("vocabulary"), v.literal("listening"), v.literal("writing")),
      question: v.string(),
      options: v.optional(v.array(v.string())),
      correctAnswer: v.string(),
      audioUrl: v.optional(v.string()),
    })),
  }).index("by_room_id", ["roomId"])
    .index("by_status", ["status"]),

  // Game sessions and player answers
  gameSessions: defineTable({
    roomId: v.string(),
    playerId: v.id("users"),
    answers: v.array(v.object({
      questionId: v.string(),
      answer: v.string(),
      correct: v.boolean(),
      timeSpent: v.number(),
    })),
    score: v.number(),
    eliminated: v.boolean(),
    shieldsUsed: v.number(),
    reviveUsed: v.boolean(),
    helpersUsed: v.number(),
  }).index("by_room", ["roomId"])
    .index("by_player", ["playerId"]),

  // Store purchases
  purchases: defineTable({
    userId: v.id("users"),
    itemType: v.union(v.literal("gray_shield"), v.literal("gold_shield"), v.literal("revive_card"), v.literal("helper")),
    quantity: v.number(),
    cost: v.number(),
  }).index("by_user", ["userId"]),

  // Questions database (Oxford dictionary based)
  questions: defineTable({
    type: v.union(v.literal("grammar"), v.literal("vocabulary"), v.literal("listening"), v.literal("writing")),
    level: v.union(v.literal("A1"), v.literal("A2"), v.literal("B1"), v.literal("B2"), v.literal("C1"), v.literal("C2")),
    question: v.string(),
    options: v.optional(v.array(v.string())),
    correctAnswer: v.string(),
    explanation: v.optional(v.string()),
    audioUrl: v.optional(v.string()),
  }).index("by_type_level", ["type", "level"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
