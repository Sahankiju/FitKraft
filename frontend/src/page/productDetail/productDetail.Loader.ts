import axios from "axios";
import type { LoaderFunctionArgs } from "react-router-dom";

import type { Product } from "../../types/product";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export interface ProductImage {
    id: string;
    image_url: string;
    display_order: number;
}

export type ProductWithImages = Product & { images: ProductImage[] };

export interface ProductOption {
    id: string;
    name: string;
    price_modifier: number;
    thumbnail: string | null;
    is_active: boolean;
}

export interface ProductGroup {
    id: string;
    name: string;
    selection_type: "single" | "multiple";
    min_selections: number;
    max_selections: number | null;
    required: boolean;
    display_order: number;
    options: ProductOption[];
}

export interface ProductDetailData {
    product: ProductWithImages;
    groups: ProductGroup[];
}

export async function productDetailLoader({
    request,
    params,
}: LoaderFunctionArgs): Promise<ProductDetailData> {
    const productId = params.id;

    if (!productId) {
        throw new Response("Missing product id", { status: 400 });
    }

    try {
        // Both requests start together instead of one after the other
        const [productRes, groupsRes] = await Promise.all([
            axios.get<ProductWithImages>(`${API_URL}/products/${productId}`, {
                signal: request.signal,
            }),
            axios.get<{ data: ProductGroup[] }>(
                `${API_URL}/products/${productId}/customisations`,
                { signal: request.signal }
            ),
        ]);

        return {
            product: productRes.data,
            groups: groupsRes.data.data, // the groups reply is { message, data: [...] }
        };
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            throw new Response("Product not found", { status: 404 });
        }

        throw new Response("Could not load product details", { status: 500 });
    }
}