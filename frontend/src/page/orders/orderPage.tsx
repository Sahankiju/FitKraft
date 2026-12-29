import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Box, Title, Text, Paper, Stack, Group, Badge, Center, Loader, Anchor } from "@mantine/core";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

type Order = {
    id: string;
    total_amount: number;
    status: "pending_payment" | "confirmed";
    payment_status: "pending" | "paid";
    payment_method: "khalti" | "cod";
    createdAt: string;
};

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios
            .get<Order[]>(`${API_URL}/orders`, { withCredentials: true })
            .then(({ data }) => setOrders(data))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <Center py="xl">
                <Loader />
            </Center>
        );
    }

    return (
        <Box w="85%" py="md" mx="auto">
            <Title order={2} mb="lg">
                My Orders
            </Title>

            {orders.length === 0 ? (
                <Text c="dimmed">You haven't placed any orders yet.</Text>
            ) : (
                <Stack gap="md">
                    {orders.map((order) => (
                        <Paper key={order.id} withBorder p="md" radius="md">
                            <Group justify="space-between">
                                <Stack gap={2}>
                                    <Anchor component={Link} to={`/orders/${order.id}`} fw={600}>
                                        Order #{order.id.slice(0, 8)}
                                    </Anchor>
                                    <Text size="xs" c="dimmed">
                                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                                    </Text>
                                </Stack>

                                <Group gap="xs">
                                    <Badge color={order.payment_status === "paid" ? "green" : "yellow"} variant="light">
                                        {order.payment_status === "paid" ? "Paid" : "Pending"}
                                    </Badge>
                                    <Text fw={600}>NPR {order.total_amount.toLocaleString("en-IN")}</Text>
                                </Group>
                            </Group>
                        </Paper>
                    ))}
                </Stack>
            )}
        </Box>
    );
}