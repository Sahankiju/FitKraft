import { Box, Button, Stack, Text, Title } from "@mantine/core";
import { useNavigate } from "react-router-dom";
import classes from "./howItWorks.module.css";

const steps = [
  { number: "01", title: "Choose Design", description: "Browse our catalog" },
  { number: "02", title: "Customize", description: "Fabric, color, style" },
  { number: "03", title: "Add Measurements", description: "Saved or new profile" },
  { number: "04", title: "Tailor Crafts It", description: "Expert hands at work" },
  { number: "05", title: "Delivery", description: "At your doorstep" },
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <Box component="section" id="howitworks" className={classes.content}>
      <Stack align="center" gap={4}>
        <Text c="var(--muted)" tt="uppercase" fw={600} fz={{ base: "xs", sm: "sm" }} lts={1}>
          Simple Process
        </Text>
        <Title order={2} className={classes.title}>How It Works</Title>
      </Stack>

      <Box component="ol" className={classes.steps}>
        {steps.map((step) => (
          <Box component="li" key={step.number} className={classes.step}>
            <Box className={classes.number}>{step.number}</Box>
            <div>
              <Text className={classes.stepTitle}>{step.title}</Text>
              <Text className={classes.description} c="var(--muted)">{step.description}</Text>
            </div>
          </Box>
        ))}
      </Box>

      <Button size="md" className="primaryButton" onClick={() => navigate("/product")}>
        Start Your Order
      </Button>
    </Box>
  );
}