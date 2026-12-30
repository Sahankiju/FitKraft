import { Avatar, Badge, NavLink, Paper, Stack, Text } from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import { authClient } from '../../lib/auth-client';
import { BRAND } from "../../data/profileData";

type Props = { name: string; email: string; memberSince?: string; activeOrders: number };

export default function ProfileSidebar({ name, email, memberSince, activeOrders }: Props) {
  const navigate = useNavigate();

  const links = [
    { label: 'Dashboard', to: '/profile', active: true },
    { label: 'My orders', to: '/orders', count: activeOrders },
    { label: 'Measurements', to: '/measurements' },
  ];

  const handleLogout = async () => {
    await authClient.signOut();
    navigate('/login', { replace: true });
  };

  return (
    <Stack gap="md">
      <Paper withBorder radius="lg" p="lg" ta="center">
        <Avatar size={68} radius="xl" mx="auto" mb="xs" color={BRAND} name={name} />
        <Text fw={600}>{name}</Text>
        <Text size="sm" c="dimmed">{email}</Text>
        {memberSince && <Text size="sm" c="dimmed">Member since {memberSince}</Text>}
      </Paper>

      <Paper withBorder radius="lg" style={{ overflow: 'hidden' }}>
        {links.map(({ label, to, active, count }) => (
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
        <NavLink component="button" label="Log out" c="red" py="sm" onClick={handleLogout} />
      </Paper>
    </Stack>
  );
}