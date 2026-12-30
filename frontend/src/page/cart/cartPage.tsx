import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Container,
    Title,
    Text,
    Flex,

    Paper,
    Stack,
    Center,
    Loader,
    Alert,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import CartProductCard from "../../components/cart/cartProductCard";
import CartSummary from "../../components/cart/cartSummary";
import type { CartResponse } from "../../types/cart";
import type { MeasurementProfile } from "../../types/measurement";

type CustomisationOption = { id: string; name: string };

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function CartPage() {
    const navigate = useNavigate();

    const [cart, setCart] = useState<CartResponse | null>(null);
    const [profiles, setProfiles] = useState<MeasurementProfile[]>([]);
    const [groupNameById, setGroupNameById] = useState<Map<string, string>>(new Map());
    const [optionNameById, setOptionNameById] = useState<Map<string, string>>(new Map());

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchCart = async () => {
        try {
            const { data } = await axios.get<CartResponse>(`${API_URL}/cart`, { withCredentials: true });
            setCart(data);
            setError(false);

            // Collect every customisation group referenced across the cart.
            const groupIds = new Set<string>();
            data.items.forEach((item) => {
                Object.keys(item.selected_customisation ?? {}).forEach((id) => groupIds.add(id));
            });

            const gMap = new Map<string, string>();
            const oMap = new Map<string, string>();

            await Promise.all(
                Array.from(groupIds).map(async (groupId) => {
                    try {
                        const [groupRes, optionsRes] = await Promise.all([
                            axios.get(`${API_URL}/customisation-groups/${groupId}`, { withCredentials: true }),
                            axios.get(`${API_URL}/customisation-groups/${groupId}/options`, { withCredentials: true }),
                        ]);

                        const groupBody = groupRes.data;
                        const optionsBody = optionsRes.data;


                        // Unwrap common response shapes.
                        const group = groupBody.data ?? groupBody.group ?? groupBody;
                        const options = Array.isArray(optionsBody)
                            ? optionsBody
                            : optionsBody.data ?? optionsBody.options ?? optionsBody.items;

                        if (group?.name) {
                            gMap.set(groupId, group.name);
                        }

                        if (Array.isArray(options)) {
                            options.forEach((o: CustomisationOption) => oMap.set(o.id, o.name));
                        } else {
                            console.error("Unexpected options response:", optionsBody);
                        }
                    } catch (err) {
                        console.error("Customisation lookup failed:", groupId, err);
                    }
                })
            );

            setGroupNameById(gMap);
            setOptionNameById(oMap);
        } catch (err) {
            console.error("Failed to load cart:", err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();

        axios
            .get<MeasurementProfile[]>(`${API_URL}/measurement-profiles`, { withCredentials: true })
            .then(({ data }) => setProfiles(data))
            .catch(() => setProfiles([]));
    }, []);

    const profileById = useMemo(() => {
        const map = new Map<string, MeasurementProfile>();
        profiles.forEach((p) => map.set(p.id, p));
        return map;
    }, [profiles]);

    const getProfileLabel = (profileId: string | null) => {
        if (!profileId) return null;
        const profile = profileById.get(profileId);
        if (!profile) return null;
        const height = profile.measurements.height;
        return height !== undefined ? `${profile.name} — ${height}" height` : profile.name;
    };

    const handleQuantityChange = async (itemId: string, quantity: number) => {
        // Optimistic update so the input feels responsive.
        setCart((prev) =>
            prev
                ? {
                      ...prev,
                      items: prev.items.map((i) =>
                          i.id === itemId
                              ? { ...i, quantity, line_total: i.unit_price * quantity }
                              : i
                      ),
                  }
                : prev
        );

        try {
            await axios.patch(
                `${API_URL}/cart/items/${itemId}`,
                { quantity },
                { withCredentials: true }
            );
            await fetchCart(); // re-sync subtotal/availability from server
        } catch {
            await fetchCart(); // roll back to server truth on failure
        }
    };

    const handleRemove = async (itemId: string) => {
        setCart((prev) =>
            prev ? { ...prev, items: prev.items.filter((i) => i.id !== itemId) } : prev
        );
        try {
            await axios.delete(`${API_URL}/cart/items/${itemId}`, { withCredentials: true });
            notifications.show({
                title: "Item removed",
                message: "The item has been removed from your cart.",
                color: "green",
            });
            await fetchCart();
        } catch {
            notifications.show({
                title: "Couldn't remove item",
                message: "Something went wrong. Please try again.",
                color: "red",
            });
            await fetchCart();
        }
    };

    const handleCheckout = () => {
        if (!cart) return;

        if (cart.items.some((item) => !item.is_available)) {
            return;
        }

        navigate("/checkout");
    };

    if (loading) {
        return (
            <Center mih="60vh">
                <Loader color="var(--brand)" />
            </Center>
        );
    }

    if (error || !cart) {
        return (
            <Container py="xl">
                <Alert color="red" variant="light">
                    Failed to load your cart. Please try again.
                </Alert>
            </Container>
        );
    }

    const hasItems = cart.items.length > 0;
    const hasUnavailableItems = cart.items.some((item) => !item.is_available);

    return (
        <Box maw={1180} px={{ base: "sm", sm: "lg" }} py={{ base: "md", md: "xl" }} mx="auto">
            <Button variant="subtle" color="var(--brand)" px={0} mb="xs" onClick={() => navigate(-1)}>
                ← Back
            </Button>

            <Box mb={{ base: "md", md: "xl" }}>
                <Title order={1} ff="var(--display)" fw={600} fz={{ base: 26, sm: 32, md: 38 }}>
                    Your cart
                </Title>
                <Text c="var(--muted)">
                    {cart.item_count} {cart.item_count === 1 ? "item" : "items"}
                </Text>
            </Box>

            {!hasItems ? (
                <Paper radius="lg" p="xl" bg="var(--surface)" style={{ border: "1px solid var(--line)" }}>
                    <Stack align="center" gap="sm" py="xl">
                        <Title order={3} ff="var(--display)" ta="center">
                            Your cart is empty
                        </Title>
                        <Text c="var(--muted)" ta="center" maw={320}>
                            Pick a design and customise it to your measurements.
                        </Text>
                        <Button className="primaryButton" mt="sm" onClick={() => navigate("/products")}>
                            Browse designs
                        </Button>
                    </Stack>
                </Paper>
            ) : (
                <Flex
                    direction={{ base: "column", md: "row" }}
                    align={{ base: "stretch", md: "flex-start" }}
                    gap={{ base: "md", md: "xl" }}
                >
                    <Stack flex={{ md: 1 }} miw={0} gap="md">
                        {hasUnavailableItems && (
                            <Alert color="red" variant="light" radius="md">
                                Remove unavailable items to continue to checkout.
                            </Alert>
                        )}

                        {cart.items.map((item) => (
                            <CartProductCard
                                key={item.id}
                                item={item}
                                groupNameById={groupNameById}
                                optionNameById={optionNameById}
                                profileLabel={getProfileLabel(item.measurement_profile_id)}
                                onQuantityChange={handleQuantityChange}
                                onRemove={handleRemove}
                            />
                        ))}
                    </Stack>

                    <Box
                        w={{ base: "100%", md: 340 }}
                        pos={{ base: "static", md: "sticky" }}
                        top={{ md: 16 }}
                        style={{ flexShrink: 0 }}
                    >
                        <CartSummary
                            subtotal={cart.subtotal}
                            itemCount={cart.item_count}
                            onCheckout={handleCheckout}
                            hasUnavailableItems={hasUnavailableItems}
                        />
                    </Box>
                </Flex>
            )}
        </Box>
    );
}