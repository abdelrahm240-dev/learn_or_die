import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const searchUserById = query({
  args: { searchId: v.string() },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .filter((q) => q.eq(q.field("userId"), args.searchId))
      .first();

    if (!profile) return null;

    const user = await ctx.db.get(profile.userId);
    return {
      id: profile.userId,
      username: profile.username,
      level: profile.level,
      email: user?.email,
    };
  },
});

export const sendFriendRequest = mutation({
  args: { friendId: v.id("users") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (userId === args.friendId) {
      throw new Error("Cannot send friend request to yourself");
    }

    // Check if friendship already exists
    const existing = await ctx.db
      .query("friendships")
      .withIndex("by_requester", (q) => q.eq("requesterId", userId))
      .filter((q) => q.eq(q.field("addresseeId"), args.friendId))
      .first();

    if (existing) {
      throw new Error("Friend request already sent");
    }

    await ctx.db.insert("friendships", {
      requesterId: userId,
      addresseeId: args.friendId,
      status: "pending",
    });

    return { success: true };
  },
});

export const acceptFriendRequest = mutation({
  args: { requestId: v.id("friendships") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const request = await ctx.db.get(args.requestId);
    if (!request || request.addresseeId !== userId) {
      throw new Error("Invalid friend request");
    }

    await ctx.db.patch(args.requestId, { status: "accepted" });
    return { success: true };
  },
});

export const getFriends = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const friendships = await ctx.db
      .query("friendships")
      .filter((q) => 
        q.and(
          q.or(
            q.eq(q.field("requesterId"), userId),
            q.eq(q.field("addresseeId"), userId)
          ),
          q.eq(q.field("status"), "accepted")
        )
      )
      .collect();

    const friends = [];
    for (const friendship of friendships) {
      const friendId = friendship.requesterId === userId ? friendship.addresseeId : friendship.requesterId;
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_user", (q) => q.eq("userId", friendId))
        .unique();
      
      if (profile) {
        friends.push({
          id: friendId,
          username: profile.username,
          level: profile.level,
          online: true, // TODO: implement online status
        });
      }
    }

    return friends;
  },
});

export const getPendingRequests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const requests = await ctx.db
      .query("friendships")
      .withIndex("by_addressee", (q) => q.eq("addresseeId", userId))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();

    const pendingRequests = [];
    for (const request of requests) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_user", (q) => q.eq("userId", request.requesterId))
        .unique();
      
      if (profile) {
        pendingRequests.push({
          id: request._id,
          requesterId: request.requesterId,
          username: profile.username,
          level: profile.level,
        });
      }
    }

    return pendingRequests;
  },
});
