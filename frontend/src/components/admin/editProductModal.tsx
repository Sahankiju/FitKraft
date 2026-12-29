import { useEffect, useState } from "react";
import axios from "axios";
import {
    Modal,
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
    Center,
    Loader,
    Box,
} from "@mantine/core";
import type { Product } from "../../types/product";

type Category = { id: string; name: string };

type ExistingImage = {
    id: string;
    image_url: string;
    public_id: string;
};

type NewImage = {
    file: File;
    previewUrl: string;
};

type ImageItem =
    | { kind: "existing"; data: ExistingImage }
    | { kind: "new"; data: NewImage };

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

type Props = {
    product: Product | null;
    onClose: () => void;
    onSaved: () => void;
};

export default function EditProductModal({ product, onClose, onSaved }: Props) {
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState<number | "">("");
    const [categoryId, setCategoryId] = useState<string | null>(null);
    const [featured, setFeatured] = useState(false);

    const [categories, setCategories] = useState<Category[]>([]);
    const [categoriesError, setCategoriesError] = useState(false);

    const [images, setImages] = useState<ImageItem[]>([]);
    const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        axios
            .get<Category[]>(`${API_URL}/categories`)
            .then(({ data }) => setCategories(data))
            .catch(() => setCategoriesError(true));
    }, []);

    useEffect(() => {
        if (!product) return;

        setLoading(true);
        setLoadError(false);
        setFormError(null);
        setFieldErrors({});

        axios
            .get(`${API_URL}/products/${product.id}`)
            .then(({ data }) => {
                setName(data.name ?? "");
                setDescription(data.description ?? "");
                setPrice(data.price ?? "");
                setCategoryId(data.category_id ?? null);
                setFeatured(Boolean(data.featured));

                const existing: ImageItem[] = (data.images ?? []).map((img: ExistingImage) => ({
                    kind: "existing",
                    data: img,
                }));
                setImages(existing);
                setRemovedImageIds([]);
            })
            .catch(() => setLoadError(true))
            .finally(() => setLoading(false));
    }, [product]);

    const handleFilesSelected = (files: File[]) => {
        const next: ImageItem[] = files.map((file) => ({
            kind: "new",
            data: { file, previewUrl: URL.createObjectURL(file) },
        }));
        setImages((prev) => [...prev, ...next]);
    };

    const handleRemoveImage = (index: number) => {
        setImages((prev) => {
            const target = prev[index];
            if (target?.kind === "existing") {
                setRemovedImageIds((ids) => [...ids, target.data.id]);
            }
            if (target?.kind === "new") {
                URL.revokeObjectURL(target.data.previewUrl);
            }
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSetThumbnail = async (index: number) => {
        if (index === 0 || !product) return;
        const target = images[index];
        if (!target) return;

        setImages((prev) => {
            const next = [...prev];
            const [chosen] = next.splice(index, 1);
            if (chosen) next.unshift(chosen);
            return next;
        });

        if (target.kind === "existing") {
            try {
                await axios.patch(`${API_URL}/products/${product.id}/images/${target.data.id}/thumbnail`);
            } catch {
                setFormError("Failed to set thumbnail. Please try again.");
            }
        }
    };

    const getPreviewUrl = (item: ImageItem) =>
        item.kind === "existing" ? item.data.image_url : item.data.previewUrl;

    const validate = (): string | null => {
        if (!name.trim()) return "Product name is required.";
        if (name.length > 256) return "Product name must be at most 256 characters.";
        if (description.length > 256) return "Description must be at most 256 characters.";
        if (price === "" || price <= 0) return "Price must be a positive number.";
        if (!categoryId) return "Please select a category.";
        if (images.length === 0) return "Please keep at least one image.";
        return null;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!product || submitting) return;

        setFormError(null);
        setFieldErrors({});

        const validationError = validate();
        if (validationError) {
            setFormError(validationError);
            return;
        }

        setSubmitting(true);

        try {
            const payload: Record<string, unknown> = {
                name: name.trim(),
                price: Number(price),
                category_id: categoryId,
                featured,
            };
            if (description.trim()) payload.description = description.trim();

            await axios.patch(`${API_URL}/products/${product.id}`, payload);

            const trueFailures: string[] = [];
            for (const imageId of removedImageIds) {
                try {
                    await axios.delete(`${API_URL}/products/${product.id}/images/${imageId}`);
                } catch (deleteErr) {
                    // A 404 here means it's already gone (e.g. removed by an earlier
                    // attempt) — treat that as success, not a real failure.
                    if (axios.isAxiosError(deleteErr) && deleteErr.response?.status === 404) {
                        continue;
                    }
                    trueFailures.push(imageId);
                }
            }

            const newFiles = images.filter(
                (img): img is { kind: "new"; data: NewImage } => img.kind === "new"
            );
            if (newFiles.length > 0) {
                const imageFormData = new FormData();
                newFiles.forEach((img) => imageFormData.append("images", img.data.file));
                await axios.post(`${API_URL}/products/${product.id}/images`, imageFormData);
            }

            if (trueFailures.length > 0) {
                setFormError(
                    `Product updated, but ${trueFailures.length} image(s) could not be removed. Please try again.`
                );
            } else {
                onSaved();
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                if (err.response?.status === 400) {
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
                    setFormError(
                        `Request failed (${err.response?.status ?? "no response"}): ${
                            typeof err.response?.data === "string"
                                ? err.response.data
                                : JSON.stringify(err.response?.data) || err.message
                        }`
                    );
                }
            } else {
                setFormError(`Unexpected error: ${err instanceof Error ? err.message : String(err)}`);
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal opened={product !== null} onClose={onClose} title="Edit Product" size="lg" centered>
            {loading ? (
                <Center py="xl">
                    <Loader />
                </Center>
            ) : loadError ? (
                <Alert color="red" variant="light">
                    Failed to load product.
                </Alert>
            ) : (
                <form onSubmit={handleSubmit}>
                    <Stack gap="md">
                        {formError && (
                            <Alert color="red" variant="light">
                                {formError}
                            </Alert>
                        )}

                        <TextInput
                            label="Product name"
                            value={name}
                            onChange={(e) => setName(e.currentTarget.value)}
                            error={fieldErrors.name}
                            required
                        />

                        <Textarea
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.currentTarget.value)}
                            error={fieldErrors.description}
                            minRows={3}
                            autosize
                        />

                        <NumberInput
                            label="Price (NPR)"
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

                        <Group justify="space-between" wrap="nowrap">
                            <Text size="sm" fw={500}>
                                Featured
                            </Text>
                            <Switch checked={featured} onChange={(e) => setFeatured(e.currentTarget.checked)} />
                        </Group>

                        <Stack gap="xs">
                            <Text size="sm" fw={500}>
                                Product images
                            </Text>

                            {images.length > 0 && (
                                <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
                                    {images.map((img, index) => (
                                        <Paper key={getPreviewUrl(img)} withBorder radius="md" p="xs" pos="relative">
                                            <Box
                                                style={{
                                                    width: "100%",
                                                    aspectRatio: "1 / 1",
                                                    backgroundImage: `url(${getPreviewUrl(img)})`,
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
                                    <Button {...props} variant="default" className="inputField">
                                        Upload images
                                    </Button>
                                )}
                            </FileButton>

                            <Text size="xs" c="dimmed">
                                JPEG, PNG or WebP, up to 5MB each.
                            </Text>
                        </Stack>

                        <Group grow mt="md">
                            <Button variant="default" className="inputField" onClick={onClose} disabled={submitting}>
                                Cancel
                            </Button>
                            <Button type="submit" className="primaryButton" loading={submitting} disabled={submitting}>
                                Save changes
                            </Button>
                        </Group>
                    </Stack>
                </form>
            )}
        </Modal>
    );
}