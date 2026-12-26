import type { ReactNode } from 'react';
import type { CheckboxState } from '../checkbox';

export interface TreeNode {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  children?: readonly TreeNode[];
}

interface TreeRow {
  item: TreeNode;
  parent: string | null;
  level: number;
  position: number;
  setSize: number;
  disabled: boolean;
  expanded: boolean | undefined;
  checked: CheckboxState;
  start: number;
  end: number;
}

// Visit collapsed descendants too. Expansion affects navigation, never selection.
export function getTreeState(
  items: readonly TreeNode[],
  isExpanded: (key: string) => boolean,
  selected: ReadonlySet<string>,
) {
  const nodes = new Map<string, TreeRow>();
  const visible: TreeRow[] = [];
  const branches: string[] = [];
  const leaves: string[] = [];
  const selectable: string[] = [];
  const checked: string[] = [];
  let checkedCount = 0;

  function visit(
    siblings: readonly TreeNode[],
    parent: TreeRow | null,
    shown: boolean,
    selectAll: boolean,
  ) {
    for (const [index, item] of siblings.entries()) {
      const { value, children } = item;
      if (nodes.has(value)) throw new Error(`Duplicate tree value: ${value}`);
      const disabled = !!(parent?.disabled || item.disabled);
      const row: TreeRow = {
        item,
        parent: parent?.item.value ?? null,
        level: (parent?.level ?? 0) + 1,
        position: index + 1,
        setSize: siblings.length,
        disabled,
        expanded: undefined,
        checked: false,
        start: selectable.length,
        end: selectable.length,
      };
      nodes.set(value, row);
      if (shown) visible.push(row);

      if (children?.length) {
        branches.push(value);
        row.expanded = isExpanded(value);
        // Enabled leaves of a subtree form a contiguous range in depth-first order.
        const before = checkedCount;
        const selectChildren = !disabled && (selectAll || selected.has(value));
        visit(children, row, shown && row.expanded, selectChildren);
        row.end = selectable.length;
        const count = checkedCount - before;
        if (count > 0) row.checked = count === row.end - row.start ? true : 'indeterminate';
      } else {
        leaves.push(value);
        row.checked = selected.has(value) || (selectAll && !disabled);
        if (row.checked) checked.push(value);
        if (!disabled) {
          selectable.push(value);
          row.end = selectable.length;
          if (row.checked) checkedCount++;
        }
      }
    }
  }

  visit(items, null, true, false);
  return { nodes, visible, branches, leaves, selectable, checked };
}
