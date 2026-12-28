import { cartsRepository } from "../repositories/cartRepository";
import { MAX_QUANTITY, type AddCartItem } from "../zodSchema/cartsSchema";

export class CartError extends Error {
  constructor(message: string, public status: 400 | 404 | 409) {
    super(message);
  }
}

type Rules = Awaited<ReturnType<typeof cartsRepository.getCustomisationRules>>;
type Selection = Record<string, string[]>;

// Checks a selection against the product's rules and works out the extra price.
const checkSelection = (rules: Rules, selection: Selection) => {
  let extra = 0;
  const groupIds = new Set(rules.map((g) => g.id));

  if (Object.keys(selection).some((id) => !groupIds.has(id))) {
    return { error: "A customisation group does not belong to this product", extra };
  }

  for (const group of rules) {
    const chosen = selection[group.id] ?? [];
    const min = Math.max(group.min_selections, group.required ? 1 : 0);
    const max = group.selection_type === "single" ? 1 : group.max_selections;

    if (new Set(chosen).size !== chosen.length) {
      return { error: `${group.name}: the same option is selected twice`, extra };
    }
    if (chosen.length < min) {
      return { error: `${group.name}: select at least ${min}`, extra };
    }
    if (max !== null && chosen.length > max) {
      return { error: `${group.name}: select at most ${max}`, extra };
    }

    for (const optionId of chosen) {
      const option = group.options.find((o) => o.id === optionId);
      if (!option) {
        return { error: `${group.name}: that option is not available`, extra };
      }
      extra += option.price_modifier;
    }
  }

  return { error: null, extra };
};

export const cartServices = {
  // Prices are always calculated here from current data, never taken from the client.
  getCart: async (userId: string) => {
    const rows = await cartsRepository.getItems(userId);

    const productIds = [...new Set(rows.map((r) => r.product.id))];
    const rulesByProduct = new Map(
      await Promise.all(
        productIds.map(
          async (id) => [id, await cartsRepository.getCustomisationRules(id)] as const
        )
      )
    );

    const items = rows.map(({ item, product }) => {
      const { error, extra } = checkSelection(
        rulesByProduct.get(product.id)!,
        item.selected_customisation as Selection
      );
      const unavailable_reason = product.is_active
        ? error
        : "Product is no longer available";
      const unit_price = product.price + extra;

      return {
        ...item,
        product,
        is_available: unavailable_reason === null,
        unavailable_reason,
        unit_price,
        line_total: unit_price * item.quantity,
      };
    });

    const available = items.filter((i) => i.is_available);

    return {
      items,
      item_count: available.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: available.reduce((sum, i) => sum + i.line_total, 0),
    };
  },

  addItem: async (userId: string, data: AddCartItem) => {
    const product = await cartsRepository.getProduct(data.product_id);
    if (!product || !product.is_active) {
      throw new CartError("Product not found", 404);
    }

    const rules = await cartsRepository.getCustomisationRules(product.id);
    const { error } = checkSelection(rules, data.selected_customisation);
    if (error) throw new CartError(error, 400);

    if (
      data.measurement_profile_id &&
      !(await cartsRepository.ownsMeasurementProfile(userId, data.measurement_profile_id))
    ) {
      throw new CartError("Measurement profile not found", 404);
    }

    // Drop empty groups so {} and { group: [] } count as the same line.
    const selected_customisation = Object.fromEntries(
      Object.entries(data.selected_customisation).filter(([, ids]) => ids.length > 0)
    );

    const item = await cartsRepository.addItem(
      userId,
      { ...data, selected_customisation },
      MAX_QUANTITY
    );
    if (!item) {
      throw new CartError(`Quantity cannot be more than ${MAX_QUANTITY}`, 409);
    }
    return item;
  },

  updateItem: async (userId: string, itemId: string, quantity: number) => {
    const item = await cartsRepository.updateItemQuantity(userId, itemId, quantity);
    if (!item) throw new CartError("Cart item not found", 404);
    return item;
  },

  removeItem: async (userId: string, itemId: string) => {
    const item = await cartsRepository.removeItem(userId, itemId);
    if (!item) throw new CartError("Cart item not found", 404);
  },

  clearCart: (userId: string) => cartsRepository.clear(userId),
};