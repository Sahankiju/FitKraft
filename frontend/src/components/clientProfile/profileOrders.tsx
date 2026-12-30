import { Anchor, Badge, Box, Divider, Group, Paper, Progress, Text, Title, UnstyledButton } from '@mantine/core';
import { Link } from 'react-router-dom';
import { BRAND, ORDERS, ROUTES, npr } from "../../data/profileData";

export default function RecentOrders() {
  return (
    <Paper withBorder radius="lg">
      <Group justify="space-between" p="md">
        <Title order={3} size="h4">Recent orders</Title>
        <Anchor component={Link} to={ROUTES.orders} c={BRAND} size="sm" fw={600}>View all →</Anchor>
      </Group>

      {ORDERS.map((o) => (
        <Box key={o.id}>
          <Divider />
          <UnstyledButton component={Link} to={ROUTES.orders} w="100%" p="md">
            <Group wrap="nowrap" align="center">

              <Box flex={1} miw={0}>
                <Group gap="xs">
                  <Text fw={600} size="sm">{o.id}</Text>
                  <Badge variant="light" color={o.progress ? 'orange' : 'green'}>{o.status}</Badge>
                </Group>
                <Text size="xs" c="dimmed">{o.items}</Text>
                {o.progress !== undefined && (
                  <Progress value={o.progress} color={BRAND} size="sm" mt={8} maw={180} />
                )}
              </Box>

              <Box ta="right">
                <Text fw={600} size="sm">{npr(o.total)}</Text>
                <Text size="xs" c="dimmed">{o.date}</Text>
              </Box>
            </Group>
          </UnstyledButton>
        </Box>
      ))}
    </Paper>
  );
}