import { AppShell, Stack, Group, Text, Breadcrumbs, Burger, Anchor, Divider, Drawer, Avatar } from "@mantine/core";
import { useLocation, Link } from "react-router-dom";
import { useDisclosure } from "@mantine/hooks";
import type { MouseEvent } from "react";
import { authClient } from "../../lib/auth-client";
import classes from "./Navbar.module.css";

function Logo() {
  return (
    <Text component="span" ff="var(--display)" c="var(--ink)" fw={700} fz={{ base: 20, md: 24 }} lh={1.2}>
      FitKraft
    </Text>
  );
}

export function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const isAdmin = user?.role === "admin";
  const location = useLocation();
  const [opened, { toggle, close }] = useDisclosure(false);

  const pathNames = location.pathname.split("/").filter(Boolean);
  const crumbs = pathNames.map((path, index) => {
    const href = "/" + pathNames.slice(0, index + 1).join("/");
    const title = path.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    return (
      <Anchor component={Link} to={href} key={href} fz={12} c="var(--muted)">
        {title}
      </Anchor>
    );
  });

  const goToHowItWorks = (event: MouseEvent) => {
    if (location.pathname === "/home") {
      event.preventDefault();
      document.getElementById("howitworks")?.scrollIntoView({ behavior: "smooth" });
    } else {
      sessionStorage.setItem("scrollToHowItWorks", "true");
    }
  };

  const scrollToSection = (section: string) => {
    if (location.pathname === "/home") {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      sessionStorage.setItem("scrollToSection", section);
    }
  };

  const links = [
    { label: "Home", to: "/home" },
    { label: "Product", to: "/product" },
    { label: "How it Works", to: "/home", onClick: goToHowItWorks },
    { label: "About", to: "/home", onClick: () => scrollToSection("about") },
    { label: "Contact", to: "/home", onClick: () => scrollToSection("contact") },
    ...(isAdmin ? [{ label: "Admin", to: "/admin" }] : []),
  ];

  const renderLinks = (className: string) =>
    links.map((link) => (
      <Anchor
        key={link.label}
        component={Link}
        to={link.to}
        underline="never"
        className={className}
        onClick={(event: MouseEvent) => {
          link.onClick?.(event);
          close();
        }}
      >
        {link.label}
      </Anchor>
    ));

  const accountLinks = (className: string) => {
    if (isPending) return null;

    return user ? (
      <>
        <Anchor component={Link} to="/cart" underline="never" className={className} onClick={close}>
          Cart
        </Anchor>
        <Anchor component={Link} to="/profile" underline="never" className={className} onClick={close} aria-label="Profile">
          <Avatar src={user.image} name={user.name} size={32} radius="xl" color="initials" />
          <Text component="span" hiddenFrom="md" inherit>Profile</Text>
        </Anchor>
      </>
    ) : (
      <>
        <Anchor component={Link} to="/register" underline="never" fw={600} className={className} onClick={close}>
          Sign Up
        </Anchor>
        <Anchor component={Link} to="/login" underline="never" fw={600} className={className} onClick={close}>
          Login
        </Anchor>
      </>
    );
  };

  return (
    <AppShell.Header bg="var(--bg)" w="100%">
      <Stack gap={0} w="100%">
        <Group h={{ base: 50, md: 60 }} justify="space-between" wrap="nowrap" mx="auto" w="85%">
          <Anchor component={Link} to="/home" underline="never">
            <Logo />
          </Anchor>

          <Group gap="lg" wrap="nowrap" visibleFrom="md">
            {renderLinks(classes.navLink)}
          </Group>

          <Group gap="md" wrap="nowrap" visibleFrom="md">
            {accountLinks(classes.navLink)}
          </Group>

          <Burger opened={opened} onClick={toggle} hiddenFrom="md" color="var(--ink)" aria-label="Toggle navigation" />
        </Group>

        <Divider color="var(--line)" />

        <Breadcrumbs separator="/" separatorMargin={5} h={{ base: 15, md: 20 }} mx="auto" w="85%">
          {crumbs}
        </Breadcrumbs>
      </Stack>

      <Drawer
        opened={opened}
        onClose={close}
        position="left"
        size="60%"
        padding="md"
        title={<Logo />}
        hiddenFrom="md"
        zIndex={1000}
        styles={{ content: { background: "var(--bg)" }, header: { background: "var(--bg)" } }}
      >
        <Stack gap={0}>
          {renderLinks(`${classes.navLink} ${classes.drawerLink}`)}
          <Divider my="sm" color="var(--line)" />
          {accountLinks(`${classes.navLink} ${classes.drawerLink}`)}
        </Stack>
      </Drawer>
    </AppShell.Header>
  );
}