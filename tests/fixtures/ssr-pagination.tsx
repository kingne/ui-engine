import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { Pagination } from '../../registry/ui/pagination';

export function ServerPagination() {
  return (
    <>
      <Pagination aria-label="Archive" pageCount={24} defaultPage={6} />
      <Pagination aria-label="Empty" pageCount={0} page={1} onPageChange={() => {}} />
    </>
  );
}

if (import.meta.main) {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  process.stdout.write(renderToString(<ServerPagination />));
}
