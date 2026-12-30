import {
    Stack,
    Group,
    Text,
    Title,
    Badge,
    ScrollArea,
    Box,
    Alert,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";

import axios from "axios";
import { useEffect, useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";

import CustomizeCard from "../../components/productDetail/customizeCard";
import Gallery from "../../components/productDetail/gallery";
import SummaryCard from "../../components/productDetail/summaryCard";

import type { ProductDetailData } from "./productDetail.Loader";

import {
    CURRENT_PROFILE_KEY,
    type MeasurementProfile,
} from "../../types/measurement";

const READY_IN_DAYS = 12;

export default function ProductDetail() {
    const { product, groups } = useLoaderData() as ProductDetailData;

    return <Detail key={product.id} product={product} groups={groups} />;
}

function Detail({ product, groups }: ProductDetailData) {
    const navigate = useNavigate();

    // The first option of every group is selected by default
    const [selected, setSelected] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            groups.flatMap((group) =>
                group.options[0] ? [[group.id, group.options[0].id]] : []
            )
        )
    );

    const [notes, setNotes] = useState("");

    // Measurement profiles
    const [profiles, setProfiles] = useState<MeasurementProfile[]>([]);
    const [profileId, setProfileId] = useState<string | null>(null);

    // Add-to-cart state
    const [addingToCart, setAddingToCart] = useState(false);
    const [cartError, setCartError] = useState<string | null>(null);

    useEffect(() => {
        axios
            .get<MeasurementProfile[]>(
                `${import.meta.env.VITE_API_URL}/api/v1/measurement-profiles`,
                { withCredentials: true }
            )
            .then(({ data }) => {
                setProfiles(data);

                const saved = sessionStorage.getItem(CURRENT_PROFILE_KEY);

                setProfileId(
                    data.find((p) => p.id === saved)?.id ?? data[0]?.id ?? null
                );
            })
            .catch(() => setProfiles([]));
    }, []);

    // All product images, thumbnail first, without duplicates
    const images = [
        ...new Set(
            [
                product.thumbnail,
                ...(product.images ?? []).map((image) => image.image_url),
            ].filter((url): url is string => Boolean(url))
        ),
    ];

    // Only options that cost extra appear as price lines
    const extras = groups.flatMap((group) => {
        const option = group.options.find((o) => o.id === selected[group.id]);

        return option && option.price_modifier > 0
            ? [
                  {
                      label: `${group.name}: ${option.name}`,
                      amount: option.price_modifier,
                  },
              ]
            : [];
    });

    const total = product.price + extras.reduce((sum, line) => sum + line.amount, 0);

    const handleAddToCart = async () => {
        setCartError(null);
        setAddingToCart(true);

        // `selected` is { groupId: optionId } (single choice per group), but
        // the backend expects { groupId: optionId[] } — wrap each in an array.
        const selected_customisation = Object.fromEntries(
            Object.entries(selected).map(([groupId, optionId]) => [groupId, [optionId]])
        );

        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL}/api/v1/cart/items`,
                {
                    product_id: product.id,
                    quantity: 1,
                    selected_customisation,
                    measurement_profile_id: profileId,
                    note: notes.trim() || undefined,
                },
                { withCredentials: true }
            );

            notifications.show({
                title: "Added to cart",
                message: `"${product.name}" has been added to your cart.`,
                color: "green",
            });
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 400) {
                const message = err.response.data?.message ?? "Could not add this item to your cart.";
                setCartError(message);
                notifications.show({
                    title: "Couldn't add to cart",
                    message,
                    color: "red",
                });
            } else if (axios.isAxiosError(err) && err.response?.status === 401) {
                navigate("/login");
            } else {
                setCartError("Something went wrong. Please try again.");
                notifications.show({
                    title: "Something went wrong",
                    message: "Please try again.",
                    color: "red",
                });
            }
        } finally {
            setAddingToCart(false);
        }
    };

    return (
        <Box w="85%" py="md" mx="auto">
            <Group align="stretch" gap="xl" wrap="nowrap" h="100%">
                <Gallery images={images} alt={product.name} />

                <ScrollArea
                    flex={1}
                    h="100%"
                    type="auto"
                    scrollbarSize={8}
                    offsetScrollbars="y"
                >
                    <Stack gap="md" pr="sm">
                        {product.featured && (
                            <Badge color="orange" variant="light" w="fit-content">
                                Featured
                            </Badge>
                        )}

                        <Title order={1}>{product.name}</Title>

                        <Stack gap={2}>
                            <Text>NPR {total.toLocaleString("en-IN")}</Text>
                            <Text size="sm" c="dimmed">
                                Includes tailoring
                            </Text>
                        </Stack>

                        <CustomizeCard
                            groups={groups}
                            selected={selected}
                            onSelect={(groupId, optionId) =>
                                setSelected((s) => ({ ...s, [groupId]: optionId }))
                            }
                            notes={notes}
                            onNotes={setNotes}
                        />

                        {cartError && (
                            <Alert color="red" variant="light">
                                {cartError}
                            </Alert>
                        )}

                        <SummaryCard
                            total={total}
                            basePrice={product.price}
                            extras={extras}
                            readyInDays={READY_IN_DAYS}
                            profiles={profiles}
                            profileId={profileId}
                            onProfile={setProfileId}
                            onAdd={handleAddToCart}
                            adding={addingToCart}
                        />
                    </Stack>
                </ScrollArea>
            </Group>
        </Box>
    );
}