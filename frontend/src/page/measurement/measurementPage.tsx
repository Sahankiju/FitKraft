
import {  useState } from "react";

import axios from "axios";
import { Button, Flex, Group, Modal, Text, Stack, Box } from "@mantine/core";

import type {
    MeasurementProfile,
    MeasurementProfileInput,
} from "../../types/measurement";

import MeasureGuide from "../../components/measurement/measureGuide";
import MeasurementForm from "../../components/measurement/measurementForm";

import ProfileList, { type NewProfileInput } from "../../components/measurement/profileList";
import { notifications } from "@mantine/notifications";
import { useLoaderData, useNavigate, Link } from "react-router-dom";
import { CURRENT_PROFILE_KEY } from "../../types/measurement";
import { authClient } from "../../lib/auth-client";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1/measurement-profiles`;

// Needed so the browser sends the login cookie with every request
const request = { withCredentials: true };
const getErrorMessage = (error: unknown) =>
    axios.isAxiosError(error)
? (error.response?.data?.message ?? error.message)
: "Something went wrong";


export default function MeasurementPage() {
    const initialProfiles = useLoaderData() as MeasurementProfile[];
    const [profiles, setProfiles] = useState<MeasurementProfile[]>(initialProfiles);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [draftVersion, setDraftVersion] = useState(0);
    const [newProfileInput, setNewProfileInput] = useState<NewProfileInput | null>(null);

    const navigate = useNavigate();

    const { data: session, isPending } = authClient.useSession();

    if (isPending) {
        return <Text ta="center" mt="xl" px="md">Checking your session...</Text>;
    }

    if (!session?.user) {
        return (
            <Box px="md" py="xl" mx="auto" maw={420}>
                <Stack align="center" gap="sm">
                    <Text fw={600} fz="xl">
                        Sign in required
                    </Text>

                    <Text c="dimmed" ta="center">
                        Please sign in to view and manage your measurement profiles.
                    </Text>

                    <Button component={Link} to="/login" fullWidth>
                        Sign in to your account
                    </Button>
                    <Button variant="subtle" onClick={() => navigate(-1)} fullWidth>
                        ← Back
                    </Button>
                </Stack>
            </Box>
        );
    }

    // The profile shown on the right: the selected one, or the first one
    const selected = creating
    ? null
    : (profiles.find((profile) => profile.id === selectedId) ??
            profiles[0] ??
            null);

    // What the form starts with while a new profile is being created
    const draft =
    creating && newProfileInput
    ? {
        name: newProfileInput.name,
        measurements:
        profiles.find((p) => p.id === newProfileInput.copyFromId)?.measurements ?? {},
    }
    : null;

    const handleUseProfile = () => {
        if (!selected) return;

        // Remember the choice for the product detail page
        sessionStorage.setItem(CURRENT_PROFILE_KEY, selected.id);

        notifications.show({
            title: "Profile selected",
            message: `"${selected.name}" will be used for your order.`,
            color: "green",
        });

        navigate(-1);
    };

    const handleSelect = (id: string) => {
        setSelectedId(id);
        setCreating(false);
        setEditing(false);
        setError("");
    };

    const handleCreateClick = (input: NewProfileInput) => {
        setNewProfileInput(input);
        setDraftVersion((v) => v + 1);
        setCreating(true);
        setEditing(false);
        setError("");
    };

    const handleCancel = () => {
        setCreating(false);
        setEditing(false);
        setNewProfileInput(null);
        setError("");
    };

    const handleSave = async (input: MeasurementProfileInput) => {
        setSaving(true);
        setError("");

        try {
            if (creating) {
                const response = await axios.post<MeasurementProfile>(
                    API_URL,
                    {
                        ...input,
                        relation: newProfileInput?.relation,
                        copyFromId: newProfileInput?.copyFromId,
                    },
                    request
                );

                setProfiles((prev) => [response.data, ...prev]);
                setSelectedId(response.data.id);
                setCreating(false);
                setNewProfileInput(null);
            } else if (selected) {
                const response = await axios.put<MeasurementProfile>(
                    `${API_URL}/${selected.id}`,
                    input,
                    request
                );

                setProfiles((prev) =>
                    prev.map((p) =>
                        p.id === response.data.id ? response.data : p
                    )
                );

                setEditing(false);
            }
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!selected) return;

        const profileId = selected.id;
        const profileName = selected.name;
        setConfirmOpen(false); // close the popup first, so it can't be pressed twice

        try {
            await axios.delete(`${API_URL}/${profileId}`, request);

            setProfiles((prev) => prev.filter((p) => p.id !== profileId));
            setSelectedId(null);
            setEditing(false);

            notifications.show({
                title: "Profile deleted",
                message: `"${profileName}" has been deleted.`,
                color: "green",
            });
        } catch (err) {
            notifications.show({
                title: "Could not delete profile",
                message: getErrorMessage(err),
                color: "red",
            });
        }
    };


    return (
        <Box w={{ base: "100%", md: "85%" }} px={{ base: "sm", sm: "lg", md: 0 }} py={{ base: "sm", md: "lg" }} mx="auto">
            <Stack gap="lg">
                <Box>
                    <Button variant="subtle" px={0} mb="xs" onClick={() => navigate(-1)}>
                        ← Back
                    </Button>
                    <Text
                        fw={{ base: 600, md: 500 }}
                        fz={{ base: 22, sm: 30, md: 40 }}
                        lh={1.2}
                    >
                        Measurement profiles
                    </Text>
                    <Text c="dimmed" fz={{ base: 13, md: 15 }}>
                        Save measurements once and reuse them for every order.
                    </Text>
                </Box>

                {error && <Text c="red">{error}</Text>}

                <Flex
                    direction={{ base: "column", md: "row" }}
                    gap={{ base: "md", md: "xl" }}
                    align={{ base: "stretch", md: "flex-start" }}
                >
                    {/* Profile list (+ guide on desktop) */}
                    <Stack w={{ base: "100%", md: 300 }} miw={0} style={{ flexShrink: 0 }}>
                        <ProfileList
                            profiles={profiles}
                            selectedId={selected?.id ?? null}
                            onSelect={handleSelect}
                            onCreate={handleCreateClick}
                        />

                        <Box visibleFrom="md">
                            <MeasureGuide />
                        </Box>
                    </Stack>

                    {/* Form */}
                    <Box flex={{ md: 1 }} miw={0}>
                        {selected || creating ? (
                            <MeasurementForm
                                key={`${creating ? `new-${draftVersion}` : selected?.id}-${creating || editing}`}
                                profile={selected}
                                draft={draft}
                                editing={creating || editing}
                                saving={saving}
                                onEdit={() => setEditing(true)}
                                onCancel={handleCancel}
                                onSave={handleSave}
                                onDelete={() => setConfirmOpen(true)}
                                onUseProfile={handleUseProfile}
                            />
                        ) : (
                            <Text c="dimmed">
                                You have no measurement profiles yet.
                                Click "+ Create new profile" to add one.
                            </Text>
                        )}
                    </Box>

                    {/* Mobile and tablet: guide goes below the form */}
                    <Box hiddenFrom="md">
                        <MeasureGuide />
                    </Box>
                </Flex>
            </Stack>
            <Modal
                opened={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                title="Delete profile"
                centered
            >
                <Text size="sm">
                    Are you sure you want to delete "{selected?.name}"? This cannot be undone.
                </Text>

                <Group justify="flex-end" mt="lg">
                    <Button variant="default" onClick={() => setConfirmOpen(false)}>
                        Cancel
                    </Button>
                    <Button color="red" onClick={handleDelete}>
                        OK, delete
                    </Button>
                </Group>
            </Modal>
        </Box>
    );
}
