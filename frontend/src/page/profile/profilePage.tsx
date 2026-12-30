import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Alert, Box, Button, Center, Container, Flex, Loader, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { authClient } from '../../lib/auth-client';
import ProfileSidebar from "../../components/clientProfile/profileSlider";
import RecentOrders, { type MyOrder } from "../../components/clientProfile/profileOrders";
import type { FulfillmentStage } from "../../types/order";
import { BRAND } from "../../data/profileData";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function Profile() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [stages, setStages] = useState<FulfillmentStage[]>([]);
  const [measurementCount, setMeasurementCount] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const userId = session?.user.id;
  const isAdmin = session?.user.role === "admin";

  useEffect(() => {
    if (!userId || isAdmin) return;

    const loadOrders = () =>
      axios
        .get<MyOrder[]>(`${API_URL}/orders`, { withCredentials: true })
        .then(({ data }) => {
          setOrders(data);
          setError(false);
        })
        .catch(() => setError(true))
        .finally(() => setLoading(false));

    loadOrders();

    axios
      .get<FulfillmentStage[]>(`${API_URL}/fulfillment-stages`)
      .then(({ data }) => setStages(data))
      .catch((err) => console.error("Failed to load stages:", err));

    axios
      .get<unknown[]>(`${API_URL}/measurement-profiles`, { withCredentials: true })
      .then(({ data }) => setMeasurementCount(data.length))
      .catch(() => setMeasurementCount(0));

    const timer = setInterval(loadOrders, 30000);
    return () => clearInterval(timer);
  }, [userId, isAdmin]);

  if (isPending) {
    return <Center mih="60vh"><Loader color={BRAND} /></Center>;
  }

  if (!session) {
    return (
      <Center mih="60vh">
        <Stack align="center">
          <Text>Sign in to see your profile.</Text>
          <Button component={Link} to="/login" color={BRAND}>Sign in</Button>
        </Stack>
      </Center>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const { name, email, createdAt } = session.user;
  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : undefined;

  const completed = orders.filter(
    (o) => o.fulfillment_status === "delivered" && (o.payment_status === "paid" || o.status === "confirmed")
  ).length;
  const active = orders.length - completed;

  const cards = [
    { value: active, label: 'Active orders' },
    { value: completed, label: 'Completed' },
    { value: measurementCount, label: 'Measurements' },
  ];

  return (
    <Container size={1180} py="xl">
      <Flex direction={{ base: 'column', md: 'row' }} gap="lg" align="stretch">
        <Box w={{ base: '100%', md: 250 }} style={{ flexShrink: 0 }}>
          <ProfileSidebar name={name} email={email} memberSince={memberSince} activeOrders={orders.length} />
          <Button variant="subtle" color={BRAND} mt="md" fullWidth onClick={() => navigate(-1)}>
            ← Back
          </Button>
        </Box>

        <Stack flex={1} gap="lg" miw={0}>
          <Box>
            <Title order={1}>Welcome back, {name.split(' ')[0]}</Title>
            <Text c="dimmed">Here is what is happening with your orders.</Text>
          </Box>

          {loading ? (
            <Center py="xl"><Loader color={BRAND} /></Center>
          ) : (
            <>
              {error && <Alert color="red" variant="light">Failed to load your orders.</Alert>}

              <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                {cards.map(({ value, label }) => (
                  <Paper key={label} withBorder radius="lg" p="md">
                    <Text fz={30} fw={600} lh={1}>{value}</Text>
                    <Text size="sm" mt={4}>{label}</Text>
                  </Paper>
                ))}
              </SimpleGrid>

              <RecentOrders
                orders={orders}
                stages={stages}
                expandedId={expandedId}
                onToggle={(id) => setExpandedId((current) => (current === id ? null : id))}
                onDeleted={(id) => setOrders((prev) => prev.filter((o) => o.id !== id))}
              />
            </>
          )}
        </Stack>
      </Flex>
    </Container>
  );
}