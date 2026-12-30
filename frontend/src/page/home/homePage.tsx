import { Stack, Group, Text, Box, Anchor, Title } from "@mantine/core";
import { useEffect } from "react";
import { Link } from "react-router-dom";

import { FeaturedCategories } from "../../components/categories/featuredCategory";
import BestSeller from "../../components/categories/bestSeller";
import HowItWorks from "../../components/site/howItWorks";
import HeroSection from "../../components/site/heroSection";
import AboutUs from "../about/aboutPage";
import ContactUs from "../contact/contactPage";
import classes from "./homePage.module.css";

export default function HomePage() {
  // Handle smooth scrolling from Navbar
  useEffect(() => {
    const scrollTo =
      sessionStorage.getItem("scrollToSection") ||
      (sessionStorage.getItem("scrollToHowItWorks") === "true" ? "howitworks" : null);

    if (!scrollTo) return;

    const timer = setTimeout(() => {
      document.getElementById(scrollTo)?.scrollIntoView({ behavior: "smooth", block: "start" });
      sessionStorage.removeItem("scrollToSection");
      sessionStorage.removeItem("scrollToHowItWorks");
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Box w="85%" mx="auto">
      <Stack gap={0}>
        <HeroSection />

        <Box component="section" className={classes.section}>
          <Text c="var(--muted)" tt="uppercase" fw={600} fz={{ base: 12, md: 14 }}>
            Browse By
          </Text>
          <Title order={2} fw={700} fz={{ base: 20, md: 30 }}>
            Featured Categories
          </Title>
          <FeaturedCategories />
        </Box>

        <Box component="section" className={classes.section}>
          <Group justify="space-between" align="center" wrap="nowrap" mb={{ base: 4, md: 10 }}>
            <Title order={2} fw={700} fz={{ base: 20, md: 30 }}>
              Featured Products
            </Title>
            <Anchor component={Link} to="/product" underline="always" c="var(--brand)" fz={{ base: 12, md: 16 }}>
              See All
            </Anchor>
          </Group>
          <BestSeller />
        </Box>

        {/* HowItWorks already has id="howitworks" */}
        <Box className={classes.section}>
          <HowItWorks />
        </Box>

        <Box component="section" id="about" className={classes.section}>
          <AboutUs />
        </Box>

        <Box component="section" id="contact" className={classes.section}>
          <ContactUs />
        </Box>
      </Stack>
    </Box>
  );
}