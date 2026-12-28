import {
    Stack,
    Group,
    Text,
    Title,
    Badge,
    ScrollArea,
    Box,
} from "@mantine/core";

import axios from "axios";
import { useEffect, useState } from "react";
import { useLoaderData } from "react-router-dom";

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

    const images = product.thumbnail ? [product.thumbnail] : [];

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

    const handleAddToCart = () => {
        console.log({
            productId: product.id,
            name: product.name,
            unitPrice: total,
            selections: selected,
            notes: notes.trim(),
            profileId,
        });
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

                        <SummaryCard
                            total={total}
                            basePrice={product.price}
                            extras={extras}
                            readyInDays={READY_IN_DAYS}
                            profiles={profiles}
                            profileId={profileId}
                            onProfile={setProfileId}
                            onAdd={handleAddToCart}
                        />
                    </Stack>
                </ScrollArea>
            </Group>
        </Box>
    );
}