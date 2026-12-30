import { AppShell, Stack, Group, Text, Breadcrumbs, Burger, Anchor,
  Divider,
  Drawer,
  ScrollArea,
  Avatar } from "@mantine/core";
import { useLocation, Link } from "react-router-dom";
import { useDisclosure } from '@mantine/hooks';
import classes from "./Navbar.module.css"
import { authClient } from "../../lib/auth-client";


export function Navbar() {

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const isAdmin = user?.role === "admin";

  const location = useLocation();

  const pathNames = location.pathname.split("/").filter(crumb => crumb !== '');

  const items = pathNames.map((path, index) => {
    const href = "/" + pathNames.slice(0, index + 1).join("/");

    const title = path
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    return (
      <Anchor href={href} key={href} size="12px">
        {title}
      </Anchor>
    );
  });

  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

  // Navigate to homepage section
  const scrollToSection = (section: string) => {
    if (location.pathname === "/home") {
      document.getElementById(section)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      sessionStorage.setItem("scrollToSection", section);
    }

    closeDrawer();
  };

  return (
    <AppShell.Header bg="var(--bg)" w="100%">
      <Stack gap={0} w="100%">
        <Group h={{ base: "35px", md: "60px" }} justify="space-between" align="center" mx="auto" w="85%" py="0" >
            <Anchor
              component={Link}
              to="/home"
              underline="never"
              c="inherit"
            >
              <Text
                fw={{ base: 600, md: 700 }}
                fz={{ base: "20px", md: "30px" }}
                lh={{ base: 1, md: 1.2 }}
              >
                FitKraft
              </Text>
            </Anchor>

          <Group gap="xl" visibleFrom="sm">
            <Anchor className={classes.hover} component={Link} to="/home" >Home</Anchor>
            <Anchor className={classes.hover} component={Link} to="/product" >Product</Anchor>
            <Anchor
              className={classes.hover}
              component={Link}
              to="/home"
              onClick={(event) => {
                if (window.location.pathname === "/home") {
                  event.preventDefault();

                  document.getElementById("howitworks")?.scrollIntoView({
                    behavior: "smooth",
                  });
                } else {
                  sessionStorage.setItem("scrollToHowItWorks", "true");
                }
              }}
            >
              How it Works
            </Anchor>

            {/* About */}
            <Anchor
              className={classes.hover}
              component={Link}
              to="/home"
              onClick={() => scrollToSection("about")}
            >
              About
            </Anchor>

            {/* Contact */}
            <Anchor
              className={classes.hover}
              component={Link}
              to="/home"
              onClick={() => scrollToSection("contact")}
            >
              Contact
            </Anchor>

            {isAdmin && (
              <Anchor className={classes.hover} component={Link} to="/admin">
                Admin
              </Anchor>
            )}
          </Group>

          <Group visibleFrom="sm">
            {!isPending &&(
              user? (
                <Anchor component={Link} to="/cart">Cart</Anchor>
              ):(
                <Anchor component={Link} to="/register" fw={600}>
                  Sign Up
                </Anchor>
              )
            )}
            {!isPending && (
              user ? (
                <Anchor component={Link} to="/profile" underline="never">
                  <Avatar
                    src={user.image}
                    name={user.name}
                    radius="xl"
                    color="initials"
                  />
                </Anchor>
              ) : (
                <Anchor component={Link} to="/login" fw={600}>
                  Login
                </Anchor>
              )
            )}
          </Group>

          <Burger
            opened={drawerOpened}
            onClick={toggleDrawer}
            hiddenFrom="sm"
            aria-label="Toggle navigation"
          />
        </Group>

        <Divider />

        <Breadcrumbs separator="/" separatorMargin="5px" h={{ base: "15px", md: "20px" }} mx="auto" w="85%">
          {items}
        </Breadcrumbs>
      </Stack>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        size="100%"
        padding="md"
        title="FitKraft"
        hiddenFrom="sm"
        zIndex={1000000}
      >
        <ScrollArea h="calc(100vh - 80px)" mx="-md" px="md">
          <Divider my="sm" />

          <Anchor className={classes.hover} component={Link} to="/home" display="block" onClick={closeDrawer}>
            Home
          </Anchor>

          <Anchor className={classes.hover} component={Link} to="/product" display="block" onClick={closeDrawer}>
            Product
          </Anchor>

          <Anchor
            className={classes.hover}
            component={Link}
            to="/home"
            display="block"
            onClick={(event) => {
              if (window.location.pathname === "/home") {
                event.preventDefault();

                document.getElementById("howitworks")?.scrollIntoView({
                  behavior: "smooth",
                });
              } else {
                sessionStorage.setItem("scrollToHowItWorks", "true");
              }
              closeDrawer();
            }}
          >
            How it Works
          </Anchor>

          {/* About */}
          <Anchor
            className={classes.hover}
            component={Link}
            to="/home"
            display="block"
            onClick={() => scrollToSection("about")}
          >
            About
          </Anchor>

          {/* Contact */}
          <Anchor
            className={classes.hover}
            component={Link}
            to="/home"
            display="block"
            onClick={() => scrollToSection("contact")}
          >
            Contact
          </Anchor>

          {isAdmin && (
            <Anchor className={classes.hover} component={Link} to="/admin" display="block" onClick={closeDrawer}>
              Admin
            </Anchor>
          )}

          <Divider my="sm" />

          <Group justify="center" grow pb="xl" px="md">
            {!isPending &&(
              user? (
                <Anchor component={Link} to="/cart" onClick={closeDrawer}>Cart</Anchor>
              ):(
                <Anchor component={Link} to="/register" fw={600} onClick={closeDrawer}>
                  Sign Up
                </Anchor>
              )
            )}
            {!isPending && (
              user ? (
                <Anchor component={Link} to="/profile" underline="never" onClick={closeDrawer}>
                  <Avatar
                    src={user.image}
                    name={user.name}
                    radius="xl"
                    color="initials"
                  />
                </Anchor>
              ) : (
                <Anchor component={Link} to="/login" fw={600} onClick={closeDrawer}>
                  Login
                </Anchor>
              )
            )}
          </Group>
        </ScrollArea>
      </Drawer>
    </AppShell.Header>
  );
}