import { Portal, useTreeSelect } from '@kingne/ui-engine-react';
import { Button, TreeSelect, TreeSelectContent, TreeSelectTrigger } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

const teams = [
  {
    value: 'product',
    label: '产品中心',
    children: [
      {
        value: 'engineering',
        label: '研发部',
        children: [
          { value: 'frontend', label: '前端组' },
          { value: 'backend', label: '后端组' },
        ],
      },
      {
        value: 'design',
        label: '设计部',
        children: [
          { value: 'visual', label: '视觉设计组' },
          { value: 'interaction', label: '交互设计组' },
        ],
      },
    ],
  },
  { value: 'operations', label: '运营中心' },
];

const provinces = [
  {
    value: 'zhejiang',
    label: '浙江省',
    children: [
      { value: 'hangzhou', label: '杭州' },
      { value: 'ningbo', label: '宁波' },
      { value: 'wenzhou', label: '温州（暂停配送）', disabled: true },
    ],
  },
  {
    value: 'jiangsu',
    label: '江苏省',
    children: [
      { value: 'nanjing', label: '南京' },
      { value: 'suzhou', label: '苏州' },
    ],
  },
];

function DeliveryCities() {
  const [cities, setCities] = useState(['hangzhou', 'suzhou']);
  const picker = useTreeSelect({
    items: provinces,
    multiple: true,
    value: cities,
    onValueChange: setCities,
    defaultExpanded: ['zhejiang', 'jiangsu'],
  });
  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="delivery-cities-title">
      <h3 id="delivery-cities-title" className="font-semibold">
        受控多选 · 配送城市
      </h3>
      <p className="mt-2 mb-5 text-sm text-muted-foreground">
        勾选省份可批量选择城市，暂停配送的城市会被跳过。
      </p>
      <TreeSelectTrigger
        picker={picker}
        label="配送城市"
        placeholder="选择配送城市"
        className="w-full"
      />
      <Portal>
        <TreeSelectContent picker={picker} label="配送城市" searchPlaceholder="搜索省份或城市" />
      </Portal>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
        <span aria-live="polite">已选 {cities.length} 个城市</span>
        <Button size="sm" variant="ghost" disabled={!cities.length} onClick={() => setCities([])}>
          清空选择
        </Button>
      </div>
    </section>
  );
}

export function TreeSelectExamples() {
  return (
    <section aria-labelledby="tree-select-title" className="mt-9">
      <h2 id="tree-select-title" className="mb-5 text-3xl font-semibold tracking-tight">
        TreeSelect
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="team-picker-title">
          <h3 id="team-picker-title" className="font-semibold">
            非受控单选 · 所属团队
          </h3>
          <p className="mt-2 mb-5 text-sm text-muted-foreground">
            搜索「交互」定位到设计部下的团队，也可以直接选择部门。
          </p>
          <TreeSelect
            label="所属团队"
            items={teams}
            defaultExpanded={['product', 'engineering']}
            defaultValue="frontend"
            searchPlaceholder="搜索部门或团队"
            triggerClassName="w-full"
          />
          <p className="mt-4 border-t border-border pt-3 text-sm leading-8 text-muted-foreground">
            方向键浏览，回车选中，Esc 收起。
          </p>
        </section>
        <DeliveryCities />
      </div>
    </section>
  );
}
