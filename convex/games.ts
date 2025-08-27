import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createRoom = mutation({
  args: {
    maxPlayers: v.number(),
    password: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();

    const roomDbId = await ctx.db.insert("gameRooms", {
      hostId: userId,
      roomId,
      password: args.password,
      maxPlayers: args.maxPlayers,
      currentPlayers: [userId],
      status: "waiting",
      currentRound: 0,
      questions: [],
    });

    return { roomId, dbId: roomDbId };
  },
});

export const joinRoom = mutation({
  args: {
    roomId: v.string(),
    password: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const room = await ctx.db
      .query("gameRooms")
      .withIndex("by_room_id", (q) => q.eq("roomId", args.roomId))
      .unique();

    if (!room) throw new Error("Room not found");
    if (room.status !== "waiting") throw new Error("Room is not accepting players");
    if (room.currentPlayers.length >= room.maxPlayers) throw new Error("Room is full");
    if (room.password && room.password !== args.password) throw new Error("Invalid password");
    if (room.currentPlayers.includes(userId)) throw new Error("Already in room");

    await ctx.db.patch(room._id, {
      currentPlayers: [...room.currentPlayers, userId],
    });

    return { success: true };
  },
});

export const findRandomMatch = mutation({
  args: { maxPlayers: v.number() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Look for available rooms
    const availableRooms = await ctx.db
      .query("gameRooms")
      .withIndex("by_status", (q) => q.eq("status", "waiting"))
      .filter((q) => 
        q.and(
          q.eq(q.field("maxPlayers"), args.maxPlayers),
          q.eq(q.field("password"), undefined)
        )
      )
      .collect();

    // Filter rooms that aren't full
    const validRooms = availableRooms.filter(room => room.currentPlayers.length < args.maxPlayers);

    if (validRooms.length > 0) {
      const room = validRooms[0];
      await ctx.db.patch(room._id, {
        currentPlayers: [...room.currentPlayers, userId],
      });
      return { roomId: room.roomId, joined: true };
    }

    // Create new room if none available
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    await ctx.db.insert("gameRooms", {
      hostId: userId,
      roomId,
      maxPlayers: args.maxPlayers,
      currentPlayers: [userId],
      status: "waiting",
      currentRound: 0,
      questions: [],
    });

    return { roomId, joined: false };
  },
});

export const getRoomStatus = query({
  args: { roomId: v.string() },
  handler: async (ctx, args) => {
    const room = await ctx.db
      .query("gameRooms")
      .withIndex("by_room_id", (q) => q.eq("roomId", args.roomId))
      .unique();

    if (!room) return null;

    const players = [];
    for (const playerId of room.currentPlayers) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_user", (q) => q.eq("userId", playerId))
        .unique();
      
      if (profile) {
        players.push({
          id: playerId,
          username: profile.username,
          level: profile.level,
        });
      }
    }

    return {
      roomId: room.roomId,
      status: room.status,
      currentPlayers: players,
      maxPlayers: room.maxPlayers,
      currentRound: room.currentRound,
      isHost: room.hostId === await getAuthUserId(ctx),
    };
  },
});

export const startGame = mutation({
  args: { roomId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const room = await ctx.db
      .query("gameRooms")
      .withIndex("by_room_id", (q) => q.eq("roomId", args.roomId))
      .unique();

    if (!room) throw new Error("Room not found");
    if (room.hostId !== userId) throw new Error("Only host can start game");
    if (room.currentPlayers.length < 2) throw new Error("Need at least 2 players");

    // Generate questions for the game
    const questions = await generateGameQuestions(ctx);

    await ctx.db.patch(room._id, {
      status: "playing",
      currentRound: 1,
      questions,
    });

    // Initialize game sessions for all players
    for (const playerId of room.currentPlayers) {
      await ctx.db.insert("gameSessions", {
        roomId: args.roomId,
        playerId,
        answers: [],
        score: 0,
        eliminated: false,
        shieldsUsed: 0,
        reviveUsed: false,
        helpersUsed: 0,
      });
    }

    return { success: true };
  },
});

async function generateGameQuestions(ctx: any) {
  // For now, return sample questions. In production, this would fetch from Oxford API
  const sampleQuestions = [
    {
      id: "1",
      type: "grammar" as const,
      question: "Choose the correct form: 'I _____ to the store yesterday.'",
      options: ["go", "went", "gone", "going"],
      correctAnswer: "went",
    },
    {
      id: "2",
      type: "vocabulary" as const,
      question: "What does 'ubiquitous' mean?",
      options: ["rare", "everywhere", "expensive", "difficult"],
      correctAnswer: "everywhere",
    },
    {
      id: "3",
      type: "grammar" as const,
      question: "Which sentence is correct?",
      options: [
        "She don't like coffee",
        "She doesn't likes coffee", 
        "She doesn't like coffee",
        "She not like coffee"
      ],
      correctAnswer: "She doesn't like coffee",
    },
    // Add more questions...
  ];

  // Shuffle and return 10 questions
  return sampleQuestions.slice(0, 10);
}
