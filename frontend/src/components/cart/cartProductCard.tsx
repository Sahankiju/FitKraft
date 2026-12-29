import { Paper, Group, Image, Text, Stack, Badge, ActionIcon, NumberInput } from "@mantine/core";
import type { CartItem } from "../../types/cart";

type Props = {
    item: CartItem;
    groupNameById: Map<string, string>;
    optionNameById: Map<string, string>;
    profileLabel: string | null;
    onQuantityChange: (itemId: string, quantity: number) => void;
    onRemove: (itemId: string) => void;
};

export default function CartProductCard({
    item,
    groupNameById,
    optionNameById,
    profileLabel,
    onQuantityChange,
    onRemove,
}: Props) {
    const pills = Object.entries(item.selected_customisation).flatMap(([groupId, optionIds]) => {
        const groupName = groupNameById.get(groupId) ?? groupId;
        return optionIds.map((optionId) => {
            const optionName = optionNameById.get(optionId) ?? optionId;
            return `${groupName}: ${optionName}`;
        });
    });

    return (
        <Paper withBorder p="md" radius="md" style={{ opacity: item.is_available ? 1 : 0.6 }}>
            <Group align="flex-start" wrap="nowrap">
                <Image
                    src={item.product.thumbnail || undefined}
                    alt={item.product.name}
                    w={96}
                    h={96}
                    radius="md"
                    fit="cover"
                    fallbackSrc="https://placehold.co/96x96?text=No+Image"
                />

                <Stack gap={6} flex={1}>
                    <Group justify="space-between" align="flex-start" wrap="nowrap">
                        <Text fw={600}>{item.product.name}</Text>
                        <ActionIcon variant="subtle" color="gray" onClick={() => onRemove(item.id)} aria-label="Remove item">
                            ×
                        </ActionIcon>
                    </Group>

                    {!item.is_available && (
                        <Badge color="red" variant="light">
                            {item.unavailable_reason}
                        </Badge>
                    )}

                    {pills.length > 0 && (
                        <Group gap={6}>
                            {pills.map((pill) => (
                                <Badge key={pill} color="orange" variant="light" size="sm">
                                    {pill}
                                </Badge>
                            ))}
                        </Group>
                    )}

                    {profileLabel && (
                        <Text size="sm" c="dimmed">
                            {profileLabel}
                        </Text>
                    )}

                    <Group justify="space-between" align="center" mt="xs">
                        <NumberInput
                            value={item.quantity}
                            min={1}
                            max={100}
                            w={100}
                            onChange={(val) => {
                                if (typeof val === "number") onQuantityChange(item.id, val);
                            }}
                        />

                        <Stack gap={0} align="flex-end">
                            <Text fw={600}>NPR {item.line_total.toLocaleString("en-IN")}</Text>
                            {item.quantity > 1 && (
                                <Text size="xs" c="dimmed">
                                    NPR {item.unit_price.toLocaleString("en-IN")} each
                                </Text>
                            )}
                        </Stack>
                    </Group>
                </Stack>
            </Group>
        </Paper>
    );
}