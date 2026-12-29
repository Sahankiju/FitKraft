import { useEffect, useState } from "react";
import axios from "axios";
import { Modal, TextInput, Textarea, Button, Stack, Group, Text, Image, FileButton, Alert } from "@mantine/core";
import type { Category } from "./adminCategoryList";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

type Props = {
    category: Category;
    onClose: () => void;
    onSaved: () => void;
};

export default function EditCategoryModal({ category, onClose, onSaved }: Props) {
    const [name, setName] = useState(category.name);
    const [description, setDescription] = useState(category.description ?? "");
    const [image, setImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    useEffect(() => {
        if (!image) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(image);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null);

        if (!name.trim()) return setFormError("Category name is required.");
        if (image && image.size > 5 * 1024 * 1024) return setFormError("Image must be 5MB or smaller.");

        const formData = new FormData();
        formData.append("name", name.trim());
        formData.append("description", description.trim());
        if (image) formData.append("image", image);

        setSubmitting(true);
        try {
            await axios.patch(`${API_URL}/categories/${encodeURIComponent(category.id)}`, formData);
            onSaved();
        } catch (err) {
            setFormError(
                axios.isAxiosError(err)
                    ? err.response?.data?.message ?? "Failed to update category."
                    : "Failed to update category."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal opened onClose={onClose} title="Edit Category" centered>
            <form onSubmit={handleSubmit}>
                <Stack gap="md">
                    {formError && <Alert color="red" variant="light">{formError}</Alert>}

                    <TextInput label="Category name" value={name} maxLength={256}
                        onChange={(e) => setName(e.currentTarget.value)} required />

                    <Textarea label="Description" value={description} maxLength={256} minRows={2} autosize
                        onChange={(e) => setDescription(e.currentTarget.value)} />

                    <Stack gap="xs">
                        <Text size="sm" fw={500}>Category image</Text>
                        <Image
                            src={previewUrl ?? category.image_url ?? undefined}
                            alt={category.name}
                            w={160}
                            h={160}
                            radius="md"
                            fit="cover"
                            fallbackSrc="https://placehold.co/160x160?text=No+Image"
                        />
                        <FileButton onChange={setImage} accept="image/png,image/jpeg,image/webp">
                            {(props) => <Button {...props} variant="default">Change image</Button>}
                        </FileButton>
                    </Stack>

                    <Group grow mt="md">
                        <Button variant="default" onClick={onClose} disabled={submitting}>Cancel</Button>
                        <Button type="submit" className="primaryButton" loading={submitting}>Save changes</Button>
                    </Group>
                </Stack>
            </form>
        </Modal>
    );
}