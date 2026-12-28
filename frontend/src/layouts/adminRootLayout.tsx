import { AppShell, Box, Burger, Group, Text } from "@mantine/core";
import { Outlet } from "react-router-dom";
import { useDisclosure } from "@mantine/hooks";

import AdminSidebar from "../components/admin/adminSidebar";

export default function AdminLayout() {
    const [opened, { toggle }] = useDisclosure();

    return (
        <AppShell
            header={{ height: 60 }}
            navbar={{
                width: 250,
                breakpoint: "sm",
                collapsed: { mobile: !opened },
            }}
            padding="md"
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        <Burger
                            opened={opened}
                            onClick={toggle}
                            hiddenFrom="sm"
                            size="sm"
                        />
                        <Text fw={700} size="lg">FitKraft Admin</Text>
                    </Group>

                    <Text size="sm">Administrator</Text>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                <AdminSidebar />
            </AppShell.Navbar>

            <AppShell.Main>
                <Box>
                    <Outlet />
                </Box>
            </AppShell.Main>
        </AppShell>
    );
}