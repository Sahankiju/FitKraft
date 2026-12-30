import { AppShell, Box } from "@mantine/core";
import { Outlet } from "react-router-dom";
import { Navbar } from "../components/site/Navbar";
import { Footer } from "../components/site/footer";
import classes from "./rootLayouts.module.css";

export default function RootLayout() {
  return (
    <AppShell
      header={{ height: { base: 66, md: 81 } }}
      padding={0}
      classNames={{
        main: classes.main,
        header: classes.header,
      }}
    >
      <Navbar />

      <AppShell.Main>
        <Box className={classes.content}>
          <Outlet />
        </Box>
        <Box className={classes.footer}>
          <Footer />
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}