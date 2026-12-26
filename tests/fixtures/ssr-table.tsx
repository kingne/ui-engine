import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { Table } from '../../registry/ui/table';

export function ServerTable() {
  return (
    <Table
      aria-label="Inventory"
      rows={[
        { id: 'A', qty: 3 },
        { id: 'B', qty: 7 },
      ]}
      getRowKey={(row) => row.id}
      columns={[
        { id: 'id', header: 'Item', cell: (row) => row.id },
        { id: 'qty', header: 'Count', cell: (row) => row.qty, compare: (a, b) => a.qty - b.qty },
      ]}
      defaultSort={{ column: 'qty', direction: 'descending' }}
    />
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerTable />));
}
