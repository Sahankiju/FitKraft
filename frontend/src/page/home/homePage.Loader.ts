import axios from "axios";
import type { Product } from "../../types/product";

export type Category = {
    id: string;
    name: string;
    image_url: string | null;
};

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export async function homePageLoader({ request }: { request: Request }) {
    const get = async <T,>(path: string): Promise<T[]> => {
        try {
            const { data } = await axios.get<T[]>(`${API_URL}${path}`, {
                signal: request.signal,
            });
            return data;
        } catch (error) {
            // One failed request shouldn't break the whole home page
            console.error(`Failed to load ${path}:`, error);
            return [];
        }
    };

    const [categories, bestSellers] = await Promise.all([
        get<Category>("/categories"),
        get<Product>("/products?featured=true&limit=6"),
    ]);

    return { categories, bestSellers };
}