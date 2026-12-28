import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Box,
    Title,
    TextInput,
    Textarea,
    NumberInput,
    Select,
    Switch,
    Button,
    Stack,
    Group,
    Text,
    SimpleGrid,
    Paper,
    FileButton,
    ActionIcon,
    Badge,
    Alert,
} from "@mantine/core";
import { useEffect } from "react";

type Category = {
    id: string;
    name: string;
};

type PickedImage = {
    file: File;
    previewUrl: string;
};

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function AdminProductAdd() {
    const navigate = useNavigate();

    // Form fields
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState<number | "">("");
    const [categoryId, setCategoryId] = useState<string | null>(null);
    const [featured, setFeatured] = useState(false);

    // Categories for the dropdown
    const [categories, setCategories] = useState<Category[]>([]);
    const [categoriesError, setCategoriesError] = useState(false);

    // Images + which one is the thumbnail (always index 0 of `images`)
    const [images, setImages] = useState<PickedImage[]>([]);

    // Submission state
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        axios
            .get<Category[]>(`${API_URL}/categories`)
            .then(({ data }) => setCategories(data))
            .catch(() => setCategoriesError(true));
    }, []);

    const handleFilesSelected = (files: File[]) => {
        const next = files.map((file) => ({
            file,
            previewUrl: URL.createObjectURL(file),
        }));
        setImages((prev) => [...prev, ...next]);
    };

    const handleRemoveImage = (index: number) => {
        setImages((prev) => {
            const removed = prev[index];
            if (removed) URL.revokeObjectURL(removed.previewUrl);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSetThumbnail = (index: number) => {
        if (index === 0) return;
        setImages((prev) => {
            const next = [...prev];
            const [chosen] = next.splice(index, 1);
            if (chosen) next.unshift(chosen);
            return next;
        });
    };

    const validate = (): string | null => {
        if (!name.trim()) return "Product name is required.";
        if (name.length > 256) return "Product name must be at most 256 characters.";
        if (description.length > 256) return "Description must be at most 256 characters.";
        if (price === "" || price <= 0) return "Price must be a positive number.";
        if (!categoryId) return "Please select a category.";
        if (images.length === 0) return "Please add at least one image.";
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
        formData.append("name", name.trim());
        if (description.trim()) formData.append("description", description.trim());
        formData.append("price", String(price));
        formData.append("category_id", categoryId!);
        // NOTE: backend's createProductSchema doesn't accept this field yet —
        // it will be silently dropped until the schema/service/repository
        // are updated to handle it.
        formData.append("featured", String(featured));

        images.forEach((img) => {
            formData.append("images", img.file);
        });

        setSubmitting(true);

        try {
            await axios.post(`${API_URL}/products`, formData);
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
                setFormError("Something went wrong while creating the product. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box w="100%" py="lg">
            <Title order={2}>Add Product</Title>

            <form onSubmit={handleSubmit}>
                <Stack gap="md" maw={560}>
                    {formError && (
                        <Alert color="red" variant="light">
                            {formError}
                        </Alert>
                    )}

                    <TextInput
                        label="Product name"
                        placeholder="e.g. Classic Oxford Shirt"
                        value={name}
                        onChange={(e) => setName(e.currentTarget.value)}
                        error={fieldErrors.name}
                        required
                    />

                    <Textarea
                        label="Description"
                        placeholder="Short description of the product"
                        value={description}
                        onChange={(e) => setDescription(e.currentTarget.value)}
                        error={fieldErrors.description}
                        minRows={3}
                        autosize
                    />

                    <NumberInput
                        label="Price (NPR)"
                        placeholder="e.g. 4500"
                        value={price}
                        onChange={(val) => setPrice(typeof val === "number" ? val : "")}
                        error={fieldErrors.price}
                        min={1}
                        allowDecimal={false}
                        required
                    />

                    <Select
                        label="Category"
                        placeholder={categoriesError ? "Failed to load categories" : "Select a category"}
                        data={categories.map((c) => ({ value: c.id, label: c.name }))}
                        value={categoryId}
                        onChange={setCategoryId}
                        error={fieldErrors.category_id || (categoriesError ? "Could not load categories" : undefined)}
                        disabled={categoriesError}
                        required
                    />

                    <Group justify="align-left" wrap="nowrap">
                        <Text size="sm" fw={500}>
                            Featured
                        </Text>
                        <Switch
                            checked={featured}
                            onChange={(e) => setFeatured(e.currentTarget.checked)}
                        />
                    </Group>

                    <Stack gap="xs">
                        <Text size="sm" fw={500}>
                            Product images
                        </Text>

                        {images.length > 0 && (
                            <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
                                {images.map((img, index) => (
                                    <Paper key={img.previewUrl} withBorder radius="md" p="xs" pos="relative">
                                        <Box
                                            style={{
                                                width: "100%",
                                                aspectRatio: "1 / 1",
                                                backgroundImage: `url(${img.previewUrl})`,
                                                backgroundSize: "cover",
                                                backgroundPosition: "center",
                                                borderRadius: 8,
                                            }}
                                        />

                                        {index === 0 && (
                                            <Badge size="sm" color="orange" pos="absolute" top={6} left={6}>
                                                Thumbnail
                                            </Badge>
                                        )}

                                        <Group justify="space-between" mt="xs" gap={4}>
                                            {index !== 0 ? (
                                                <Button
                                                    size="compact-xs"
                                                    variant="light"
                                                    onClick={() => handleSetThumbnail(index)}
                                                >
                                                    Set as thumbnail
                                                </Button>
                                            ) : (
                                                <span />
                                            )}

                                            <ActionIcon
                                                color="red"
                                                variant="subtle"
                                                size="sm"
                                                onClick={() => handleRemoveImage(index)}
                                                aria-label="Remove image"
                                            >
                                                ×
                                            </ActionIcon>
                                        </Group>
                                    </Paper>
                                ))}
                            </SimpleGrid>
                        )}

                        <FileButton onChange={handleFilesSelected} accept="image/png,image/jpeg,image/webp" multiple>
                            {(props) => (
                                <Button {...props} variant="default" className="secondaryButton">
                                    Upload images
                                </Button>
                            )}
                        </FileButton>

                        <Text size="xs" c="dimmed">
                            JPEG, PNG or WebP, up to 5MB each. The first image is used as the product thumbnail.
                        </Text>
                    </Stack>

                    <Group grow mt="md">
                        <Button
                            className="secondaryButton"
                            onClick={() => navigate("/admin/products")}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="primaryButton" loading={submitting}>
                            Create product
                        </Button>
                    </Group>
                </Stack>
            </form>
        </Box>
    );
}