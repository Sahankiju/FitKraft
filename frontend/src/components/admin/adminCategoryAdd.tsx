import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Box, Title, TextInput, Textarea, Button, Stack, Alert, Group,
    Text, Image, FileButton,
} from "@mantine/core";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

const slugify = (value: string) =>
    value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function AdminCategoryAdd() {
    const navigate = useNavigate();

    const [id, setId] = useState("");
    const [idTouched, setIdTouched] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [image, setImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const resetRef = useRef<() => void>(null);

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!image) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(image);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    const handleNameChange = (value: string) => {
        setName(value);
        if (!idTouched) setId(slugify(value));
    };

    const handleRemoveImage = () => {
        setImage(null);
        resetRef.current?.(); // lets you pick the same file again
    };

    const validate = (): string | null => {
        if (!id.trim()) return "Category ID is required.";
        if (id.length > 256) return "Category ID must be at most 256 characters.";
        if (!name.trim()) return "Category name is required.";
        if (name.length > 256) return "Category name must be at most 256 characters.";
        if (description.length > 256) return "Description must be at most 256 characters.";
        if (!image) return "Please add an image.";
        if (image.size > 5 * 1024 * 1024) return "Image must be 5MB or smaller.";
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

        const formData = new FormData();
        formData.append("id", id.trim());
        formData.append("name", name.trim());
        if (description.trim()) formData.append("description", description.trim());
        formData.append("image", image!);

        setSubmitting(true);

        try {
            await axios.post(`${API_URL}/categories`, formData);
            navigate("/admin/categories");
        } catch (err) {
            if (axios.isAxiosError(err) && [400, 409].includes(err.response?.status ?? 0)) {
                const data = err.response?.data;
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
            <Title order={2} mb="lg">Add Category</Title>

            <form onSubmit={handleSubmit}>
                <Stack gap="md" maw={480}>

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

                    <Stack gap="xs">
                        <Text size="sm" fw={500}>Category image</Text>

                        {previewUrl && (
                            <>
                                <Image src={previewUrl} alt="Preview" w={160} h={160} radius="md" fit="cover" />
                                <Button variant="subtle" color="red" size="compact-sm" w="fit-content" onClick={handleRemoveImage}>
                                    Remove image
                                </Button>
                            </>
                        )}

                        <FileButton resetRef={resetRef} onChange={setImage} accept="image/png,image/jpeg,image/webp">
                            {(props) => (
                                <Button {...props} variant="default" className="secondaryButton">
                                    {image ? "Change image" : "Upload image"}
                                </Button>
                            )}
                        </FileButton>

                        <Text size="xs" c="dimmed">JPEG, PNG or WebP, up to 5MB.</Text>
                    </Stack>

                    {formError && <Alert color="red" variant="light">{formError}</Alert>}

                    <Group grow mt="md">
                        <Button className="secondaryButton" onClick={() => navigate("/admin/categories")}>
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