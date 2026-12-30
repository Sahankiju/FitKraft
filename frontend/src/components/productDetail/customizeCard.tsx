import {
    Accordion,
    Card,
    Stack,
    Title,
    Text,
    Group,
    Button,
    Textarea,
    
} from "@mantine/core";

import type { ProductGroup } from "../../page/productDetail/productDetail.Loader";

type Props = {
    groups: ProductGroup[];
    selected: Record<string, string>;
    onSelect: (groupId: string, optionId: string) => void;
    notes: string;
    onNotes: (value: string) => void;
};

const formatExtra = (amount: number) =>
    `+NPR ${amount.toLocaleString("en-IN")}`;

export default function CustomizeCard({
    groups,
    selected,
    onSelect,
    notes,
    onNotes,
}: Props) {
    return (
        <Card withBorder radius="md" padding="md">
            <Stack gap="md">
                <Title order={3} fz={{ base: 18, sm: 22 }}>
                    Customize your garment
                </Title>

                {groups.length === 0 ? (
                    <Text size="sm" c="dimmed">
                        No customization options for this item.
                    </Text>
                ) : (
                    <Accordion defaultValue={groups[0].id}>
                        {groups.map((group) => {
                            const current = group.options.find(
                                (option) => option.id === selected[group.id]
                            );

                            return (
                                <Accordion.Item key={group.id} value={group.id}>
                                    <Accordion.Control px={0}>
                                        <Text fw={600} size="sm">
                                            {group.name}
                                        </Text>
                                        {/* Shows the current choice even when closed */}
                                        {current && (
                                            <Text size="xs" c="dimmed">
                                                {current.name}
                                                {current.price_modifier > 0
                                                    ? ` (${formatExtra(current.price_modifier)})`
                                                    : ""}
                                            </Text>
                                        )}
                                    </Accordion.Control>

                                    <Accordion.Panel>
                                        <Group gap="xs">
                                            {group.options.map((option) => {
                                                const isActive =
                                                    selected[group.id] === option.id;

                                                return (
                                                    <Button
                                                        key={option.id}
                                                        aria-pressed={isActive}
                                                        variant={isActive ? "filled" : "outline"}
                                                        color={isActive ? "var(--brand)" : "var(--muted)"}
                                                        radius="xl"
                                                        size="sm"
                                                        h="auto"
                                                        mih={40}
                                                        maw="100%"
                                                        py={6}
                                                        styles={{
                                                            root: {
                                                                backgroundColor: isActive
                                                                    ? undefined
                                                                    : "var(--bg)",
                                                            },
                                                            label: { whiteSpace: "normal" },
                                                        }}
                                                        onClick={() =>
                                                            onSelect(group.id, option.id)
                                                        }
                                                    >
                                                        <Stack gap={0} align="center">
                                                            <Text size="sm">
                                                                {option.name}
                                                            </Text>

                                                            {option.price_modifier > 0 && (
                                                                <Text size="xs">
                                                                    {formatExtra(option.price_modifier)}
                                                                </Text>
                                                            )}
                                                        </Stack>
                                                    </Button>
                                                );
                                            })}
                                        </Group>
                                    </Accordion.Panel>
                                </Accordion.Item>
                            );
                        })}
                    </Accordion>
                )}

                <Textarea
                    classNames={{
                        input: "inputField",
                    }}
                    label="Special notes"
                    placeholder="Anything the tailor should know..."
                    value={notes}
                    onChange={(event) =>
                        onNotes(event.currentTarget.value)
                    }
                    maxLength={500}
                    minRows={2}
                    autosize
                />
            </Stack>
        </Card>
    );
}