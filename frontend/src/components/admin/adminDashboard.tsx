import { useEffect, useState } from "react";
import axios from "axios";
import {
    SimpleGrid,
    Paper,
    Text,
    Title,
    Group,
    Table,
    Stack,
    Center,
    Loader,
} from "@mantine/core";
import type { Product } from "../../types/product";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

type Category = {
    id: string;
    name: string;
};

export default function Dashboard() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        Promise.all([
            axios.get<Product[]>(`${API_URL}/products`, {
                params: { limit: 100 },
                signal: controller.signal,
            }),
            axios.get<Category[]>(`${API_URL}/categories`, {
                signal: controller.signal,
            }),
        ])
            .then(([productsRes, categoriesRes]) => {
                setProducts(productsRes.data);
                setCategories(categoriesRes.data);
            })
            .catch((err) => {
                if (!axios.isCancel(err)) {
                    console.error("Failed to load dashboard data:", err);
                }
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, []);

    const categoryNameById = new Map(
        categories.map((category) => [category.id, category.name])
    );

    const stats = [
        {
            title: "Total Products",
            value: String(products.length),
            description: "Products in your store",
        },
        {
            title: "Categories",
            value: String(categories.length),
            description: "Product categories",
        },
    ];

    const recentProducts = [...products]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, 4);

    const rows = recentProducts.map((product) => (
        <Table.Tr key={product.id}>
            <Table.Td>{product.name}</Table.Td>
            <Table.Td>
                {categoryNameById.get(product.category_id) ?? "—"}
            </Table.Td>
            <Table.Td>
                NPR {product.price.toLocaleString("en-IN")}
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <Stack gap="xl">
            <div>
                <Title order={2}>Dashboard</Title>
                <Text size="sm" c="dimmed">
                    Overview of your FitKraft store
                </Text>
            </div>

            {loading ? (
                <Center py="xl">
                    <Loader />
                </Center>
            ) : (
                <>
                    <SimpleGrid cols={{ base: 1, xs: 2 }}>
                        {stats.map((stat) => (
                            <Paper
                                key={stat.title}
                                withBorder
                                p="lg"
                                radius="md"
                            >
                                <Text size="sm" c="dimmed" fw={500}>
                                    {stat.title}
                                </Text>

                                <Title order={2} mt="sm">
                                    {stat.value}
                                </Title>

                                <Text size="xs" c="dimmed" mt="xs">
                                    {stat.description}
                                </Text>
                            </Paper>
                        ))}
                    </SimpleGrid>

                    <Paper withBorder p="lg" pb={0} radius="md">
                        <Group justify="space-between" mb="lg">
                            <div>
                                <Title order={4}>Recent Products</Title>
                                <Text size="xs" c="dimmed">
                                    Recently added products
                                </Text>
                            </div>
                        </Group>

                        <Table.ScrollContainer minWidth={450}>
                            <Table highlightOnHover verticalSpacing="md">
                                <Table.Thead>
                                    <Table.Tr>
                                        <Table.Th>Product</Table.Th>
                                        <Table.Th>Category</Table.Th>
                                        <Table.Th>Price</Table.Th>
                                    </Table.Tr>
                                </Table.Thead>

                                <Table.Tbody>
                                    {rows}
                                </Table.Tbody>
                            </Table>
                        </Table.ScrollContainer>
                    </Paper>
                </>
            )}
        </Stack>
    );
}