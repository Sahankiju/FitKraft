import { Card, Image, Text, SimpleGrid, UnstyledButton } from "@mantine/core";
import { useLoaderData, useNavigate } from "react-router-dom";
import classes from "./categories.module.css";
import type { homePageLoader } from "../../page/home/homePage.Loader";

const MAX_CATEGORIES = 6;

export function FeaturedCategories() {
  const navigate = useNavigate();
  const { categories } = useLoaderData<typeof homePageLoader>();

  const selectedCategory = (name: string) => {
    navigate(`/product?category=${encodeURIComponent(name)}`);
  };

  if (categories.length === 0) {
    return <Text c="dimmed" mt="md">No categories available.</Text>;
  }

  return (
    <SimpleGrid cols={{ base: 3, md: 6 }} spacing="md" w="100%" mt={{ base: 10, md: 20 }}>
      {categories.slice(0, MAX_CATEGORIES).map((category) => (
        <UnstyledButton
          key={category.id}
          className={classes.category}
          w="100%"
          maw="100%"
          miw={0}
          onClick={() => selectedCategory(category.name)}
        >
          <Card radius="md" bg="var(--bg)" className={classes.categoryCard} w="100%" h="100%">
            <Card.Section className={classes.categoryImg}>
              <Image
                src={category.image_url || undefined}
                alt={category.name}
                w="100%"
                h={180}
                fit="cover"
                fallbackSrc="https://placehold.co/180x180?text=No+Image"
              />
            </Card.Section>
            <Text
              fw={{ base: 250, md: 500 }}
              fz={{ base: "xs", md: "md" }}
              ta="center"
              mt="xs"
              truncate
              className={classes.categoryName}
            >
              {category.name}
            </Text>
          </Card>
        </UnstyledButton>
      ))}
    </SimpleGrid>
  );
}