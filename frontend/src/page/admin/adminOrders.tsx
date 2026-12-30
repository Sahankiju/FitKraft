import { useEffect, useState } from "react";
import axios from "axios";
import { Box, Title, Table, SegmentedControl, Center, Loader, Alert, Text } from "@mantine/core";
import AdminOrderRow from "../../components/admin/adminOrderRow";
import type { AdminOrder, FulfillmentStage, FulfillmentStatus } from "../../types/order";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function AdminOrders() {
    const [orders, setOrders] = useState<AdminOrder[]>([]);
    const [stages, setStages] = useState<FulfillmentStage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [stagesError, setStagesError] = useState(false);
    const [activeTab, setActiveTab] = useState<FulfillmentStatus>("received");
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchOrders = async () => {
        try {
            const { data } = await axios.get<AdminOrder[]>(`${API_URL}/admin/orders`, { withCredentials: true });
            setOrders(data);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        axios
            .get<FulfillmentStage[]>(`${API_URL}/admin/fulfillment-stages`, { withCredentials: true })
            .then(({ data }) => setStages(data))
            .catch(() => setStagesError(true));
    }, []);

    const handleStatusChange = async (orderId: string, status: FulfillmentStatus) => {
        setUpdatingId(orderId);

        // Optimistic update
        setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, fulfillment_status: status } : o))
        );

        try {
            await axios.patch(
                `${API_URL}/admin/orders/${orderId}/fulfillment`,
                { fulfillment_status: status },
                { withCredentials: true }
            );
        } catch {
            await fetchOrders(); // roll back to server truth on failure
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredOrders = orders.filter((o) => o.fulfillment_status === activeTab);

    if (loading) {
        return (
            <Center py="xl">
                <Loader />
            </Center>
        );
    }

    if (error || stagesError) {
        return (
            <Box w="100%" py="lg">
                <Alert color="red" variant="light">
                    Failed to load orders.
                </Alert>
            </Box>
        );
    }

    return (
        <Box w="100%" py="lg">
            <Title order={2} mb="lg">
                Orders
            </Title>

            <SegmentedControl
                mb="lg"
                value={activeTab}
                onChange={(val) => setActiveTab(val)}
                data={stages.map((stage) => ({
                    value: stage.key,
                    label: `${stage.label} (${orders.filter((o) => o.fulfillment_status === stage.key).length})`,
                }))}
            />

            {filteredOrders.length === 0 ? (
                <Text c="dimmed">No orders in this stage.</Text>
            ) : (
                <Table.ScrollContainer minWidth={700}>
                    <Table verticalSpacing="sm" highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Order</Table.Th>
                                <Table.Th>Shipping address</Table.Th>
                                <Table.Th>Total</Table.Th>
                                <Table.Th>Method</Table.Th>
                                <Table.Th>Payment</Table.Th>
                                <Table.Th>Stage</Table.Th>
                                <Table.Th>Date</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {filteredOrders.map((order) => (
                                <AdminOrderRow
                                    key={order.id}
                                    order={order}
                                    stages={stages}
                                    onStatusChange={handleStatusChange}
                                    updating={updatingId === order.id}
                                />
                            ))}
                        </Table.Tbody>
                    </Table>
                </Table.ScrollContainer>
            )}
        </Box>
    );
}