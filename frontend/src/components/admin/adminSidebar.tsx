import { Stack, NavLink } from "@mantine/core";
import { Link, useLocation } from "react-router-dom";

const links = [
    { label: "Dashboard", path: "/admin", icon: "📊" },
    { label: "Products", path: "/admin/products", icon: "📦" },
    { label: "Customisation", path: "/admin/customisation", icon: "⚙️" },
];

export default function AdminSidebar() {
    const location = useLocation();

    return (
        <Stack gap="xs">
            {links.map((link) => (
                <NavLink
                    key={link.path}
                    component={Link}
                    to={link.path}
                    label={link.label}
                    leftSection={link.icon}
                    active={
                        link.path === "/admin"
                            ? location.pathname === "/admin"
                            : location.pathname.startsWith(link.path)
                    }
                />
            ))}
        </Stack>
    );
}