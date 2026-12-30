import { Table, Text, Badge, Select } from "@mantine/core";
import type { AdminOrder, FulfillmentStage } from "../../types/order";

type Props = {
    order: AdminOrder;
    stages: FulfillmentStage[];
    onStatusChange: (orderId: string, status: string) => void;
    updating: boolean;
};

const METHODS = {
    khalti: { label: "Khalti", color: "grape" },
    esewa: { label: "eSewa", color: "green" },
    cod: { label: "COD", color: "gray" },
};

export default function AdminOrderRow({ order, stages, onStatusChange, updating }: Props) {
    const method = METHODS[order.payment_method];

    return (
        <Table.Tr>
            <Table.Td><Text size="sm" fw={600}>#{order.id.slice(0, 8)}</Text></Table.Td>
            <Table.Td><Text size="sm" lineClamp={1} maw={220}>{order.shipping_address}</Text></Table.Td>
            <Table.Td>NPR {order.total_amount.toLocaleString("en-IN")}</Table.Td>
            <Table.Td><Badge color={method.color} variant="light">{method.label}</Badge></Table.Td>
            <Table.Td>
                <Badge color={order.payment_status === "paid" ? "green" : "yellow"} variant="light">
                    {order.payment_status === "paid" ? "Paid" : "Pending"}
                </Badge>
            </Table.Td>
            <Table.Td>
                <Select
                    size="xs"
                    data={stages.map((s) => ({ value: s.key, label: s.label }))}
                    value={order.fulfillment_status}
                    onChange={(value) => value && onStatusChange(order.id, value)}
                    disabled={updating}
                    allowDeselect={false}
                />
            </Table.Td>
            <Table.Td>
                <Text size="xs" c="dimmed">{new Date(order.createdAt).toLocaleDateString("en-IN")}</Text>
            </Table.Td>
        </Table.Tr>
    );
}