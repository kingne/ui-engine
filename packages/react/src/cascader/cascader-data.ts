import type { TreeNode } from '../tree';

export type CascaderPath = readonly string[];

export interface CascaderEntry {
  key: string;
  path: CascaderPath;
  parent: string | null;
  item: TreeNode;
  disabled: boolean;
  text: string;
}

// Tree keys are global. Encoding the whole path keeps equal values in different
// columns distinct, including values that contain the display separator.
export function pathKey(path: CascaderPath) {
  return JSON.stringify(path);
}

function itemText({ label, value }: TreeNode) {
  return typeof label === 'string' || typeof label === 'number' ? String(label) : value;
}

export function getCascaderData(items: readonly TreeNode[], getItemText = itemText) {
  const entries = new Map<string, CascaderEntry>();
  const branches = new Set<string>();
  const leaves: CascaderEntry[] = [];

  function visit(nodes: readonly TreeNode[], parent: CascaderEntry | null): TreeNode[] {
    return nodes.map((item) => {
      const path = [...(parent?.path ?? []), item.value];
      const key = pathKey(path);
      if (entries.has(key)) throw new Error(`Duplicate cascader path: ${key}`);
      const label = getItemText(item);
      const entry = {
        key,
        item,
        path,
        parent: parent?.key ?? null,
        text: parent ? `${parent.text} / ${label}` : label,
        disabled: !!(parent?.disabled || item.disabled),
      };
      entries.set(key, entry);
      const node: TreeNode = { value: key, label: item.label, disabled: entry.disabled };
      if (item.children?.length) {
        branches.add(key);
        node.children = visit(item.children, entry);
      } else leaves.push(entry);
      return node;
    });
  }

  const nodes = visit(items, null);
  function getEntry(key: string) {
    const entry = entries.get(key);
    if (!entry) throw new Error(`Unknown cascader path: ${key}`);
    return entry;
  }
  return { nodes, entries, branches, leaves, getEntry };
}
