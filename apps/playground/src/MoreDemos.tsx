import { Command, LineChart } from '@kingne/ui-engine-react/ui';
import { type ComponentType, useState } from 'react';
import { displayDemos } from './DisplayDemos';
import { interactionDemos } from './InteractionDemos';
import { layoutDemos } from './LayoutDemos';

export const moreDemos: Record<string, ComponentType> = {
  ...layoutDemos,
  ...displayDemos,
  ...interactionDemos,
  Command: function CommandDemo() {
    const [action, setAction] = useState('');
    return (
      <div className="w-full max-w-sm">
        <Command
          label="项目命令"
          items={[
            { label: '新建项目', value: '新建', keywords: ['create'], hint: 'Create' },
            { label: '导出文件', value: '导出', keywords: ['export'], hint: 'Export' },
            { label: '归档项目', value: '归档', disabled: true },
          ]}
          onSelect={setAction}
        />
        <output className="mt-3 block text-sm text-muted-foreground">
          {action ? `已选择 · ${action}` : '可输入中文或英文筛选'}
        </output>
      </div>
    );
  },
  LineChart: function LineChartDemo() {
    const [area, setArea] = useState(true);
    return (
      <div className="w-full max-w-sm">
        <LineChart
          label="每月访问量"
          fillArea={area}
          data={[120, 193, 168, 216, 184, 260].map((value, i) => ({ label: `${i + 1}月`, value }))}
        />
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={area}
            onChange={(event) => setArea(event.target.checked)}
          />
          填充曲线下方
        </label>
      </div>
    );
  },
};
