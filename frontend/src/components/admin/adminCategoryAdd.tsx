import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Box,
    Title,
    TextInput,
    Textarea,
    Button,
    Stack,
    Alert,
    Group
} from "@mantine/core";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

// Turns "Formal Shirts" into "formal-shirts" — just a starting suggestion,
// admin can still edit it since `id` has no DB default and must be unique.
const slugify = (value: string) =>
    value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

export default function AdminCategoryAdd() {
    const navigate = useNavigate();

    const [id, setId] = useState("");
    const [idTouched, setIdTouched] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleNameChange = (value: string) => {
        setName(value);
        // Keep auto-suggesting the id from the name, but only until the
        // admin has manually edited the id field themselves.
        if (!idTouched) {
            setId(slugify(value));
        }
    };

    const validate = (): string | null => {
        if (!id.trim()) return "Category ID is required.";
        if (id.length > 256) return "Category ID must be at most 256 characters.";
        if (!name.trim()) return "Category name is required.";
        if (name.length > 256) return "Category name must be at most 256 characters.";
        if (description.length > 256) return "Description must be at most 256 characters.";
        return null;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        const validationError = validate();
        if (validationError) {
            setFormError(validationError);
            return;
        }

        setSubmitting(true);

        try {
            await axios.post(`${API_URL}/categories`, {
                id: id.trim(),
                name: name.trim(),
                description: description.trim() || undefined,
            });
            navigate("/admin/products");
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 400) {
                const data = err.response.data;
                const properties = data?.error?.properties ?? {};
                const mapped: Record<string, string> = {};
                for (const key of Object.keys(properties)) {
                    const msg = properties[key]?.errors?.[0];
                    if (msg) mapped[key] = msg;
                }
                setFieldErrors(mapped);
                setFormError(data?.message ?? "Validation failed.");
            } else {
                setFormError("Something went wrong while creating the category. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box w="100%" py="lg">
            <Title order={2} mb="lg">
                Add Category
            </Title>

            <form onSubmit={handleSubmit}>
                <Stack gap="md" maw={480}>
                    {formError && (
                        <Alert color="red" variant="light">
                            {formError}
                        </Alert>
                    )}

                    <TextInput
                        label="Category name"
                        placeholder="e.g. Formal Shirts"
                        value={name}
                        onChange={(e) => handleNameChange(e.currentTarget.value)}
                        error={fieldErrors.name}
                        required
                    />

                    <TextInput
                        label="Category ID"
                        description="Used internally. Auto-filled from the name, but you can edit it."
                        placeholder="e.g. formal-shirts"
                        value={id}
                        onChange={(e) => {
                            setIdTouched(true);
                            setId(e.currentTarget.value);
                        }}
                        error={fieldErrors.id}
                        required
                    />

                    <Textarea
                        label="Description"
                        placeholder="Optional short description"
                        value={description}
                        onChange={(e) => setDescription(e.currentTarget.value)}
                        error={fieldErrors.description}
                        minRows={2}
                        autosize
                    />

                    <Group grow mt="md">
                        <Button
                            className="secondaryButton"
                             onClick={() => navigate("/admin/products")}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="primaryButton" loading={submitting}>
                            Create category
                        </Button>
                    </Group>
                </Stack>
            </form>
        </Box>
    );
}