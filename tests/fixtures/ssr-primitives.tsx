import assert from 'node:assert/strict';
import { useToast } from '@kingne/ui-engine-react';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Toast,
} from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

export function ServerPrimitives() {
  const toast = useToast();
  return (
    <>
      <Breadcrumb
        items={[
          { href: '/', label: 'Home' },
          { href: '/drafts', label: 'Drafts' },
        ]}
      />
      <Card>
        <CardHeader>
          <Avatar alt="林安" />
          <Badge>Draft</Badge>
        </CardHeader>
        <CardContent>
          <Alert>Unsaved</Alert>
          <Separator />
          <Skeleton data-ui-motion="none" />
          <Spinner aria-label="Busy" />
          <Progress aria-label="Saved" value={3} max={4} />
        </CardContent>
        <CardFooter>
          <Button onClick={() => toast.show('Done', 0)}>Save</Button>
        </CardFooter>
      </Card>
      <Toast toast={toast} />
    </>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerPrimitives />));
}
