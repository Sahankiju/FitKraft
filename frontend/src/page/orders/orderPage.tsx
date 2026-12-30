import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Anchor, Badge, Box, Button, Center, Group, Loader, Paper, Stack, Text, Title } from "@mantine/core";
import axios from "axios";
import type { MyOrder } from "../../components/clientProfile/profileOrders";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function OrdersPage() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState<MyOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        axios
            .get<MyOrder[]>(`${API_URL}/orders`, { withCredentials: true })
            .then(({ data }) => setOrders(data))
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <Center py="xl"><Loader /></Center>;
    }

    return (
        <Box w="85%" mx="auto" py="md">
            <Title order={2} mb="lg">My Orders</Title>

            {error && <Alert color="red" variant="light">Failed to load your orders.</Alert>}
            {!error && orders.length === 0 && <Text c="dimmed">No orders yet.</Text>}

            <Stack gap="md">
                {orders.map((o) => {
                    const paid = o.payment_status === "paid";
                    return (
                        <Paper key={o.id} withBorder radius="md" p="md">
                            <Group justify="space-between">
                                <Box>
                                    <Anchor component={Link} to={`/orders/${o.id}`} fw={600}>
                                        {o.product_names?.join(", ") || `Order #${o.id.slice(0, 8)}`}
                                    </Anchor>
                                    <Text size="sm" c="dimmed">
                                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                                    </Text>
                                </Box>
                                <Group>
                                    <Badge color={paid ? "green" : "yellow"} variant="light">
                                        {paid ? "Paid" : "Payment pending"}
                                    </Badge>
                                    <Text fw={600}>NPR {o.total_amount.toLocaleString("en-IN")}</Text>
                                </Group>
                            </Group>
                        </Paper>
                    );
                })}
            </Stack>
            <Button className="secondaryButton" mt="sm" onClick={() => navigate("/profile")}>
                ← Back
            </Button>
        </Box>
    );
}