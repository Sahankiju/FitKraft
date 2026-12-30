import { Alert, Box, Stepper, Text } from "@mantine/core";
import type { FulfillmentStage } from "../../types/order";

type Props = {
    stages: FulfillmentStage[];
    current: string;
    confirmed: boolean;
};

export default function OrderTracker({ stages, current, confirmed }: Props) {
    if (stages.length === 0) {
        return <Text c="dimmed" size="sm" px="md" pb="md">Tracking is unavailable right now.</Text>;
    }

    // Stages up to and including the current one turn green
    const active = confirmed ? stages.findIndex((s) => s.key === current) + 1 : 0;

    return (
        <Box px="md" pb="md">
            {!confirmed && (
                <Alert color="yellow" variant="light" mb="md">
                    Waiting for payment. Tracking starts once it's received.
                </Alert>
            )}

            <Box style={{ overflowX: "auto" }}>
                <Box miw={600}>
                    <Stepper active={active} color="green" size="xs" wrap={false}>
                        {stages.map((stage) => (
                            <Stepper.Step key={stage.key} label={stage.label} />
                        ))}
                    </Stepper>
                </Box>
            </Box>
        </Box>
    );
}