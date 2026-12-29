import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Box, Title, Button, Group, Center, Loader, Alert } from "@mantine/core";
import AdminCategoryList, { type Category } from "../../components/admin/adminCategoryList"

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

export default function AdminCategory() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchCategories = useCallback(async () => {
        try {
            const { data } = await axios.get<Category[]>(`${API_URL}/categories`);
            setCategories(data);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    return (
        <Box w="100%" py="lg">
            <Group justify="space-between" mb="lg">
                <Title order={2}>Categories</Title>
                <Button className="primaryButton" onClick={() => navigate("/admin/categories/add")}>
                    Add Category
                </Button>
            </Group>

            {loading ? (
                <Center py="xl">
                    <Loader />
                </Center>
            ) : error ? (
                <Alert color="red" variant="light">
                    Failed to load categories. Please try again.
                </Alert>
            ) : (
                <AdminCategoryList categories={categories} onChanged={fetchCategories} />
            )}
        </Box>
    );
}