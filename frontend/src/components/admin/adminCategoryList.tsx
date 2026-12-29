import { useState } from "react";
import axios from "axios";
import { Table, Image, Button, Group, Center, Text, Modal, Alert } from "@mantine/core";
import EditCategoryModal from "./editCategoryModal";

export type Category = {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
};

type Props = {
    categories: Category[];
    onChanged: () => void;
};

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function AdminCategoryList({ categories, onChanged }: Props) {
    const [editTarget, setEditTarget] = useState<Category | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const closeDelete = () => {
        setDeleteTarget(null);
        setDeleteError(null);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError(null);
        try {
            await axios.delete(`${API_URL}/categories/${encodeURIComponent(deleteTarget.id)}`);
            closeDelete();
            onChanged();
        } catch (err) {
            setDeleteError(
                axios.isAxiosError(err)
                    ? err.response?.data?.message ?? "Failed to delete category."
                    : "Failed to delete category."
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            {categories.length === 0 ? (
                <Center py="xl">
                    <Text c="dimmed">No categories yet. Add your first one.</Text>
                </Center>
            ) : (
                <Table verticalSpacing="sm" highlightOnHover>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>Image</Table.Th>
                            <Table.Th>Name</Table.Th>
                            <Table.Th>Description</Table.Th>
                            <Table.Th>Actions</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {categories.map((category) => (
                            <Table.Tr key={category.id}>
                                <Table.Td>
                                    <Image
                                        src={category.image_url || undefined}
                                        alt={category.name}
                                        w={48}
                                        h={48}
                                        radius="sm"
                                        fit="cover"
                                        fallbackSrc="https://placehold.co/48x48?text=No+Image"
                                    />
                                </Table.Td>
                                <Table.Td>{category.name}</Table.Td>
                                <Table.Td>{category.description || "—"}</Table.Td>
                                <Table.Td>
                                    <Group gap="xs">
                                        <Button size="compact-xs" variant="light" onClick={() => setEditTarget(category)}>
                                            Edit
                                        </Button>
                                        <Button size="compact-xs" variant="light" color="red" onClick={() => setDeleteTarget(category)}>
                                            Delete
                                        </Button>
                                    </Group>
                                </Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>
            )}

            <Modal opened={deleteTarget !== null} onClose={closeDelete} title="Delete category" centered>
                {deleteError && (
                    <Alert color="red" variant="light" mb="md">
                        {deleteError}
                    </Alert>
                )}
                <Text size="sm">
                    Are you sure you want to delete "{deleteTarget?.name}"? This cannot be undone.
                </Text>
                <Group justify="flex-end" mt="lg">
                    <Button variant="default" onClick={closeDelete}>
                        Cancel
                    </Button>
                    <Button color="red" loading={deleting} onClick={handleDelete}>
                        OK, delete
                    </Button>
                </Group>
            </Modal>

            {editTarget && (
                <EditCategoryModal
                    key={editTarget.id}
                    category={editTarget}
                    onClose={() => setEditTarget(null)}
                    onSaved={() => {
                        setEditTarget(null);
                        onChanged();
                    }}
                />
            )}
        </>
    );
}