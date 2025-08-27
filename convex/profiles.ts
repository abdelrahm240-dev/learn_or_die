import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    let profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return profile;
  },
});

export const createProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile) return existingProfile;

    const profileId = await ctx.db.insert("profiles", {
      userId,
      username: `Player${Math.floor(Math.random() * 10000)}`,
      level: "A1",
      gems: 50,
      gamesPlayed: 0,
      gamesWon: 0,
      likes: 0,
      ranking: 0,
      shields: { gray: 0, gold: 0 },
      reviveCards: 0,
      helpers: 0,
    });

    return await ctx.db.get(profileId);
  },
});

export const updateProfile = mutation({
  args: {
    username: v.optional(v.string()),
    level: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      const profileId = await ctx.db.insert("profiles", {
        userId,
        username: args.username || `Player${Math.floor(Math.random() * 10000)}`,
        level: args.level || "A1",
        gems: 50,
        gamesPlayed: 0,
        gamesWon: 0,
        likes: 0,
        ranking: 0,
        shields: { gray: 0, gold: 0 },
        reviveCards: 0,
        helpers: 0,
      });
      return;
    }

    const updates: any = {};
    if (args.username) updates.username = args.username;
    if (args.level) updates.level = args.level;

    await ctx.db.patch(profile._id, updates);
  },
});

export const getLeaderboard = query({
  args: {},
  handler: async (ctx) => {
    const profiles = await ctx.db
      .query("profiles")
      .withIndex("by_ranking")
      .order("desc")
      .take(50);

    return profiles;
  },
});

export const addGems = mutation({
  args: { amount: v.number() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      profile = await ctx.db.get(await ctx.db.insert("profiles", {
        userId,
        username: `Player${Math.floor(Math.random() * 10000)}`,
        level: "A1",
        gems: 50 + args.amount,
        gamesPlayed: 0,
        gamesWon: 0,
        likes: 0,
        ranking: 0,
        shields: { gray: 0, gold: 0 },
        reviveCards: 0,
        helpers: 0,
      }));
      return;
    }

    await ctx.db.patch(profile._id, {
      gems: profile.gems + args.amount,
    });
  },
});
