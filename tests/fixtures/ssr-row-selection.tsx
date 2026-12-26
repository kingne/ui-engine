import assert from 'node:assert/strict';
import { useRowSelection } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import { CheckboxGroupAll, CheckboxGroupItem } from '../../registry/ui/checkbox-group';
import { Table } from '../../registry/ui/table';

const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

export function ServerRowSelection() {
  const selection = useRowSelection({
    rows,
    getRowKey: (row) => row.id,
    isRowDisabled: (row) => row.id === 'b',
    defaultValue: ['other', 'a'],
  });
  return (
    <>
      <Table
        rows={rows}
        getRowKey={(row) => row.id}
        aria-label="Files"
        columns={[
          {
            id: 'checked',
            header: <CheckboxGroupAll group={selection.page} aria-label="Select page" />,
            cell: (row) => (
              <CheckboxGroupItem group={selection.page} value={row.id} aria-label={row.id} />
            ),
          },
          { id: 'name', header: 'Name', cell: (row) => row.id },
        ]}
      />
      <output>{selection.value.join(',')}</output>
    </>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerRowSelection />));
}
