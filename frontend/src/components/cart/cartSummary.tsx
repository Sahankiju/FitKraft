import { Paper, Title, Group, Text, Button, Divider, Badge, Stack } from "@mantine/core";

type Props = {
    subtotal: number;
    itemCount: number;
    onCheckout: () => void;
    hasUnavailableItems: boolean;
};

export default function CartSummary({ subtotal, itemCount, onCheckout, hasUnavailableItems }: Props) {
    return (
        <Paper withBorder p="lg" radius="md">
            <Title order={3} mb="lg">
                Order summary
            </Title>

            <Stack gap="xs">
                <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                        Subtotal
                    </Text>
                    <Text size="sm">NPR {subtotal.toLocaleString("en-IN")}</Text>
                </Group>

                <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                        Shipping
                    </Text>
                    <Text size="sm">Free</Text>
                </Group>

                <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                        Tailoring
                    </Text>
                    <Text size="sm">Included</Text>
                </Group>
            </Stack>

            <Divider my="md" />

            <Group justify="space-between" mb="lg">
                <Text fw={700}>Total</Text>
                <Text fw={700}>NPR {subtotal.toLocaleString("en-IN")}</Text>
            </Group>

            <Button
                fullWidth
                className="primaryButton"
                disabled={itemCount === 0 || hasUnavailableItems}
                onClick={onCheckout}
            >
                Proceed to checkout
            </Button>

            {hasUnavailableItems && (
                <Text size="xs" c="red" ta="center" mt="xs">
                    Remove unavailable items to continue.
                </Text>
            )}

            <Group justify="center" mt="sm">
                <Badge variant="outline" color="gray">
                    Khalti
                </Badge>
            </Group>
        </Paper>
    );
}