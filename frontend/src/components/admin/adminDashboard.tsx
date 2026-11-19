import {
    SimpleGrid,
    Paper,
    Text,
    Title,
    Group,
    Badge,
    Table,
    Stack,
} from "@mantine/core";

const stats = [
    {
        title: "Total Products",
        value: "32",
        description: "Products in your store",
    },
    {
        title: "Active Products",
        value: "28",
        description: "Currently available",
    },
    {
        title: "Categories",
        value: "6",
        description: "Product categories",
    },
    {
        title: "Customisation Groups",
        value: "12",
        description: "Available customisation groups",
    },
];

const recentProducts = [
    {
        id: "1",
        name: "Shirt Collared",
        category: "Shirts",
        price: 2500,
        status: "Active",
    },
    {
        id: "2",
        name: "Darwal Surwar",
        category: "Traditional",
        price: 4500,
        status: "Active",
    },
    {
        id: "3",
        name: "Shirt Coat",
        category: "Formal",
        price: 5500,
        status: "Inactive",
    },
];

export default function Dashboard() {
    const rows = recentProducts.map((product) => (
        <Table.Tr key={product.id}>
            <Table.Td>{product.name}</Table.Td>
            <Table.Td>{product.category}</Table.Td>
            <Table.Td>
                NPR {product.price.toLocaleString("en-IN")}
            </Table.Td>
            <Table.Td>
                <Badge
                    color={product.status === "Active" ? "green" : "gray"}
                    variant="light"
                >
                    {product.status}
                </Badge>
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

            <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }}>
                {stats.map((stat) => (
                    <Paper key={stat.title} withBorder p="lg" radius="md">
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

            <Paper withBorder p="lg" radius="md">
                <Group justify="space-between" mb="lg">
                    <div>
                        <Title order={4}>Recent Products</Title>
                        <Text size="xs" c="dimmed">
                            Recently added products
                        </Text>
                    </div>
                </Group>

                <Table.ScrollContainer minWidth={550}>
                    <Table highlightOnHover verticalSpacing="md">
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Product</Table.Th>
                                <Table.Th>Category</Table.Th>
                                <Table.Th>Price</Table.Th>
                                <Table.Th>Status</Table.Th>
                            </Table.Tr>
                        </Table.Thead>

                        <Table.Tbody>{rows}</Table.Tbody>
                    </Table>
                </Table.ScrollContainer>
            </Paper>
        </Stack>
    );
}