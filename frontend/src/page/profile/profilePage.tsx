import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

  useEffect(() => {
    if (!userId) return;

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
  }, [userId]);

  if (isPending) {
    return <Center mih="60vh"><Loader color={BRAND} /></Center>;
  }

  if (!session) {
    return (
      <Center mih="60vh" px="md">
        <Stack align="center" w="100%" maw={320}>
          <Text ta="center">Sign in to see your profile.</Text>
          <Button component={Link} to="/login" color={BRAND} fullWidth>Sign in</Button>
        </Stack>
      </Center>
    );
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
    <Container size={1180} px={{ base: 'sm', sm: 'md' }} py={{ base: 'md', md: 'xl' }}>
      <Flex
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: 'md', md: 'lg' }}
        align={{ base: 'stretch', md: 'flex-start' }}
      >
        {/* Mobile/tablet: name and Back share one row. Desktop: sticky sidebar column */}
        <Flex
          direction={{ base: 'row', md: 'column' }}
          align={{ base: 'center', md: 'stretch' }}
          justify="space-between"
          gap={{ base: 'xs', md: 'md' }}
          w={{ base: '100%', md: 250 }}
          pos={{ base: 'static', md: 'sticky' }}
          top={{ md: 16 }}
          style={{ flexShrink: 0 }}
        >
          <Box miw={0}>
            <ProfileSidebar name={name} email={email} memberSince={memberSince} activeOrders={active} />
          </Box>
          <Button variant="subtle" color={BRAND} style={{ flexShrink: 0 }} onClick={() => navigate(-1)}>
            ← Back
          </Button>
        </Flex>

        <Flex direction="column" flex={{ md: 1 }} gap={{ base: 'md', md: 'lg' }} miw={0}>
          <Box>
            <Title order={1} fz={{ base: 24, sm: 30, md: 34 }} lh={1.2} style={{ overflowWrap: 'anywhere' }}>
              Welcome back, {name.split(' ')[0]}
            </Title>
            <Text c="dimmed" fz={{ base: 'sm', sm: 'md' }}>Here is what is happening with your orders.</Text>
          </Box>

          {loading ? (
            <Center py="xl"><Loader color={BRAND} /></Center>
          ) : (
            <>
              {error && <Alert color="red" variant="light">Failed to load your orders.</Alert>}

              <SimpleGrid cols={3} spacing={{ base: 'xs', sm: 'md' }}>
                {cards.map(({ value, label }) => (
                  <Paper key={label} withBorder radius="lg" p={{ base: 'xs', sm: 'md' }} ta={{ base: 'center', sm: 'left' }}>
                    <Text fz={{ base: 22, sm: 30 }} fw={600} lh={1}>{value}</Text>
                    <Text fz={{ base: 11, sm: 'sm' }} mt={4} style={{ overflowWrap: 'anywhere' }}>{label}</Text>
                  </Paper>
                ))}
              </SimpleGrid>

              <Box miw={0}>
                <RecentOrders
                  orders={orders}
                  stages={stages}
                  expandedId={expandedId}
                  onToggle={(id) => setExpandedId((current) => (current === id ? null : id))}
                  onDeleted={(id) => setOrders((prev) => prev.filter((o) => o.id !== id))}
                />
              </Box>
            </>
          )}
        </Flex>
      </Flex>
    </Container>
  );
}