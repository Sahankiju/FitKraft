import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authClient } from "../../lib/auth-client";
import {
  Button,
  Center,
  Container,
  Divider,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
  Anchor
} from "@mantine/core";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

    const loginWithGoogle = async () => {
      try {
          const {  error } = await authClient.signIn.social({
              provider: "google",
              callbackURL: "http://localhost:5173/home",
          });

          if (error) {
              console.error("Google login failed:", error);
          }
      } catch (err) {
          console.error("Google login error:", err);
      }
  };

  const Login = async (e: React.SubmitEvent) => {
    e.preventDefault();

    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      return;
    }

    navigate("/home");
  };

  return (
    <Container size={420} my={80}>
      <Center h="calc(100vh - 160px)">
        <Paper
          withBorder
          shadow="md"
          p={30}
          radius="md"
          w="100%"
        >
          <form onSubmit={Login}>
            <Stack>
              <Title order={2} ta="center">
                Welcome Back
              </Title>
              <Text size="sm" c="dimmed" ta="center">
                Sign in to your FitKraft account.
              </Text>

              <TextInput
                classNames={{
                  input: "inputField",
                }}
                label="Email"
                placeholder="Enter your email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                required
              />

              <PasswordInput
                classNames={{
                  input: "inputField",
                }}
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                required
              />

              <Button type="submit" fullWidth className="primaryButton">
                Login
              </Button>
              <Text ta="center" size="sm" >
                Don't have an account?{" "}
                <Anchor component={Link} to="/register" fw={600}>
                  Sign Up
                </Anchor>
              </Text>

              <Divider label="OR" labelPosition="center" />

              <Button
                className="inputField"
                type="button"
                variant="default"
                fullWidth
                onClick={loginWithGoogle}
              >
                Continue with Google
              </Button>
            </Stack>
          </form>
        </Paper>
      </Center>
    </Container>
  );
}