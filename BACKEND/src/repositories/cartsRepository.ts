import { db } from "../db/db_connection";

import {carts} from "../db/schema/carts";
import { cart_items } from "../db/schema/cart_items";
import { product } from "../db/schema/product_schema";
import type { AddCartItem } from "../zodSchema/cartsSchema";
import type {UpdateCartItem} from "../zodSchema/cartsSchema";

import { eq, and  } from "drizzle-orm";

export const getOrCreateCart = async (userId: string) => {
  // Check if the user already has a cart
  const existingCart = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);

  if (existingCart.length > 0) {
    return existingCart[0];
  }

  // Create a new cart
  const [newCart] = await db
    .insert(carts)
    .values({
      user_id: userId,
    })
    .onConflictDoNothing({
      target: carts.user_id,
    })
    .returning();

  // Handle concurrent requests:
  // Another request may have created the cart first.
  if (newCart) {
    return newCart;
  }

  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);

  return cart;
};



export const getCartByUserId = async (userId: string) => {
  // Find the user's cart
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);

  // Cart doesn't exist
  if (!cart) {
    return null;
  }

  // Fetch cart items with product details
  const items = await db
    .select({
      cart_item: cart_items,
      product: product,
    })
    .from(cart_items)
    .innerJoin(
      product,
      eq(cart_items.product_id, product.id)
    )
    .where(eq(cart_items.cart_id, cart.id));

  return {
    ...cart,
    items: items.map((item) => ({
      ...item.cart_item,
      product: item.product,
    })),
  };
};



export const addCartItem = async (
  userId: string,
  data: AddCartItem
) => {
  return await db.transaction(async (tx) => {
    // 1. Find or create user's cart
    const [existingCart] = await tx
      .select()
      .from(carts)
      .where(eq(carts.user_id, userId))
      .limit(1);

    let cart = existingCart;

    if (!cart) {
      const [newCart] = await tx
        .insert(carts)
        .values({ user_id: userId })
        .onConflictDoNothing({
          target: carts.user_id,
        })
        .returning();

      cart = newCart;

      // Handle concurrent cart creation
      if (!cart) {
        const [foundCart] = await tx
          .select()
          .from(carts)
          .where(eq(carts.user_id, userId))
          .limit(1);

        cart = foundCart;
      }
    }

    if (!cart) {
      throw new Error("Unable to retrieve or create cart");
    }

    // 2. Find existing items for the same product
    const existingItems = await tx
      .select()
      .from(cart_items)
      .where(
        and(
          eq(cart_items.cart_id, cart.id),
          eq(cart_items.product_id, data.product_id)
        )
      );

    // 3. Normalize JSON for reliable comparison
    const normalize = (value: unknown): string => {
      if (Array.isArray(value)) {
        return `[${value.map(normalize).join(",")}]`;
      }

      if (value !== null && typeof value === "object") {
        const object = value as Record<string, unknown>;

        return `{${Object.keys(object)
          .sort()
          .map(
            (key) =>
              `${JSON.stringify(key)}:${normalize(object[key])}`
          )
          .join(",")}}`;
      }

      return JSON.stringify(value);
    };

    // 4. Find an exact matching cart item
    const matchingItem = existingItems.find((item) => {
      return (
        normalize(item.selected_customisation) ===
          normalize(data.selected_customisation) &&
        item.measurement_profile_id ===
          (data.measurement_profile_id ?? null) &&
        item.note === (data.note ?? null)
      );
    });

    // 5. Increase quantity if item already exists
    if (matchingItem) {
      const [updatedItem] = await tx
        .update(cart_items)
        .set({
          quantity: matchingItem.quantity + data.quantity,
          updated_at: new Date(),
        })
        .where(eq(cart_items.id, matchingItem.id))
        .returning();

      return updatedItem;
    }

    // 6. Otherwise insert a new cart item
    const [newItem] = await tx
      .insert(cart_items)
      .values({
        cart_id: cart.id,
        product_id: data.product_id,
        quantity: data.quantity,
        selected_customisation:
          data.selected_customisation,
        measurement_profile_id:
          data.measurement_profile_id ?? null,
        note: data.note ?? null,
      })
      .returning();

    return newItem;
  });
};



export const updateCartItem = async (
  userId: string,
  itemId: string,
  data: UpdateCartItem
) => {
  // 1. Find the user's cart
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);

  if (!cart) {
    return null;
  }

  // 2. Update only an item belonging to this user's cart
  const [updatedItem] = await db
    .update(cart_items)
    .set({
      quantity: data.quantity,
      updated_at: new Date(),
    })
    .where(
      and(
        eq(cart_items.id, itemId),
        eq(cart_items.cart_id, cart.id)
      )
    )
    .returning();

  return updatedItem ?? null;
};



export const removeCartItem = async (
  userId: string,
  itemId: string
) => {
  // 1. Find the user's cart
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);

  if (!cart) {
    return null;
  }

  // 2. Delete the item only if it belongs to this user's cart
  const [deletedItem] = await db
    .delete(cart_items)
    .where(
      and(
        eq(cart_items.id, itemId),
        eq(cart_items.cart_id, cart.id)
      )
    )
    .returning();

  return deletedItem ?? null;
};



export const clearCart = async (userId: string) => {
  // 1. Find the user's cart
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);

  if (!cart) {
    return false;
  }

  // 2. Delete all items belonging to this cart
  await db
    .delete(cart_items)
    .where(eq(cart_items.cart_id, cart.id));

  return true;
};
