import axios from "axios";
import type { LoaderFunctionArgs } from "react-router-dom";
import type { Product } from "../../types/product";

export type Category = {
    id: string;
    name: string;
    image_url: string | null;
};

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export async function productPageLoader({ request }: LoaderFunctionArgs) {
    const [products, categories] = await Promise.all([
        axios
            .get<Product[]>(`${API_URL}/products?limit=100`, { signal: request.signal })
            .then(({ data }) => data)
            .catch(() => {
                throw new Response("Failed to load products", { status: 500 });
            }),
        axios
            .get<Category[]>(`${API_URL}/categories`, { signal: request.signal })
            .then(({ data }) => data)
            // The page still works without the category filter
            .catch(() => [] as Category[]),
    ]);

    return { products, categories };
}