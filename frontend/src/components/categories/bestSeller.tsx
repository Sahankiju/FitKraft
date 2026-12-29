import { SimpleGrid, Card, Text, Image, UnstyledButton } from "@mantine/core";
import { useLoaderData, useNavigate } from "react-router-dom";
import type { homePageLoader } from "../../page/home/homePage.Loader";
import classes from "./categories.module.css";

const MAX_PRODUCTS = 6; // 2 rows x 3 columns

export default function BestSeller() {
    const navigate = useNavigate();
    const { bestSellers } = useLoaderData<typeof homePageLoader>();

    if (bestSellers.length === 0) {
        return <Text c="dimmed" mt="md">No featured products yet.</Text>;
    }

    return (
        <SimpleGrid cols={3} spacing="md" w="100%" mt={{ base: 10, md: 20 }}>
            {bestSellers.slice(0, MAX_PRODUCTS).map((product) => (
                <UnstyledButton
                    key={product.id}
                    className={classes.product}
                    w="100%"
                    maw="100%"
                    miw={0}
                    onClick={() => navigate("/product?sort=featured")}
                >
                    <Card radius="md" className={classes.productCard} w="100%" h="100%">
                        <Card.Section className={classes.productImg}>
                            <Image
                                src={product.thumbnail || undefined}
                                alt={product.name}
                                w="100%"
                                h={{ base: 120, md: 260 }}
                                fit="cover"
                                fallbackSrc="https://placehold.co/300x300?text=No+Image"
                            />
                        </Card.Section>
                        <Text className={classes.productName} truncate>
                            {product.name}
                        </Text>
                        <Text className={classes.productPrice}>
                            NPR {product.price.toLocaleString("en-IN")}
                        </Text>
                    </Card>
                </UnstyledButton>
            ))}
        </SimpleGrid>
    );
}