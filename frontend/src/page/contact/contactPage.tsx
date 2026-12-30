import { Anchor, Box, Container, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

const details = [
  { label: "Email Address", value: "fitkraft@gmail.com", href: "mailto:fitkraft@gmail.com" },
  { label: "Contact Number", value: "+977-9815672590", href: "tel:+9779815672590" },
  { label: "Location", value: "Nepal" },
  { label: "Working Hours", value: "Sunday – Friday" },
];

export default function Contact() {
  const isSm = useMediaQuery("(max-width: 575px)"); // phone
  const isMd = useMediaQuery("(min-width: 768px)"); // tablet and laptop

  return (
    <Container w="100%" maw="100%" px={0} py={isMd ? "xl" : "md"}>
      <Stack gap={isSm ? "lg" : "xl"}>
        <Stack align="center" ta="center" gap="xs">
          <Text c="var(--muted)" tt="uppercase" fw={600} size={isMd ? "sm" : "xs"}>
            Get In Touch
          </Text>
          <Title order={2} fz={{ base: 24, sm: 32, lg: 40 }} fw={700} lh={1.2}>
            Let's Talk About Your Style.
          </Title>
          <Text c="var(--muted)" maw={600} fz={{ base: "sm", md: "md" }}>
            Have questions about your designs, measurements or orders? We're here to help.
            Feel free to contact us anytime.
          </Text>
        </Stack>

        <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing={isSm ? "sm" : "lg"}>
          {details.map((d) => (
            <Box
              key={d.label}
              p="md"
              ta="center"
              bg="var(--surface)"
              style={{ border: "1px solid var(--line)", borderRadius: 12 }}
            >
              <Text fw={600} size="sm" mb={4}>{d.label}</Text>
              {d.href ? (
                <Anchor href={d.href} size="sm" c="var(--brand)">{d.value}</Anchor>
              ) : (
                <Text size="sm" c="var(--muted)">{d.value}</Text>
              )}
            </Box>
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}