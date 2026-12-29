import type { Product } from "./product";

export type CartItem = {
    id: string;
    cart_id: string;
    product_id: string;
    quantity: number;
    selected_customisation: Record<string, string[]>;
    measurement_profile_id: string | null;
    note: string | null;
    created_at: string;
    updated_at: string;
    product: Product;
    is_available: boolean;
    unavailable_reason: string | null;
    unit_price: number;
    line_total: number;
};

export type CartResponse = {
    items: CartItem[];
    item_count: number;
    subtotal: number;
};