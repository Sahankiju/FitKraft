import { Stack, NavLink } from "@mantine/core";
import { Link, useLocation } from "react-router-dom";

const links = [
    { label: "Dashboard", path: "/admin" },
    { label: "Products", path: "/admin/products" },
    { label: "Categories", path: "/admin/categories" },
    { label: "Customisation", path: "/admin/customisation" },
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