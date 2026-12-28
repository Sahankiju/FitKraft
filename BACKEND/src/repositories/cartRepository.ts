import { and, asc, eq, inArray, or } from "drizzle-orm";

import { db } from "../db/db_connection";
import { carts } from "../db/schema/carts";
import { cart_items } from "../db/schema/cart_items";
import { product } from "../db/schema/product_schema";
import { customisation_group } from "../db/schema/customisation_group";
import { customisation_option } from "../db/schema/customisation_option";
import { product_customisation } from "../db/schema/product_customisation";
import { measurement_profiles } from "../db/schema/measurement_profiles";
import type { AddCartItem } from "../zodSchema/cartsSchema";

// Order of keys and of option ids must not matter when comparing selections.
const normalize = (value: unknown): string => {
  if (Array.isArray(value)) {
    return `[${value.map(normalize).sort().join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const object = value as Record<string, unknown>;
    return `{${Object.keys(object)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${normalize(object[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
};

const findCart = async (userId: string) => {
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.user_id, userId))
    .limit(1);
  return cart;
};

export const cartsRepository = {
  getItems: async (userId: string) => {
    return db
      .select({ item: cart_items, product })
      .from(cart_items)
      .innerJoin(carts, eq(cart_items.cart_id, carts.id))
      .innerJoin(product, eq(cart_items.product_id, product.id))
      .where(eq(carts.user_id, userId))
      .orderBy(asc(cart_items.created_at), asc(cart_items.id));
  },

  getProduct: async (productId: string) => {
    const [row] = await db.select().from(product).where(eq(product.id, productId));
    return row ?? null;
  },

  // Groups attached to the product, plus groups that belong only to it,
  // each with its active options.
  getCustomisationRules: async (productId: string) => {
    const rows = await db
      .select({
        group: customisation_group,
        required: product_customisation.required,
      })
      .from(customisation_group)
      .leftJoin(
        product_customisation,
        and(
          eq(product_customisation.group_id, customisation_group.id),
          eq(product_customisation.product_id, productId)
        )
      )
      .where(
        or(
          eq(customisation_group.product_id, productId),
          eq(product_customisation.product_id, productId)
        )
      );

    if (rows.length === 0) return [];

    const options = await db
      .select()
      .from(customisation_option)
      .where(
        and(
          inArray(customisation_option.group_id, rows.map((r) => r.group.id)),
          eq(customisation_option.is_active, true)
        )
      );

    return rows.map(({ group, required }) => ({
      ...group,
      required: required ?? false,
      options: options.filter((o) => o.group_id === group.id),
    }));
  },

  ownsMeasurementProfile: async (userId: string, profileId: string) => {
    const [row] = await db
      .select({ id: measurement_profiles.id })
      .from(measurement_profiles)
      .where(
        and(
          eq(measurement_profiles.id, profileId),
          eq(measurement_profiles.user_id, userId)
        )
      );
    return Boolean(row);
  },

  // Returns null if merging would push the quantity above maxQuantity.
  addItem: async (userId: string, data: AddCartItem, maxQuantity: number) => {
    return db.transaction(async (tx) => {
      await tx
        .insert(carts)
        .values({ user_id: userId })
        .onConflictDoNothing({ target: carts.user_id });

      // Lock the cart so two concurrent "add" requests run one after the
      // other, instead of both inserting the same line.
      const [cart] = await tx
        .select()
        .from(carts)
        .where(eq(carts.user_id, userId))
        .for("update");

      if (!cart) throw new Error("Unable to retrieve or create cart");

      const existing = await tx
        .select()
        .from(cart_items)
        .where(
          and(
            eq(cart_items.cart_id, cart.id),
            eq(cart_items.product_id, data.product_id)
          )
        );

      const match = existing.find(
        (item) =>
          normalize(item.selected_customisation) ===
            normalize(data.selected_customisation) &&
          item.measurement_profile_id === (data.measurement_profile_id ?? null) &&
          (item.note || null) === (data.note || null)
      );

      if (match) {
        const quantity = match.quantity + data.quantity;
        if (quantity > maxQuantity) return null;

        const [updated] = await tx
          .update(cart_items)
          .set({ quantity, updated_at: new Date() })
          .where(eq(cart_items.id, match.id))
          .returning();
        return updated!;
      }

      const [created] = await tx
        .insert(cart_items)
        .values({
          cart_id: cart.id,
          product_id: data.product_id,
          quantity: data.quantity,
          selected_customisation: data.selected_customisation,
          measurement_profile_id: data.measurement_profile_id ?? null,
          note: data.note || null,
        })
        .returning();
      return created!;
    });
  },

  updateItemQuantity: async (userId: string, itemId: string, quantity: number) => {
    const cart = await findCart(userId);
    if (!cart) return null;

    const [updated] = await db
      .update(cart_items)
      .set({ quantity, updated_at: new Date() })
      .where(and(eq(cart_items.id, itemId), eq(cart_items.cart_id, cart.id)))
      .returning();
    return updated ?? null;
  },

  removeItem: async (userId: string, itemId: string) => {
    const cart = await findCart(userId);
    if (!cart) return null;

    const [deleted] = await db
      .delete(cart_items)
      .where(and(eq(cart_items.id, itemId), eq(cart_items.cart_id, cart.id)))
      .returning();
    return deleted ?? null;
  },

  clear: async (userId: string) => {
    const cart = await findCart(userId);
    if (!cart) return;
    await db.delete(cart_items).where(eq(cart_items.cart_id, cart.id));
  },
};