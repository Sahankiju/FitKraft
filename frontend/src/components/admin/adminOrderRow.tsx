import { Table, Text, Badge, Select } from "@mantine/core";
import { FULFILLMENT_STAGES, FULFILLMENT_LABELS, type AdminOrder, type FulfillmentStatus } from "../../types/order";

type Props = {
    order: AdminOrder;
    onStatusChange: (orderId: string, status: FulfillmentStatus) => void;
    updating: boolean;
};

export default function AdminOrderRow({ order, onStatusChange, updating }: Props) {
    return (
        <Table.Tr>
            <Table.Td>
                <Text size="sm" fw={600}>
                    #{order.id.slice(0, 8)}
                </Text>
            </Table.Td>
            <Table.Td>
                <Text size="sm" lineClamp={1} maw={220}>
                    {order.shipping_address}
                </Text>
            </Table.Td>
            <Table.Td>NPR {order.total_amount.toLocaleString("en-IN")}</Table.Td>
            <Table.Td>
                <Badge color={order.payment_method === "khalti" ? "blue" : "gray"} variant="light">
                    {order.payment_method === "khalti" ? "Khalti" : "COD"}
                </Badge>
            </Table.Td>
            <Table.Td>
                <Badge color={order.payment_status === "paid" ? "green" : "yellow"} variant="light">
                    {order.payment_status === "paid" ? "Paid" : "Pending"}
                </Badge>
            </Table.Td>
            <Table.Td>
                <Select
                    size="xs"
                    data={FULFILLMENT_STAGES.map((stage) => ({ value: stage, label: FULFILLMENT_LABELS[stage] }))}
                    value={order.fulfillment_status}
                    onChange={(value) => {
                        if (value) onStatusChange(order.id, value as FulfillmentStatus);
                    }}
                    disabled={updating}
                    allowDeselect={false}
                />
            </Table.Td>
            <Table.Td>
                <Text size="xs" c="dimmed">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </Text>
            </Table.Td>
        </Table.Tr>
    );
}