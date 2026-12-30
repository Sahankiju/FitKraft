import { useState } from 'react';
import axios from 'axios';
import { Alert, Anchor, Badge, Box, Button, Divider, Group, Modal, Paper, Text, Title, UnstyledButton } from '@mantine/core';
import { Link } from 'react-router-dom';
import OrderTracker from "../../components/clientProfile/orderTracker";
import type { FulfillmentStage } from "../../types/order";
import { BRAND, npr } from "../../data/profileData";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export type MyOrder = {
  id: string;
  total_amount: number;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  createdAt: string;
  product_names: string[];
};

type Props = {
  orders: MyOrder[];
  stages: FulfillmentStage[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  onDeleted: (id: string) => void;
};

export default function RecentOrders({ orders, stages, expandedId, onToggle, onDeleted }: Props) {
  const [target, setTarget] = useState<MyOrder | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const closeModal = () => {
    setTarget(null);
    setDeleteError(null);
  };

  const handleDelete = async () => {
    if (!target) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await axios.delete(`${API_URL}/orders/${target.id}`, { withCredentials: true });
      onDeleted(target.id);
      closeModal();
    } catch (err) {
      setDeleteError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ?? "Failed to delete order."
          : "Failed to delete order."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Paper withBorder radius="lg">
      <Group justify="space-between" p="md">
        <Title order={3} size="h4">Recent orders</Title>
        <Anchor component={Link} to="/orders" c={BRAND} size="sm" fw={600}>View all →</Anchor>
      </Group>

      {orders.length === 0 && <Text c="dimmed" size="sm" px="md" pb="md">No orders yet.</Text>}

      {orders.slice(0, 5).map((o) => {
        const open = o.id === expandedId;
        const confirmed = o.payment_status === "paid" || o.status === "confirmed";
        const stage = stages.find((s) => s.key === o.fulfillment_status);
        const label = confirmed ? stage?.label ?? o.fulfillment_status : "Awaiting payment";
        const canDelete = o.payment_status !== "paid" && o.fulfillment_status === "received";

        return (
          <Box key={o.id}>
            <Divider />
            <UnstyledButton w="100%" p="md" onClick={() => onToggle(o.id)} aria-expanded={open}>
              <Group wrap="nowrap">
                <Group flex={1} gap="xs">
                  <Text fw={600} size="sm">{o.product_names.join(", ") || `#${o.id.slice(0, 8)}`}</Text>
                  <Badge variant="light" color={!confirmed ? "orange" : o.fulfillment_status === "delivered" ? "green" : "blue"}>
                    {label}
                  </Badge>
                </Group>
                <Box ta="right">
                  <Text fw={600} size="sm">{npr(o.total_amount)}</Text>
                  <Text size="xs" c="dimmed">{new Date(o.createdAt).toLocaleDateString("en-IN")}</Text>
                </Box>
                <Text c="dimmed">{open ? "▲" : "▼"}</Text>
              </Group>
            </UnstyledButton>

            {open && (
              <>
                <OrderTracker stages={stages} current={o.fulfillment_status} confirmed={confirmed} />
                <Group justify="flex-end" px="md" pb="md">
                  {!canDelete && (
                    <Text size="xs" c="dimmed">Paid or in-progress orders can't be deleted.</Text>
                  )}
                  <Button color="red" variant="light" size="xs" disabled={!canDelete} onClick={() => setTarget(o)}>
                    Delete order
                  </Button>
                </Group>
              </>
            )}
          </Box>
        );
      })}

      <Modal opened={target !== null} onClose={closeModal} title="Delete order" centered>
        {deleteError && <Alert color="red" variant="light" mb="md">{deleteError}</Alert>}
        <Text size="sm">Delete the order for {target?.product_names.join(", ")}? This cannot be undone.</Text>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={closeModal} disabled={deleting}>Cancel</Button>
          <Button color="red" loading={deleting} onClick={handleDelete}>Delete</Button>
        </Group>
      </Modal>
    </Paper>
  );
}