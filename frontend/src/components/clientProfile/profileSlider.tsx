import { Avatar, Badge, NavLink, Paper, Stack, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import { BRAND, ROUTES, STATS } from "../../data/profileData";

type Props = { name: string; email: string; memberSince?: string };

const LINKS = [
  { label: 'Dashboard', to: ROUTES.profile, active: true },
  { label: 'My orders',  to: ROUTES.orders, count: STATS.activeOrders },
  { label: 'Measurements',  to: ROUTES.measurements },
  { label: 'Wishlist',  to: ROUTES.wishlist, count: STATS.wishlist },
  { label: 'Addresses',  to: ROUTES.checkout },
  { label: 'Settings', to: ROUTES.profile },
];

export default function ProfileSidebar({ name, email, memberSince }: Props) {
  return (
    <Stack gap="md">
      <Paper withBorder radius="lg" p="lg" ta="center">
        <Avatar size={68} radius="xl" mx="auto" mb="xs" color={BRAND} name={name} />
        <Text fw={600}>{name}</Text>
        <Text size="sm" c="dimmed">{email}</Text>
        {memberSince && <Text size="sm" c="dimmed">Member since {memberSince}</Text>}
      </Paper>

      <Paper withBorder radius="lg" style={{ overflow: 'hidden' }}>
        {LINKS.map(({ label, to, active, count }) => (
          <NavLink
            key={label}
            component={Link}
            to={to}
            label={label}
            active={active}
            color={BRAND}
            py="sm"
            rightSection={count ? <Badge circle color={BRAND}>{count}</Badge> : null}
          />
        ))}
      </Paper>
    </Stack>
  );
}