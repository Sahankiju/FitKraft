import { Box, Divider, Group, Text, Stack } from "@mantine/core";

export function Footer() {
  return (
      <Box w="100%" h={50} >
        <Stack h="100%" gap={0}>
          <Divider color="var(--line)" />

          <Group
            flex={1}
            align="center"
            justify="space-between"
            w="85%"
            mx="auto"
            wrap="wrap"
          >
            <Text fz={{ base: 11, sm: 12, md: 14 }} c="var(--muted)">
              © 2026 FitKraft · Custom tailoring, delivered across Nepal
            </Text>

            <Text fz={{ base: 11, sm: 12, md: 14 }} c="var(--muted)">
              Khalti · Cash on delivery
            </Text>
          </Group>

          <Divider color="var(--line)" />
        </Stack>
      </Box>
  );
}