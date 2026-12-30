import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Box,
    Title,
    Text,
    Paper,
    Stack,
    Group,
    Badge,
    Button,
    Center,
    Loader,
    Alert,
    Divider,
} from "@mantine/core";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

type OrderItem = {
    id: string;
    product_id: string;
    quantity: number;
    unit_price: number;
    sub_total: number;
    selected_customisation: Record<string, string[]>;
    measurement_profile_id: string | null;
    measurements: Record<string, number> | null;
    note: string | null;
};

type Order = {
    id: string;
    total_amount: number;
    status: "pending_payment" | "confirmed";
    payment_status: "pending" | "paid";
    payment_method: "khalti" | "cod";
    shipping_address: string;
    createdAt: string;
    updatedAt: string;
    items?: OrderItem[];
};

export default function OrderDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<"verify" | "pay" | null>(null);

    const fetchOrder = async () => {
        try {
            const { data } = await axios.get<Order>(`${API_URL}/orders/${id}`, { withCredentials: true });
            setOrder(data);
            setError(null);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setError("Order not found.");
            } else {
                setError("Failed to load this order.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrder();
    }, [id]);

    const handleVerify = async () => {
        setActionLoading("verify");
        try {
            await axios.post(`${API_URL}/orders/${id}/verify`, {}, { withCredentials: true });
            await fetchOrder();
        } catch {
            setError("Could not check payment status. Please try again.");
        } finally {
            setActionLoading(null);
        }
    };

    const handlePayNow = async () => {
        setActionLoading("pay");
        try {
            const { data } = await axios.post<{ payment_url: string }>(
                `${API_URL}/orders/${id}/pay`,
                {},
                { withCredentials: true }
            );
            if (data.payment_url) {
                window.location.href = data.payment_url;
            }
        } catch {
            setError("Could not start payment. Please try again.");
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <Center py="xl">
                <Loader />
            </Center>
        );
    }

    if (error || !order) {
        return (
            <Box w="85%" py="md" mx="auto">
                <Alert color="red" variant="light">
                    {error ?? "Something went wrong."}
                </Alert>
            </Box>
        );
    }

    const isUnpaidKhalti = order.payment_method === "khalti" && order.payment_status === "pending";

    return (
        <Box w="85%" py="md" mx="auto">
            <Title order={2} mb="lg">
                Order #{order.id.slice(0, 8)}
            </Title>

            <Paper withBorder p="lg" radius="md" mb="lg">
                <Group justify="space-between" mb="md">
                    <Badge color={order.payment_status === "paid" ? "green" : "yellow"} variant="light">
                        {order.payment_status === "paid" ? "Paid" : "Payment pending"}
                    </Badge>
                    <Badge color={order.status === "confirmed" ? "green" : "gray"} variant="light">
                        {order.status === "confirmed" ? "Confirmed" : "Pending"}
                    </Badge>
                </Group>

                <Stack gap={4}>
                    <Text size="sm" c="dimmed">Shipping address</Text>
                    <Text size="sm">{order.shipping_address}</Text>
                </Stack>

                <Divider my="md" />

                <Group justify="space-between">
                    <Text fw={700}>Total</Text>
                    <Text fw={700}>NPR {order.total_amount.toLocaleString("en-IN")}</Text>
                </Group>

                {isUnpaidKhalti && (
                    <Group mt="lg">
                        <Button
                            variant="default"
                            loading={actionLoading === "verify"}
                            disabled={actionLoading !== null}
                            onClick={handleVerify}
                        >
                            Check payment
                        </Button>
                        <Button
                            className="primaryButton"
                            loading={actionLoading === "pay"}
                            disabled={actionLoading !== null}
                            onClick={handlePayNow}
                        >
                            Pay now
                        </Button>
                    </Group>
                )}
            </Paper>
            <Button className="secondaryButton" mt="sm" onClick={() => navigate(-1)}>
                ← Back
            </Button>
        </Box>
    );
}