import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Title,
    Text,
    Grid,
    Stack,
    Paper,
    TextInput,
    Select,
    Radio,
    Button,
    Group,
    Center,
    Loader,
    Alert,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { authClient } from "../../lib/auth-client";
import type { CartResponse } from "../../types/cart";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

const CITY_OPTIONS = [
    { value: "Kathmandu", label: "Kathmandu" },
    { value: "Lalitpur", label: "Lalitpur" },
    { value: "Bhaktapur", label: "Bhaktapur" },
];

type PaymentMethod = "khalti" | "esewa" | "cod";

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { data: session } = authClient.useSession();

    const [cart, setCart] = useState<CartResponse | null>(null);
    const [loadingCart, setLoadingCart] = useState(true);

    const [phone, setPhone] = useState("");
    const [streetAddress, setStreetAddress] = useState("");
    const [city, setCity] = useState<string | null>(null);
    const [landmark, setLandmark] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("khalti");

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    useEffect(() => {
        axios
            .get<CartResponse>(`${API_URL}/cart`, { withCredentials: true })
            .then(({ data }) => setCart(data))
            .catch(() => setCart(null))
            .finally(() => setLoadingCart(false));
    }, []);

    const validate = (): string | null => {
        if (!/^9[78]\d{8}$/.test(phone.trim())) return "Enter a 10-digit phone number starting with 98 or 97.";
        if (!streetAddress.trim()) return "Street address is required.";
        if (!city) return "Please select a city.";
        return null;
    };

    const handlePlaceOrder = async () => {
    setFormError(null);

    const validationError = validate();
        if (validationError) {
            setFormError(validationError);
            return;
        }

        const name = session?.user?.name ?? "Customer";
        const parts = [name, streetAddress.trim(), city, phone.trim(), landmark.trim()].filter(Boolean);
        const shipping_address = parts.join(", ");

        setSubmitting(true);

        try {
            const { data } = await axios.post(
                `${API_URL}/orders`,
                { shipping_address, payment_method: paymentMethod },
                { withCredentials: true }
            );

            const { order, payment_url } = data;

            if (payment_url) {
                window.location.href = payment_url; // Khalti or eSewa: leaves the site, no toast needed
            } else {
                notifications.show({
                    title: "Order placed",
                    message: "Your order has been placed. Pay when it arrives.",
                    color: "green",
                });
                navigate(`/orders/${order.id}`); // COD: no payment step needed
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const status = err.response?.status;
                const message = err.response?.data?.message;
                let shown = "Something went wrong. Please try again.";

                if (status === 400) shown = message ?? "Invalid input. Please check your details.";
                else if (status === 401) {
                    navigate("/login");
                    return;
                } else if (status === 404) shown = message ?? "Something wasn't found. Please refresh and try again.";
                else if (status === 409) shown = message ?? "Your cart has changed. Please review it again.";
                else if (status === 502) shown = message ?? "Payment link failed, but your order was saved.";

                setFormError(shown);
                notifications.show({ title: "Couldn't place order", message: shown, color: "red" });
            } else {
                const shown = `Unexpected error: ${err instanceof Error ? err.message : String(err)}`;
                setFormError(shown);
                notifications.show({ title: "Couldn't place order", message: shown, color: "red" });
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingCart) {
        return (
            <Center py="xl">
                <Loader />
            </Center>
        );
    }

    return (
        <Box w="85%" py="md" mx="auto">
            <Title order={2}>Checkout</Title>
            <Text c="dimmed" mb="lg">
                Delivery and payment. Your measurements are already attached.
            </Text>

            <Grid>
                <Grid.Col span={{ base: 12, md: 8 }}>
                    <Stack gap="lg">
                        <Paper withBorder p="lg" radius="md">
                            <Title order={4} mb="md">
                                Delivery details
                            </Title>

                            {formError && (
                                <Alert color="red" variant="light" mb="md">
                                    {formError}
                                </Alert>
                            )}

                            <Stack gap="md">
                                <Group grow>
                                    <TextInput
                                        label="Full name"
                                        value={session?.user?.name ?? ""}
                                        readOnly
                                    />
                                    <TextInput
                                        label="Phone"
                                        placeholder="98XXXXXXXX"
                                        value={phone}
                                        onChange={(e) => setPhone(e.currentTarget.value)}
                                    />
                                </Group>

                                <TextInput
                                    label="Street address"
                                    placeholder="e.g. Thamel Marg 14"
                                    value={streetAddress}
                                    onChange={(e) => setStreetAddress(e.currentTarget.value)}
                                    required
                                />

                                <Group grow>
                                    <Select
                                        label="City"
                                        placeholder="Select a city"
                                        data={CITY_OPTIONS}
                                        value={city}
                                        onChange={setCity}
                                        required
                                    />
                                    <TextInput
                                        label="Landmark"
                                        placeholder="Near..."
                                        value={landmark}
                                        onChange={(e) => setLandmark(e.currentTarget.value)}
                                    />
                                </Group>
                            </Stack>
                        </Paper>

                        <Paper withBorder p="lg" radius="md">
                            <Title order={4} mb="md">
                                Payment
                            </Title>

                            <Radio.Group
                                value={paymentMethod}
                                onChange={(val) => setPaymentMethod(val as PaymentMethod)}
                            >
                                <Stack gap="sm">
                                    <Paper withBorder p="md" radius="md">
                                        <Radio
                                            value="khalti"
                                            label="Khalti"
                                            description="Pay with your Khalti wallet"
                                        />
                                    </Paper>
                                    <Paper withBorder p="md" radius="md">
                                        <Radio
                                            value="esewa"
                                            label="eSewa"
                                            description="Pay with your eSewa wallet"
                                        />
                                    </Paper>
                                    <Paper withBorder p="md" radius="md">
                                        <Radio
                                            value="cod"
                                            label="Cash on Delivery"
                                            description="Pay when your order arrives"
                                        />
                                    </Paper>
                                </Stack>
                            </Radio.Group>
                        </Paper>
                    </Stack>
                </Grid.Col>

                <Grid.Col span={{ base: 12, md: 4 }}>
                    <Paper withBorder p="lg" radius="md">
                        <Title order={4} mb="lg">
                            Order summary
                        </Title>

                        <Stack gap="xs">
                            <Group justify="space-between">
                                <Text size="sm" c="dimmed">Subtotal</Text>
                                <Text size="sm">NPR {(cart?.subtotal ?? 0).toLocaleString("en-IN")}</Text>
                            </Group>
                            <Group justify="space-between">
                                <Text size="sm" c="dimmed">Shipping</Text>
                                <Text size="sm">Free</Text>
                            </Group>
                            <Group justify="space-between">
                                <Text size="sm" c="dimmed">Tailoring</Text>
                                <Text size="sm">Included</Text>
                            </Group>
                        </Stack>

                        <Group justify="space-between" mt="md" mb="lg">
                            <Text fw={700}>Total</Text>
                            <Text fw={700}>NPR {(cart?.subtotal ?? 0).toLocaleString("en-IN")}</Text>
                        </Group>

                        <Button
                            fullWidth
                            className="primaryButton"
                            loading={submitting}
                            disabled={submitting || !cart || cart.items.length === 0}
                            onClick={handlePlaceOrder}
                        >
                            Place order
                        </Button>
                    </Paper>
                </Grid.Col>
            </Grid>
            <Button className="secondaryButton" mt="sm" onClick={() => navigate(-1)}>
                Back
            </Button>
        </Box>
    );
}