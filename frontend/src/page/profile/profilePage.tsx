import { Box, Button, Center, Container, Flex, Loader, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { authClient } from '../../lib/auth-client';
import ProfileExtras from "../../components/clientProfile/profileExtra";
import ProfileSidebar from "../../components/clientProfile/profileSlider";
import RecentOrders from "../../components/clientProfile/profileOrders";
import { BRAND, ROUTES, STATS } from "../../data/profileData";

const CARDS = [
  { value: STATS.activeOrders, label: 'Active orders', sub: '1 in stitching' },
  { value: STATS.completed, label: 'Completed', sub: 'All time' },
  { value: STATS.measurements, label: 'Measurements', sub: 'Profiles saved' },
  { value: STATS.wishlist, label: 'Wishlist', sub: '2 on sale' },
];

export default function Profile() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <Center mih="60vh"><Loader color={BRAND} /></Center>;
  }

  if (!session) {
    return (
      <Center mih="60vh">
        <Stack align="center">
          <Text>Sign in to see your profile.</Text>
          <Button component={Link} to={ROUTES.login} color={BRAND}>Sign in</Button>
        </Stack>
      </Center>
    );
  }

  const { name, email, createdAt } = session.user;
  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : undefined;

  return (
    <Container size={1180} py="xl">
      <Flex direction={{ base: 'column', md: 'row' }} gap="lg" align="stretch">
        <Box w={{ base: '100%', md: 250 }} style={{ flexShrink: 0 }}>
          <ProfileSidebar name={name} email={email} memberSince={memberSince} />
        </Box>

        <Stack flex={1} gap="lg" miw={0}>
          <Box>
            <Title order={1}>Welcome back, {name.split(' ')[0]}</Title>
            <Text c="dimmed">Here is what is happening with your orders.</Text>
          </Box>

          <SimpleGrid cols={{ base: 2, lg: 4 }} spacing="md">
            {CARDS.map(({ value, label, sub }) => (
              <Paper key={label} withBorder radius="lg" p="md">
                <Text fz={30} fw={600} lh={1}>{value}</Text>
                <Text size="sm" mt={4}>{label}</Text>
                <Text size="xs" c="dimmed">{sub}</Text>
              </Paper>
            ))}
          </SimpleGrid>

          <RecentOrders />
          <ProfileExtras />
        </Stack>
      </Flex>
    </Container>
  );
}