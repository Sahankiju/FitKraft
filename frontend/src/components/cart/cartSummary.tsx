import { Paper, Title, Group, Text, Button, Divider, Stack } from "@mantine/core";

type Props = {
    subtotal: number;
    itemCount: number;
    onCheckout: () => void;
    hasUnavailableItems: boolean;
};

const npr = (amount: number) => `NPR ${amount.toLocaleString("en-IN")}`;

export default function CartSummary({ subtotal, itemCount, onCheckout, hasUnavailableItems }: Props) {
    const rows = [
        { label: `Subtotal (${itemCount} ${itemCount === 1 ? "item" : "items"})`, value: npr(subtotal) },
        { label: "Shipping", value: "Free" },
        { label: "Tailoring", value: "Included" },
    ];

    return (
        <Paper
            p={{ base: "md", sm: "lg" }}
            radius="lg"
            bg="var(--surface)"
            style={{ border: "1px solid var(--line)", boxShadow: "var(--shadow)" }}
        >
            <Title order={3} ff="var(--display)" fw={600} mb="md">
                Order summary
            </Title>

            <Stack gap="xs">
                {rows.map(({ label, value }) => (
                    <Group key={label} justify="space-between">
                        <Text size="sm" c="var(--muted)">
                            {label}
                        </Text>
                        <Text size="sm">{value}</Text>
                    </Group>
                ))}
            </Stack>

            <Divider my="md" color="var(--line)" />

            <Group justify="space-between" mb="lg">
                <Text fw={700}>Total</Text>
                <Text fw={700} fz={22} c="var(--brand)">
                    {npr(subtotal)}
                </Text>
            </Group>

            <Button
                fullWidth
                size="md"
                radius="xl"
                className="primaryButton"
                disabled={itemCount === 0 || hasUnavailableItems}
                onClick={onCheckout}
            >
                Proceed to checkout
            </Button>

            {hasUnavailableItems && (
                <Text size="xs" c="var(--danger)" ta="center" mt="xs">
                    Remove unavailable items to continue.
                </Text>
            )}

            <Text size="xs" c="var(--muted)" ta="center" mt="sm">
                Pay with Khalti
            </Text>
        </Paper>
    );
}
