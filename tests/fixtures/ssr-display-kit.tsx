import {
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
import { renderToString } from 'react-dom/server';

export function ServerDisplayKit() {
  return (
    <>
      <Descriptions items={[{ key: 'id', label: '编号', value: 123 }]} />
      <Statistic label="余额" value={1024} precision={2} />
      <Timeline items={[{ key: 'sent', title: '已发送' }]} />
      <Tag onClose={() => {}}>设计</Tag>
      <Image src="/cover.svg" fallback="/icon.svg" alt="封面" preview />
      <Watermark text="内部资料">示例</Watermark>
      <Result status="success" title="完成" />
      <Popconfirm trigger="归档" title="确认归档？" defaultOpen onConfirm={() => {}} />
      <CodeBlock language="html" code="<button>保存</button>" />
    </>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerDisplayKit />));
