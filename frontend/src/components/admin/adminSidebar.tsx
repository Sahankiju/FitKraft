import { useState } from "react";
import { Stack, NavLink, Modal, Button, Group, Text, Divider } from "@mantine/core";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authClient } from "../../lib/auth-client";

const links = [
    { label: "Dashboard", path: "/admin" },
    { label: "Products", path: "/admin/products" },
    { label: "Categories", path: "/admin/categories" },
    { label: "Customisation", path: "/admin/customisation" },
    { label: "Orders", path: "/admin/orders" },
];

export default function AdminSidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await authClient.signOut();
            navigate("/login");
        } finally {
            setLoggingOut(false);
            setConfirmOpen(false);
        }
    };

    return (
        <Stack gap="xs">
            {links.map((link) => (
                <NavLink
                    key={link.path}
                    component={Link}
                    to={link.path}
                    label={link.label}
                    active={
                        link.path === "/admin"
                            ? location.pathname === "/admin"
                            : location.pathname.startsWith(link.path)
                    }
                />
            ))}
            <NavLink component={Link} to="/home" label="Client Page" />

            <Divider my="xs" />


            <NavLink label="Log out" c="red" onClick={() => setConfirmOpen(true)} />

            <Modal
                opened={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                title="Log out"
                centered
            >
                <Text size="sm">Are you sure you want to log out?</Text>

                <Group justify="flex-end" mt="lg">
                    <Button variant="default" onClick={() => setConfirmOpen(false)}>
                        Cancel
                    </Button>
                    <Button color="red" loading={loggingOut} onClick={handleLogout}>
                        Log out
                    </Button>
                </Group>
            </Modal>
        </Stack>
    );
}