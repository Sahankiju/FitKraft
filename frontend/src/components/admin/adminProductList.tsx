import { useEffect, useMemo, useState, Fragment } from "react";
import axios from "axios";
import { Table, Image, Badge, Button, Group, Center, Text } from "@mantine/core";
import type { Product } from "../../types/product";
import { Modal } from "@mantine/core";
import EditProductModal from "./editProductModal";

type Props = {
    products: Product[];
};

type Category = {
    id: string;
    name: string;
};

type SortColumn = "name" | "price" | "category";
type SortDirection = "asc" | "desc";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

function SortableHeader({
    label,
    column,
    activeColumn,
    direction,
    onSort,
}: {
    label: string;
    column: SortColumn;
    activeColumn: SortColumn | null;
    direction: SortDirection;
    onSort: (column: SortColumn) => void;
}) {
    const isActive = activeColumn === column;

    return (
        <Table.Th style={{ cursor: "pointer", userSelect: "none" }} onClick={() => onSort(column)}>
            <Group gap={4} wrap="nowrap">
                <Text size="sm" fw={600}>
                    {label}
                </Text>
                {isActive && <Text size="xs">{direction === "asc" ? "▲" : "▼"}</Text>}
            </Group>
        </Table.Th>
    );
}

export default function AdminProductList({ products }: Props) {

    const [categories, setCategories] = useState<Category[]>([]);
    const [sortColumn, setSortColumn] = useState<SortColumn | null>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
    const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [editTarget, setEditTarget] = useState<Product | null>(null);

    useEffect(() => {
        axios
            .get<Category[]>(`${API_URL}/categories`)
            .then(({ data }) => setCategories(data))
            .catch(() => setCategories([]));
    }, []);

    const categoryNameById = useMemo(() => {
        const map = new Map<string, string>();
        categories.forEach((c) => map.set(c.id, c.name));
        return map;
    }, [categories]);

    const getCategoryName = (product: Product) =>
        categoryNameById.get(product.category_id) ?? null;

    const handleSort = (column: SortColumn) => {
        if (sortColumn === column) {
            setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortColumn(column);
            setSortDirection("asc");
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await axios.delete(`${API_URL}/products/${deleteTarget.id}`);
            setDeleteTarget(null);
            window.location.reload(); // simplest refresh; replace with a refetch callback if the parent owns the fetch
        } catch {
            // minimal handling — surface a toast/alert here if you have one
            alert("Failed to delete product.");
        } finally {
            setDeleting(false);
        }
    };

    const compare = (a: string | number, b: string | number, direction: SortDirection) => {
        if (a < b) return direction === "asc" ? -1 : 1;
        if (a > b) return direction === "asc" ? 1 : -1;
        return 0;
    };

    // Flat sort by name or price (no clustering).
    const flatSorted = useMemo(() => {
        if (sortColumn !== "name" && sortColumn !== "price") return products;

        return [...products].sort((a, b) => {
            if (sortColumn === "name") return compare(a.name, b.name, sortDirection);
            return compare(a.price, b.price, sortDirection);
        });
    }, [products, sortColumn, sortDirection]);

    // Clustered-by-category view: groups sorted by category name (per sortDirection),
    // products within each group sorted by name ascending.
    const clusters = useMemo(() => {
        if (sortColumn !== "category") return null;

        const groups = new Map<string, Product[]>();
        products.forEach((product) => {
            const name = getCategoryName(product) ?? "—";
            const list = groups.get(name) ?? [];
            list.push(product);
            groups.set(name, list);
        });

        const sortedGroupNames = Array.from(groups.keys()).sort((a, b) =>
            compare(a, b, sortDirection)
        );

        return sortedGroupNames.map((name) => ({
            name,
            products: [...(groups.get(name) ?? [])].sort((a, b) => compare(a.name, b.name, "asc")),
        }));
    }, [products, sortColumn, sortDirection, categoryNameById]);

    if (products.length === 0) {
        return (
            <Center py="xl">
                <Text c="dimmed">No products yet. Add your first one.</Text>
            </Center>
        );
    }

    const renderRow = (product: Product) => (
        <Table.Tr key={product.id}>
            <Table.Td>
                <Image
                    src={product.thumbnail || undefined}
                    alt={product.name}
                    w={48}
                    h={48}
                    radius="sm"
                    fit="cover"
                    fallbackSrc="https://placehold.co/48x48?text=No+Image"
                />
            </Table.Td>
            <Table.Td>{product.name}</Table.Td>
            <Table.Td>NPR {product.price.toLocaleString("en-IN")}</Table.Td>
            <Table.Td>{getCategoryName(product) ?? "—"}</Table.Td>
            <Table.Td>
                {product.featured && (
                    <Badge color="orange" variant="light">
                        Featured
                    </Badge>
                )}
            </Table.Td>
            <Table.Td>
                <Group gap="xs">
                    <Button size="compact-xs" variant="light" onClick={() => setEditTarget(product)}>
                        Edit
                    </Button>
                    <Button size="compact-xs" variant="light" color="red" onClick={() => setDeleteTarget(product)}>
                        Delete
                    </Button>
                </Group>
            </Table.Td>
        </Table.Tr>
    );

    return (
        <>
            <Table verticalSpacing="sm" highlightOnHover>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Image</Table.Th>
                        <SortableHeader
                            label="Name"
                            column="name"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            onSort={handleSort}
                        />
                        <SortableHeader
                            label="Price"
                            column="price"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            onSort={handleSort}
                        />
                        <SortableHeader
                            label="Category"
                            column="category"
                            activeColumn={sortColumn}
                            direction={sortDirection}
                            onSort={handleSort}
                        />
                        <Table.Th>Status</Table.Th>
                        <Table.Th>Actions</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {clusters
                        ? clusters.map((group) => (
                            <Fragment key={group.name}>
                                <Table.Tr style={{ backgroundColor: "var(--bg)" }}>
                                    <Table.Td colSpan={6}>
                                        <Text size="sm" fw={700}>
                                            {group.name}
                                        </Text>
                                    </Table.Td>
                                </Table.Tr>
                                {group.products.map(renderRow)}
                            </Fragment>
                        ))
                        : flatSorted.map(renderRow)}
                </Table.Tbody>
            </Table>

            <Modal
                opened={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                title="Delete product"
                centered
            >
                <Text size="sm">
                    Are you sure you want to delete "{deleteTarget?.name}"? This cannot be undone.
                </Text>

                <Group justify="flex-end" mt="lg">
                    <Button variant="default" onClick={() => setDeleteTarget(null)}>
                        Cancel
                    </Button>
                    <Button color="red" loading={deleting} onClick={handleDelete}>
                        OK, delete
                    </Button>
                </Group>
            </Modal>

            <EditProductModal
                product={editTarget}
                onClose={() => setEditTarget(null)}
                onSaved={() => {
                    setEditTarget(null);
                    window.location.reload();
                }}
            />
        </>
    );
}