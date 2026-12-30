import { useRef, useState, type TouchEvent } from "react";

import {
    Box,
    Image,
    Stack,
    SimpleGrid,
    UnstyledButton,
    Center,
    Text,
} from "@mantine/core";

type Props = {
    images: string[];
    alt: string;
};

const MAIN_HEIGHT = { base: 360, sm: 460, md: 500 };

export default function Gallery({ images, alt }: Props) {
    const [active, setActive] = useState(0);
    const touchStart = useRef<{ x: number; y: number } | null>(null);

    const handleTouchStart = (event: TouchEvent) => {
        const touch = event.touches[0];
        touchStart.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event: TouchEvent) => {
        if (!touchStart.current) return;

        const touch = event.changedTouches[0];
        const dx = touch.clientX - touchStart.current.x;
        const dy = touch.clientY - touchStart.current.y;
        touchStart.current = null;

        // Only react to a clear sideways swipe, so page scrolling still works
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;

        setActive((i) =>
            dx < 0 ? Math.min(i + 1, images.length - 1) : Math.max(i - 1, 0)
        );
    };

    return (
        <Stack gap="sm" style={{ flex: 1, minWidth: 0 }}>
            <Box
                w="100%"
                pos="relative"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                style={{
                    overflow: "hidden",
                    touchAction: "pan-y pinch-zoom",
                    borderRadius: "var(--mantine-radius-md)",
                    border: "1px solid var(--mantine-color-default-border)",
                }}
            >
                {images.length > 0 ? (
                    <Image
                        src={images[active]}
                        alt={alt}
                        h={MAIN_HEIGHT}
                        fit="contain"
                        fallbackSrc="https://placehold.co/600x500?text=No+Image"
                    />
                ) : (
                    <Center h={MAIN_HEIGHT} bg="gray.1">
                        <Text c="dimmed" size="sm">
                            No image available
                        </Text>
                    </Center>
                )}

                {/* Position counter, so phone users know they can swipe */}
                {images.length > 1 && (
                    <Text
                        hiddenFrom="md"
                        pos="absolute"
                        right={8}
                        bottom={8}
                        px={8}
                        py={2}
                        size="xs"
                        c="white"
                        bg="rgba(0, 0, 0, 0.6)"
                        style={{ borderRadius: 999 }}
                    >
                        {active + 1} / {images.length}
                    </Text>
                )}
            </Box>

            {images.length > 1 && (
                <SimpleGrid cols={{ base: 5, sm: 6, md: 4 }} spacing="xs">
                    {images.map((src, index) => (
                        <UnstyledButton
                            key={`${src}-${index}`}
                            onClick={() => setActive(index)}
                            aria-label={`Show image ${index + 1}`}
                            style={{
                                overflow: "hidden",
                                borderRadius: "var(--mantine-radius-sm)",
                                border:
                                    index === active
                                        ? "2px solid var(--mantine-color-dark-6)"
                                        : "2px solid transparent",
                            }}
                        >
                            <Image
                                src={src}
                                alt=""
                                h={{ base: 64, sm: 80, md: 100 }}
                                fit="cover"
                            />
                        </UnstyledButton>
                    ))}
                </SimpleGrid>
            )}
        </Stack>
    );
}