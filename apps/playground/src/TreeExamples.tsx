import { type TreeNode, useTree } from '@kingne/ui-engine-react';
import { Button, Tree, TreeItem, TreeRoot } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

function Entry({ name, folder = false }: { name: string; folder?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {folder ? (
          <path d="M3 6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18" />
        ) : (
          <path d="M5 3h9l5 5v13H5zM14 3v5h5M9 12h6m-6 4h4" />
        )}
      </svg>
      {name}
    </span>
  );
}

const documents: TreeNode[] = [
  {
    value: 'design',
    label: <Entry name="设计系统" folder />,
    children: [
      {
        value: 'foundations',
        label: <Entry name="基础规范" folder />,
        children: [
          { value: 'colors', label: <Entry name="颜色" /> },
          { value: 'typography', label: <Entry name="排版" /> },
        ],
      },
      {
        value: 'components',
        label: <Entry name="组件指南" folder />,
        children: [
          { value: 'button', label: <Entry name="按钮" /> },
          { value: 'tree', label: <Entry name="树形控件" /> },
        ],
      },
      { value: 'changelog', label: <Entry name="更新日志" /> },
    ],
  },
  { value: 'legacy', label: <Entry name="历史版本（已归档）" folder />, disabled: true },
];

const permissions = [
  {
    value: 'workspace',
    label: '团队空间',
    children: [
      {
        value: 'docs',
        label: '文档管理',
        children: [
          { value: 'read', label: '查看文档' },
          { value: 'edit', label: '编辑文档' },
          { value: 'delete', label: '删除文档', disabled: true },
        ],
      },
      {
        value: 'members',
        label: '成员管理',
        children: [
          { value: 'invite', label: '邀请成员' },
          { value: 'remove', label: '移除成员' },
        ],
      },
    ],
  },
];

const groups = ['workspace', 'docs', 'members'];

function PermissionTree() {
  const [value, setValue] = useState(['read']);
  const [expanded, setExpanded] = useState(['workspace', 'docs']);
  const tree = useTree({
    items: permissions,
    multiple: true,
    value,
    onValueChange: setValue,
    expanded,
    onExpandedChange: setExpanded,
  });
  const allOpen = expanded.length === groups.length;
  return (
    <section className="panel flex min-w-0 flex-col p-4 sm:p-6" aria-labelledby="permissions-title">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold" id="permissions-title">
          受控多选 · 空间权限
        </h3>
        <Button size="sm" variant="outline" onClick={() => setExpanded(allOpen ? [] : groups)}>
          {allOpen ? '全部收起' : '全部展开'}
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">勾选父节点可批量授权，横线表示部分授权。</p>
      <TreeRoot tree={tree} aria-label="空间权限" className="my-4">
        {tree.visibleItems.map((item) => (
          <TreeItem key={item.value} tree={tree} value={item.value}>
            {item.label}
            {item.disabled && <span className="ms-auto text-xs">仅管理员</span>}
          </TreeItem>
        ))}
      </TreeRoot>
      <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-sm">
        <span aria-live="polite">已授予 {value.length} 项权限</span>
        <Button variant="ghost" size="sm" disabled={!value.length} onClick={() => setValue([])}>
          清空选择
        </Button>
      </div>
    </section>
  );
}

export function TreeExamples() {
  return (
    <section aria-labelledby="tree-title" className="mt-9">
      <h2 id="tree-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Tree
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <section
          className="panel flex min-w-0 flex-col p-4 sm:p-6"
          aria-labelledby="directory-title"
        >
          <h3 className="flex min-h-8 items-center font-semibold" id="directory-title">
            非受控单选 · 文档目录
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            点击箭头展开或收起目录，点击名称选中节点。
          </p>
          <Tree
            aria-label="文档目录"
            items={documents}
            defaultValue="colors"
            defaultExpanded={['design', 'foundations']}
            className="my-4"
          />
          <p className="mt-auto border-t border-border pt-3 text-sm leading-8 text-muted-foreground">
            ↑ ↓ 移动焦点，← → 收起或展开，回车选中。
          </p>
        </section>
        <PermissionTree />
      </div>
    </section>
  );
}
