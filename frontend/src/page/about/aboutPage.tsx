import { Box, Container, Grid, Image, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

const features = [
  { num: "01", title: "Personalized Designs", desc: "Choose styles that match your personality." },
  { num: "02", title: "Perfect Measurements", desc: "Garments designed around your measurements." },
  { num: "03", title: "Quality Materials", desc: "We focus on comfort, quality and durability." },
  { num: "04", title: "Easy Ordering", desc: "Customize and order your outfit online." },
];

const values = [
  {
    title: "Our Mission",
    desc: "To provide high-quality customized clothing that reflects every customer's personality and style.",
  },
  {
    title: "Our Vision",
    desc: "To become a trusted destination for personalized fashion and modern tailoring in Nepal.",
  },
];

export default function About() {
  const isSm = useMediaQuery("(max-width: 575px)"); // phone
  const isMd = useMediaQuery("(min-width: 768px)"); // tablet and laptop

  const card = {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 12,
  };

  return (
    <Container w="100%" maw="100%" px={0} py={isMd ? "xl" : "md"}>
      <Stack gap={isMd ? 60 : "xl"}>
        <Stack align="center" ta="center" gap="xs">
          <Text c="var(--muted)" tt="uppercase" fw={600} size={isMd ? "sm" : "xs"}>
            Our Story
          </Text>
          <Title order={2} fz={{ base: 24, sm: 32, lg: 40 }} fw={700} lh={1.2}>
            Redefining the Art of Dressing.
          </Title>
          <Text c="var(--muted)" maw={600} fz={{ base: "sm", md: "md" }}>
            At FitKraft, we believe that great style starts with individuality. We bring
            personalized tailoring into the digital age.
          </Text>
        </Stack>

        <Grid gap={isMd ? "xl" : "md"} align="center">
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Image
              src="https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=1000"
              alt="Premium tailored clothing"
              radius="md"
              w="100%"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Stack gap="sm">
              <Text c="var(--muted)" tt="uppercase" fw={600} size="xs">
                Who We Are
              </Text>
              <Title order={3} fz={{ base: 20, md: 28 }} fw={700}>
                Made for You. Designed by You.
              </Title>
              <Text fz={{ base: "sm", md: "md" }}>
                FitKraft is a custom clothing platform designed to make personalized fashion
                accessible to everyone.
              </Text>
              <Text fz={{ base: "sm", md: "md" }}>
                From selecting your preferred design to providing your measurements, we make
                the process simple and convenient.
              </Text>
            </Stack>
          </Grid.Col>
        </Grid>

        <Stack align="center" ta="center" gap="lg">
          <Stack align="center" gap={4}>
            <Text c="var(--muted)" tt="uppercase" fw={600} size="xs">
              What Drives Us
            </Text>
            <Title order={3} fz={{ base: 20, md: 28 }} fw={700}>
              Our Mission & Vision
            </Title>
          </Stack>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={isSm ? "sm" : "xl"} w="100%">
            {values.map((v) => (
              <Box key={v.title} ta="left" p="md" style={card}>
                <Text fw={600} mb={4}>{v.title}</Text>
                <Text size="sm" c="var(--muted)">{v.desc}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>

        <Stack align="center" ta="center" gap="lg">
          <Stack align="center" gap={4}>
            <Text c="var(--muted)" tt="uppercase" fw={600} size="xs">
              The FitKraft Difference
            </Text>
            <Title order={3} fz={{ base: 20, md: 28 }} fw={700}>
              Why Choose Us?
            </Title>
          </Stack>

          <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing={isSm ? "sm" : "lg"} w="100%">
            {features.map((f) => (
              <Box key={f.num} ta="left" p="md" style={card}>
                <Text fw={600} mb={4}>{f.num}. {f.title}</Text>
                <Text size="sm" c="var(--muted)">{f.desc}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>
      </Stack>
    </Container>
  );
}