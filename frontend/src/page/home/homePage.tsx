
import {
  ScrollArea,
  Stack,
  Group,
  Text,
  Box,
  Anchor,
  Title,
} from "@mantine/core";

import { useMediaQuery } from "@mantine/hooks";
import { useEffect } from "react";

import { FeaturedCategories } from "../../components/categories/featuredCategory";
import HowItWorks from "../../components/site/howItWorks";
import AboutUs from "../about/aboutPage";
import ContactUs from "../contact/contactPage";

import HeroSection from "../../components/site/heroSection";
import BestSeller from "../../components/categories/bestSeller";
import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  const isMd = useMediaQuery("(min-width: 768px)");

  // Handle smooth scrolling from Navbar
  useEffect(() => {
    const section = sessionStorage.getItem("scrollToSection");

    const scrollTo = section ||
      (sessionStorage.getItem("scrollToHowItWorks") === "true"
        ? "howitworks"
        : null);

    if (scrollTo) {
      const timer = setTimeout(() => {
        document.getElementById(scrollTo)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        sessionStorage.removeItem("scrollToSection");
        sessionStorage.removeItem("scrollToHowItWorks");
      }, 300);

      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <ScrollArea w="100%" h="100%">
      <Box w="85%" mx="auto">
        <Stack gap={0} w="100%">

          {/* Hero Section */}
          <HeroSection />

          {/* Featured Categories Section */}
          <Box component="section" pt={isMd ? "50px" : "25px"} w="100%">
            <Stack gap={0} w="100%">
              <Text c="dimmed" size={isMd ? "md" : "10px"}>
                Browse By
              </Text>

              <Group justify="flex-start" align="center">
                <Title
                  fw={{ base: 600, md: 700 }}
                  fz={{ base: "20px", md: "30px" }}
                >
                  Featured Categories
                </Title>
              </Group>

              <FeaturedCategories />
            </Stack>
          </Box>

          {/* Featured Products Section */}
          <Box component="section" pt={isMd ? "50px" : "25px"} w="100%">
            <Stack gap={isMd ? 10 : 0} w="100%">
              <Group justify="space-between" align="center">
                <Title
                  fw={{ base: 600, md: 700 }}
                  fz={{ base: "20px", md: "30px" }}
                >
                  Featured Products
                </Title>

                <Anchor component={Link} to="/product" underline="always" size={isMd ? "md" : "10px"}>
                    See All
                </Anchor>
              </Group>

              <BestSeller />
            </Stack>
          </Box>

          {/* How It Works Section */}
          <Box
            component="section"
            pt={isMd ? "50px" : "25px"}
            w="100%"
            id="howitworks"
          >
            <HowItWorks />
          </Box>

          {/* About Us Section */}
          <Box
            component="section"
            pt={isMd ? "50px" : "25px"}
            w="100%"
            id="about"
          >
            <AboutUs />
          </Box>

          {/* Contact Us Section */}
          <Box
            component="section"
            pt={isMd ? "50px" : "25px"}
            w="100%"
            id="contact"
          >
            <ContactUs />
          </Box>

        </Stack>
      </Box>
    </ScrollArea>
  );
}