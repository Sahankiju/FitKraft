
import { Anchor, Avatar, Box, Card, Group, Stack, Text } from "@mantine/core";
import { authClient } from "../../lib/auth-client";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const navigate = useNavigate();

  if (isPending) {
    return <Text ta="center">Loading profile...</Text>;
  }

    useEffect(() => {
        if (!isPending && !session?.user) {
            navigate("/home", { replace: true });
        }
    }, [session, isPending, navigate]);

    if (isPending || !session?.user) {
        return null;
    }

  const user = session.user;

  const memberSince = new Date(user.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      year: "numeric",
    }
  );

  return (
    <Box
      w="100%"
      py="xl"
      px="md"
      style={{
        display: "flex",
        justifyContent: "center",
      }}
    >
        <Anchor
            component="button"
            onClick={async () => {
                await authClient.signOut();
            }}
            c="red"
            underline="never"
        >
            Log Out 
        </Anchor>
        <Anchor onClick={()=>navigate("/measurements")}>
            measurements
        </Anchor>

      <Card
        w="100%"
        maw={330}
        padding="xl"
        radius="xl"
        withBorder
        style={{
          borderColor: "#f1d6c3",
          textAlign: "center",
        }}
      >
        <Stack align="center" gap="xs">
          <Avatar
            src={user.image}
            name={user.name}
            size={84}
            radius="50%"
            color="initials"
            styles={{
              root: {
                backgroundColor: "#ffdfc1",
                color: "#98654d",
              },
            }}
          />

          <Text fw={600} size="lg" mt="xs">
            {user.name}
          </Text>

          <Group gap={5}>
            <Text c="#bd815e" size="sm">
              ★
            </Text>
            <Text c="dimmed" size="sm">
              {user.email}
            </Text>
          </Group>

          <Text c="dimmed" size="sm">
            Member since {memberSince}
          </Text>
        </Stack>
      </Card>
    </Box>
  );
}
