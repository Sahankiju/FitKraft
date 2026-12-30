import { Paper, Group, Image, Text, Stack, Badge, ActionIcon, NumberInput, Box, Divider } from "@mantine/core";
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
    const pills = Object.entries(item.selected_customisation ?? {}).flatMap(([groupId, optionIds]) => {
        const groupName = groupNameById.get(groupId) ?? groupId;
        return optionIds.map((optionId) => {
            const optionName = optionNameById.get(optionId) ?? optionId;
            return `${groupName}: ${optionName}`;
        });
    });

    return (
        <Paper
            p={{ base: "sm", sm: "md" }}
            radius="lg"
            bg="var(--surface)"
            style={{ border: "1px solid var(--line)", boxShadow: "var(--shadow)" }}
        >
            <Group align="flex-start" wrap="nowrap" gap="sm">
                <Image
                    src={item.product.thumbnail || undefined}
                    alt={item.product.name}
                    w={{ base: 76, sm: 112 }}
                    h={{ base: 96, sm: 136 }}
                    radius="md"
                    fit="cover"
                    fallbackSrc="https://placehold.co/112x136?text=No+Image"
                    style={{ flexShrink: 0, opacity: item.is_available ? 1 : 0.5 }}
                />

                <Stack gap={8} flex={1} miw={0}>
                    <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
                        <Box miw={0}>
                            <Text ff="var(--display)" fw={600} fz={{ base: 16, sm: 19 }} lh={1.3}>
                                {item.product.name}
                            </Text>
                            {profileLabel && (
                                <Text size="xs" c="var(--muted)" mt={2}>
                                    For {profileLabel}
                                </Text>
                            )}
                        </Box>
                        <ActionIcon
                            variant="subtle"
                            color="var(--danger)"
                            size="lg"
                            radius="xl"
                            fz={22}
                            onClick={() => onRemove(item.id)}
                            aria-label="Remove item"
                        >
                            ×
                        </ActionIcon>
                    </Group>

                    {!item.is_available && (
                        <Text size="sm" c="var(--danger)" fw={600}>
                            {item.unavailable_reason}
                        </Text>
                    )}

                    {pills.length > 0 && (
                        <Group gap={6}>
                            {pills.map((pill) => (
                                <Badge
                                    key={pill}
                                    size="md"
                                    radius="xl"
                                    h="auto"
                                    py={3}
                                    maw="100%"
                                    bg="var(--soft)"
                                    c="var(--brand)"
                                    tt="none"
                                    fw={500}
                                    styles={{ label: { whiteSpace: "normal" } }}
                                >
                                    {pill}
                                </Badge>
                            ))}
                        </Group>
                    )}
                </Stack>
            </Group>

            <Divider my="sm" color="var(--line)" />

            <Group justify="space-between" align="center" wrap="nowrap">
                <NumberInput
                    classNames={{ input: "inputField" }}
                    aria-label="Quantity"
                    value={item.quantity}
                    min={1}
                    max={100}
                    w={90}
                    onChange={(val) => {
                        if (typeof val === "number") onQuantityChange(item.id, val);
                    }}
                />

                <Stack gap={0} align="flex-end">
                    <Text fw={700} fz={{ base: 16, sm: 18 }}>
                        NPR {item.line_total.toLocaleString("en-IN")}
                    </Text>
                    {item.quantity > 1 && (
                        <Text size="xs" c="var(--muted)">
                            NPR {item.unit_price.toLocaleString("en-IN")} each
                        </Text>
                    )}
                </Stack>
            </Group>
        </Paper>
    );
}
