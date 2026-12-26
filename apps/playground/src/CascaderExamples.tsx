import { Portal, useCascader } from '@kingne/ui-engine-react';
import { Button, Cascader, CascaderContent, CascaderTrigger } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

const rooms = [
  {
    value: 'east',
    label: '东区',
    children: [
      {
        value: 'east-2',
        label: '二楼',
        children: [
          { value: 'lake', label: '湖畔厅' },
          { value: 'bamboo', label: '竹影厅' },
          { value: 'pine', label: '松涛厅（装修中）', disabled: true },
        ],
      },
      {
        value: 'east-3',
        label: '三楼',
        children: [
          { value: 'cloud', label: '云海厅' },
          { value: 'peak', label: '山巅厅' },
        ],
      },
    ],
  },
  {
    value: 'west',
    label: '西区',
    children: [
      {
        value: 'west-1',
        label: '一楼',
        children: [
          { value: 'spring', label: '听泉厅' },
          { value: 'forest', label: '林间厅' },
        ],
      },
      {
        value: 'west-2',
        label: '二楼',
        children: [
          { value: 'moon', label: '望月厅' },
          { value: 'star', label: '星河厅' },
        ],
      },
    ],
  },
];

function InspectionScope() {
  const [paths, setPaths] = useState([
    ['east', 'east-2', 'bamboo'],
    ['west', 'west-1', 'forest'],
  ]);
  const picker = useCascader({
    items: rooms,
    multiple: true,
    value: paths,
    onValueChange: setPaths,
  });

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="inspection-scope-title">
      <h3 id="inspection-scope-title" className="font-semibold">
        受控多选 · 设备巡检
      </h3>
      <p className="mt-2 mb-5 text-sm text-muted-foreground">
        点击楼层名称查看房间，勾选楼层可一次选中该层所有开放的会议室。
      </p>
      <CascaderTrigger
        picker={picker}
        label="巡检范围"
        placeholder="选择会议室"
        className="w-full"
      />
      <Portal>
        <CascaderContent
          picker={picker}
          label="巡检范围"
          searchPlaceholder="搜索园区、楼层或会议室"
        />
      </Portal>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
        <span aria-live="polite">待巡检 {paths.length} 间</span>
        <Button size="sm" variant="ghost" disabled={!paths.length} onClick={() => setPaths([])}>
          清空范围
        </Button>
      </div>
    </section>
  );
}

export function CascaderExamples() {
  return (
    <section aria-labelledby="cascader-title" className="mt-9">
      <h2 id="cascader-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Cascader
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="meeting-room-title">
          <h3 id="meeting-room-title" className="font-semibold">
            非受控单选 · 会议地点
          </h3>
          <p className="mt-2 mb-5 text-sm text-muted-foreground">
            按园区、楼层、会议室逐列选择。试试搜索「二楼」，查看两个园区的完整路径。
          </p>
          <Cascader
            label="会议地点"
            items={rooms}
            defaultValue={['east', 'east-2', 'lake']}
            searchPlaceholder="搜索园区、楼层或会议室"
            triggerClassName="w-full"
          />
          <p className="mt-4 border-t border-border pt-3 text-sm leading-8 text-muted-foreground">
            上下键移动，左右键切换层级，回车确认。
          </p>
        </section>
        <InspectionScope />
      </div>
    </section>
  );
}
