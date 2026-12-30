import { Box, Divider, Flex, Text } from "@mantine/core";

export function Footer() {
  return (
    <Box component="footer" w="100%">
      <Divider color="var(--line)" />

      <Flex
        direction={{ base: "column", sm: "row" }}
        justify={{ base: "center", sm: "space-between" }}
        align="center"
        gap={{ base: 4, sm: "xs" }}
        mih={{ base: 70, sm: 50 }}
        w="85%"
        mx="auto"
        py="xs"
        ta="center"
      >
        <Text fz={{ base: 11, sm: 12, md: 14 }} c="var(--muted)">
          © 2026 FitKraft · Custom tailoring, delivered across Nepal
        </Text>

        <Text fz={{ base: 11, sm: 12, md: 14 }} c="var(--muted)">
          Khalti · eSewa · Cash on delivery
        </Text>
      </Flex>

      <Divider color="var(--line)" />
    </Box>
  );
}