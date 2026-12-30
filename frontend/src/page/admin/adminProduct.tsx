import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Box, Title, Button, Group, Center, Loader, Alert } from "@mantine/core";
import AdminProductList from "../../components/admin/adminProductList";
import type { Product } from "../../types/product";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function AdminProduct() {
    const navigate = useNavigate();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        axios
            .get<Product[]>(`${API_URL}/products`, {
                params: { limit: 100 },   // added
                signal: controller.signal,
            })
            .then(({ data }) => {
                setProducts(data);
                setError(false);
            })
            .catch((err) => {
                if (!axios.isCancel(err)) setError(true);
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, []);

    return (
        <Box w="100%" py="lg">
            <Group justify="space-between" mb="lg">
                <Title order={2}>Products</Title>
                <Group gap="sm">
                    <Button
                        className="secondaryButton"
                        onClick={() => navigate("/admin/categories/add")}
                    >
                        Add Category
                    </Button>
                    <Button
                        className="primaryButton"
                        onClick={() => navigate("/admin/products/add")}
                    >
                        Add Product
                    </Button>
                </Group>
            </Group>

            {loading ? (
                <Center py="xl">
                    <Loader />
                </Center>
            ) : error ? (
                <Alert color="red" variant="light">
                    Failed to load products. Please try again.
                </Alert>
            ) : (
                <AdminProductList products={products} />
            )}
        </Box>
    );
}