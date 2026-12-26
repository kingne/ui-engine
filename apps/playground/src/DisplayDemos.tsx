import {
  Badge,
  Button,
  CodeBlock,
  Descriptions,
  Image,
  Popconfirm,
  Result,
  Statistic,
  Tag,
  Timeline,
  Watermark,
} from '@kingne/ui-engine-react/ui';
import { type ComponentType, useState } from 'react';

export const displayDemos: Record<string, ComponentType> = {
  Descriptions: () => (
    <Descriptions
      className="w-56 max-w-full"
      aria-label="应用信息"
      items={[
        { key: 'name', label: '应用', value: '协作工作台' },
        { key: 'version', label: '版本', value: 'v2.6.0' },
        { key: 'state', label: '状态', value: <Badge tone="success">已发布</Badge> },
      ]}
    />
  ),
  Statistic: () => (
    <Statistic label="本月访问量" value={28460} suffix="次">
      <div className="mt-2 text-xs text-muted-foreground">
        较上月 <span className="font-medium text-emerald-600">↑ 12.4%</span>
      </div>
    </Statistic>
  ),
  Timeline: () => (
    <Timeline
      className="w-52 max-w-full"
      items={[
        { key: 'build', time: '09:00', title: '构建完成', tone: 'success' },
        { key: 'check', time: '09:04', title: '测试通过', tone: 'success' },
        { key: 'deploy', time: '09:08', title: '等待发布' },
      ]}
    />
  ),
  Tag: function TagDemo() {
    const [tags, setTags] = useState(['设计', '前端', '体验']);
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {tags.map((name) => (
          <Tag
            key={name}
            tone={name === '设计' ? 'accent' : 'neutral'}
            onClose={() => setTags(tags.filter((tag) => tag !== name))}
          >
            {name}
          </Tag>
        ))}
        {tags.length < 3 && (
          <Button size="sm" variant="ghost" onClick={() => setTags(['设计', '前端', '体验'])}>
            恢复标签
          </Button>
        )}
      </div>
    );
  },
  Image: () => (
    <Image
      alt="UI Engine 组件装配图"
      src="./assembly.svg"
      fallback="./mark.svg"
      className="bg-indigo-50"
      width={248}
      preview
    />
  ),
  Watermark: () => (
    <Watermark
      text="内部资料"
      tileWidth={104}
      tileHeight={48}
      className="grid h-32 w-60 max-w-full place-items-center rounded-lg border border-border bg-background"
    >
      <span className="text-sm font-semibold">季度计划</span>
    </Watermark>
  ),
  Result: () => <Result status="success" title="提交成功" description="审核结果将通过邮件通知。" />,
  Popconfirm: function ArchiveDemo() {
    const [archived, setArchived] = useState(false);
    return (
      <Popconfirm
        trigger={archived ? '恢复项目' : '归档项目'}
        title={archived ? '确认恢复项目？' : '确认归档项目？'}
        description={archived ? '恢复后项目将重新显示在列表中。' : '归档后可在历史记录中恢复。'}
        confirmLabel={archived ? '恢复' : '归档'}
        onConfirm={() => setArchived(!archived)}
      />
    );
  },
  CodeBlock: () => <CodeBlock language="tsx" code={'<Button>保存</Button>'} />,
};
