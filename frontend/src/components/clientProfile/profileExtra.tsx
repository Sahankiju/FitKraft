import { Anchor, Box, Button, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { BRAND, ROUTES, WISHLIST, npr } from "../../data/profileData";

const ACTIONS = [
  { title: 'New design', sub: 'Start from a style', to: ROUTES.products },
  { title: 'Add measurements', sub: 'Save a profile', to: ROUTES.measurements },
  { title: 'Track an order', sub: 'See progress', to: ROUTES.orders },
  { title: 'Reorder', sub: 'Repeat a past order', to: ROUTES.orders },
];

export default function ProfileExtras() {
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
      <Paper withBorder radius="lg" p="md">
        <Group justify="space-between" mb="md">
          <Title order={3} size="h4">Wishlist</Title>
          <Anchor component={Link} to={ROUTES.wishlist} c={BRAND} size="sm" fw={600}>View all →</Anchor>
        </Group>
        <Stack gap="sm">
          {WISHLIST.map((item) => (
            <Group key={item.id} wrap="nowrap">
              <Box flex={1}>
                <Text fw={600} size="sm">{item.name}</Text>
                <Text size="xs" c="dimmed">{npr(item.price)}</Text>
              </Box>
              {/* Point this at your productDetail route once ids are real */}
              <Button component={Link} to={ROUTES.products} variant="outline" color={BRAND} size="xs">
                View
              </Button>
            </Group>
          ))}
        </Stack>
      </Paper>

      <Paper withBorder radius="lg" p="md">
        <Title order={3} size="h4" mb="md">Quick actions</Title>
        <SimpleGrid cols={2} spacing="sm">
          {ACTIONS.map((a) => (
            <Paper key={a.title} component={Link} to={a.to} withBorder radius="md" p="sm" c="inherit" td="none">
              <Text fw={600} size="sm">{a.title}</Text>
              <Text size="xs" c="dimmed">{a.sub}</Text>
            </Paper>
          ))}
        </SimpleGrid>
      </Paper>
    </SimpleGrid>
  );
}