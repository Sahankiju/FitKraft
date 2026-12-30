import { useSearchParams, useLoaderData } from "react-router-dom";
import { useMemo, useState } from "react";

import {
    Title,
    Text,
    SimpleGrid,
    Center,
    
    Box,
    Button,
    Drawer,
    Group,
    Stack,
} from "@mantine/core";

import ProductCard from "../../components/product/productCard";
import ProductFilter from "../../components/product/productFilter";
import ProductSort, {
    sortProducts,
    type SortOption,
} from "../../components/product/productSort";
import { filterProducts } from "./productFilters";
import type { productPageLoader } from "./productPage.Loader";


export { productPageLoader } from "./productPage.Loader";

export default function ProductPage() {
    const { products, categories } = useLoaderData<typeof productPageLoader>();
    const [searchParams] = useSearchParams();

    // Filter drawer state
    const [filtersOpen, setFiltersOpen] = useState(false);

    // Filter states
    const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
        const name = searchParams.get("category");
        const match = categories.find(
            (category) => category.name.toLowerCase() === name?.toLowerCase()
        );
        return match ? [match.id] : [];
    });

    const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);

    // Sorting state
    const [sortBy, setSortBy] = useState<SortOption | null>(() => {
        const sort = searchParams.get("sort");
        return (sort as SortOption) || "newest";
    });

    // Handle category selection
    const handleCategoryChange = (id: string, checked: boolean) => {
        setSelectedCategories((prev) =>
            checked ? [...prev, id] : prev.filter((categoryId) => categoryId !== id)
        );
    };

    // Handle price selection
    const handlePriceChange = (range: string, checked: boolean) => {
        setSelectedPriceRanges((prev) =>
            checked ? [...prev, range] : prev.filter((priceRange) => priceRange !== range)
        );
    };

    const clearFilters = () => {
        setSelectedCategories([]);
        setSelectedPriceRanges([]);
    };

    const filterCount = selectedCategories.length + selectedPriceRanges.length;

    // Filter and sort products
    const displayedProducts = useMemo(() => {
        const filtered = filterProducts(products, selectedCategories, selectedPriceRanges);
        return sortProducts(filtered, sortBy);
    }, [products, selectedCategories, selectedPriceRanges, sortBy]);

    return (
        <Box w={{ base: "100%", md: "85%" }} px={{ base: "sm", sm: "lg", md: 0 }} py={{ base: "md", md: "xl" }} mx="auto">
            <Title order={1} fz={{ base: 24, sm: 30, md: 34 }}>All designs</Title>

            <Text c="dimmed" mt={4} mb={{ base: "md", md: "xl" }}>
                {displayedProducts.length} products
            </Text>

            <Group justify="space-between" mb="lg" gap="sm">
                <Button variant="default" onClick={() => setFiltersOpen(true)}>
                    Filters{filterCount > 0 ? ` (${filterCount})` : ""}
                </Button>
                <ProductSort value={sortBy ?? "newest"} onChange={setSortBy} />
            </Group>

            <Drawer
                opened={filtersOpen}
                onClose={() => setFiltersOpen(false)}
                title="Filters"
                size="min(340px, 85vw)"
            >
                <Stack gap="lg">
                    <ProductFilter
                        categories={categories}
                        selectedCategories={selectedCategories}
                        onCategoryChange={handleCategoryChange}
                        selectedPriceRanges={selectedPriceRanges}
                        onPriceChange={handlePriceChange}
                    />

                    <Group grow>
                        <Button variant="default" onClick={clearFilters} disabled={filterCount === 0}>
                            Clear
                        </Button>
                        <Button onClick={() => setFiltersOpen(false)}>
                            Show {displayedProducts.length}
                        </Button>
                    </Group>
                </Stack>
            </Drawer>

            {displayedProducts.length === 0 ? (
                <Center py="xl">
                    <Text c="dimmed">No products found.</Text>
                </Center>
            ) : (
                <SimpleGrid
                    cols={{ base: 2, sm: 3, lg: 4 }}
                    spacing={{ base: "xs", sm: "md", lg: "lg" }}
                    verticalSpacing={{ base: "md", lg: "lg" }}
                >
                    {displayedProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </SimpleGrid>
            )}
        </Box>
    );
}