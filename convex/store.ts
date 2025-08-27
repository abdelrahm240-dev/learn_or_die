import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

const STORE_ITEMS = {
  gray_shield: { name: "Gray Shield", price: 25, description: "Protects you twice" },
  gold_shield: { name: "Gold Shield", price: 45, description: "Protects you for 10 rounds" },
  revive_card: { name: "Revive Card", price: 10, description: "Revive once after elimination" },
  helper: { name: "Helper", price: 7, description: "Remove 2 wrong answers or get hints" },
};

export const getStoreItems = query({
  args: {},
  handler: async () => {
    return Object.entries(STORE_ITEMS).map(([key, item]) => ({
      id: key,
      ...item,
    }));
  },
});

export const purchaseItem = mutation({
  args: {
    itemType: v.union(v.literal("gray_shield"), v.literal("gold_shield"), v.literal("revive_card"), v.literal("helper")),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    const item = STORE_ITEMS[args.itemType];
    const totalCost = item.price * args.quantity;

    if (profile.gems < totalCost) {
      throw new Error("Not enough gems");
    }

    // Deduct gems
    await ctx.db.patch(profile._id, {
      gems: profile.gems - totalCost,
    });

    // Add items to inventory
    const updates: any = {};
    if (args.itemType === "gray_shield") {
      updates.shields = { ...profile.shields, gray: profile.shields.gray + args.quantity };
    } else if (args.itemType === "gold_shield") {
      updates.shields = { ...profile.shields, gold: profile.shields.gold + args.quantity };
    } else if (args.itemType === "revive_card") {
      updates.reviveCards = profile.reviveCards + args.quantity;
    } else if (args.itemType === "helper") {
      updates.helpers = profile.helpers + args.quantity;
    }

    await ctx.db.patch(profile._id, updates);

    // Record purchase
    await ctx.db.insert("purchases", {
      userId,
      itemType: args.itemType,
      quantity: args.quantity,
      cost: totalCost,
    });

    return { success: true };
  },
});
