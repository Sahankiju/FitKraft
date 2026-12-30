import { Badge, Box, Button, Divider, Flex, Image, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useNavigate } from "react-router-dom";
import image from "../../assets/Image/landingPage.avif";

const stats = [
  { value: "2,400+", label: "Designs" },
  { value: "98%", label: "Satisfaction" },
  { value: "15 days", label: "Avg. delivery" },
];

export default function HeroSection() {
  const isSm = useMediaQuery("(max-width: 575px)"); // phone
  const isMd = useMediaQuery("(min-width: 768px)"); // tablet and laptop
  const navigate = useNavigate();

  return (
    <Box component="section" w="100%" pt={isMd ? 48 : 20}>
      <Flex
        direction={isMd ? "row" : "column-reverse"}
        align={isMd ? "center" : "stretch"}
        justify="space-between"
        gap={isSm ? "md" : "xl"}
      >
        <Stack gap={isSm ? "sm" : "lg"} w={isMd ? "45%" : "100%"} align="flex-start">
          <Badge
            leftSection="*"
            size={isSm ? "md" : "lg"}
            variant="outline"
            bg="var(--surface)"
            c="var(--muted)"
            style={{ borderColor: "var(--line)" }}
          >
            Now available in Nepal
          </Badge>

          <Title order={1} fw={800} fz={{ base: 28, xs: 36, md: 44, lg: 60 }} lh={1.2}>
            Design Your Perfect Outfit.
          </Title>

          <Text c="var(--muted)" fz={{ base: 14, xs: 16, lg: 20 }} lh={1.5}>
            Custom tailoring, redefined for the digital age. Choose your design,
            set your measurements, and receive a garment made precisely for you.
          </Text>

          <Button
            size={isSm ? "sm" : "md"}
            className="primaryButton"
            onClick={() => navigate("/product")}
          >
            Browse Designs
          </Button>

          <Divider w="100%" color="var(--line)" />

          <SimpleGrid cols={3} spacing={isSm ? "xs" : "md"} w="100%">
            {stats.map((s) => (
              <Box key={s.label}>
                <Text fz={{ base: 18, xs: 22, lg: 25 }} fw={800}>{s.value}</Text>
                <Text fz={{ base: 12, lg: 16 }} c="var(--muted)">{s.label}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>

        <Image
          src={image}
          alt="Custom tailored outfit"
          radius="md"
          w={isMd ? "50%" : "100%"}
          h={{ base: 250, xs: 360, sm: 420, lg: 520 }}
        />
      </Flex>
    </Box>
  );
}