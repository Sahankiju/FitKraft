import { Button, Container, Group, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { authClient } from '../../lib/auth-client';
import { Illustration } from './Illustration';
import classes from './notFound.module.css';

export default function NotFound() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();

  const handleGoHome = () => {
    const isAdmin = session?.user?.role === "admin";
    navigate(isAdmin ? "/admin" : "/home");
  };

  return (
    <Container className={classes.root}>
      <div className={classes.inner}>
        <Illustration className={classes.image} />
        <div className={classes.content}>
          <Title className={classes.title}>Nothing to see here</Title>
          <Text c="dimmed" size="lg" ta="center" className={classes.description}>
            Page you are trying to open does not exist. You may have mistyped the address, or the
            page has been moved to another URL. If you think this is an error contact support.
          </Text>
          <Group justify="center">
            <Button size="md" onClick={handleGoHome} className="primaryButton">
              Take me back to home page
            </Button>
          </Group>
        </div>
      </div>
    </Container>
  );
}