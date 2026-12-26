import assert from 'node:assert/strict';
import {
  AlertDialog,
  Collapsible,
  Drawer,
  EmptyState,
  FileInput,
  FormField,
  Rating,
  SegmentedControl,
  Steps,
  TimeInput,
} from '@kingne/ui-engine-react/ui';
import { renderToString } from 'react-dom/server';

const steps = [
  { value: 'draft', label: 'Draft' },
  { value: 'review', label: 'Review' },
];
export function ServerWorkflow() {
  return (
    <>
      <FormField label="Start" required description="Local time">
        {(control) => <TimeInput {...control} name="time" defaultValue="12:45" />}
      </FormField>
      <FileInput name="file" aria-label="Attachment" clearable />
      <Rating legend="Experience" defaultValue={3} />
      <SegmentedControl legend="View" items={steps} defaultValue="draft" />
      <Collapsible trigger="Details" defaultOpen>
        Notes
      </Collapsible>
      <Steps items={steps} current="review" />
      <EmptyState title="No matches" description="Change the filter" />
      <AlertDialog
        title="Archive?"
        description="You can restore it later."
        trigger="Archive"
        onConfirm={() => {}}
      />
      <Drawer title="Options" trigger="Filters" side="left" defaultOpen>
        Choose filters
      </Drawer>
    </>
  );
}
if (import.meta.main) {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof window, 'undefined');
  process.stdout.write(renderToString(<ServerWorkflow />));
}
