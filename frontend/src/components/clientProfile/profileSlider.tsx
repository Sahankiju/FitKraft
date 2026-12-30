import { Avatar, Badge, Button, Group, Indicator, NavLink, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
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
    <>
      {/* Mobile and tablet: small initial and name */}
      <Group hiddenFrom="md" gap="xs" wrap="nowrap">
        <Avatar size={34} radius="xl" color={BRAND} variant="filled">
          {name.trim().charAt(0).toUpperCase()}
        </Avatar>
        <Text fw={600} size="sm" truncate miw={0}>{name}</Text>
      </Group>

      {/* Desktop: full sidebar */}
      <Stack gap="md" visibleFrom="md">
        <Paper withBorder radius="lg" p="lg" ta="center">
          <Avatar size={68} radius="xl" mx="auto" mb="xs" color={BRAND} name={name} />
          <Text fw={600}>{name}</Text>
          <Text size="sm" c="dimmed" style={{ overflowWrap: 'anywhere' }}>{email}</Text>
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

      {/* Mobile and tablet: fixed bottom buttons */}
      <Paper
        hiddenFrom="md"
        withBorder
        radius={0}
        pos="fixed"
        left={0}
        right={0}
        bottom={0}
        p={8}
        style={{ zIndex: 100, paddingBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))' }}
      >
        <SimpleGrid cols={4} spacing={6} maw={560} mx="auto">
          {links.map(({ label, to, active, count }) => (
            <Indicator key={label} label={count} size={18} color={BRAND} disabled={!count} offset={4}>
              <Button
                component={Link}
                to={to}
                variant={active ? 'filled' : 'light'}
                color={BRAND}
                radius="md"
                h={42}
                px={2}
                fz={11}
                fullWidth
              >
                {label}
              </Button>
            </Indicator>
          ))}
          <Button variant="light" color="red" radius="md" h={42} px={2} fz={11} fullWidth onClick={handleLogout}>
            Log out
          </Button>
        </SimpleGrid>
      </Paper>

      {/* Keeps the bottom bar from covering page content */}
      <style>{`@media (max-width: 61.99em) { body { padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px)); } }`}</style>
    </>
  );
}