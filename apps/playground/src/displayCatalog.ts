import type { Entry } from './catalog';

export const displayEntries: Entry[] = [
  {
    name: 'Descriptions',
    title: '描述列表',
    description: '用定义列表展示成组的属性和值。支持一至三列，小屏上自动收成一列。',
    jsx: `<Descriptions aria-label="应用信息" items={[
    { key: 'name', label: '应用', value: '工作台' },
    { key: 'version', label: '版本', value: 'v2.6.0' },
    { key: 'owner', label: '负责人', value: '林夏' },
  ]} />`,
  },
  {
    name: 'Statistic',
    title: '统计数值',
    description: '为数值设置本地化千分位、小数位数、前缀和单位。字符串按原样显示。',
    jsx: '<Statistic label="本月访问量" value={28460} suffix="次" />',
  },
  {
    name: 'Timeline',
    title: '时间轴',
    description: '按输入顺序展示事件。每项可以包含时间、说明和不同颜色的节点。',
    jsx: `<Timeline items={[
    { key: 'build', time: '09:00', title: '构建完成', tone: 'success' },
    { key: 'check', time: '09:04', title: '测试通过', tone: 'success' },
    { key: 'deploy', time: '09:08', title: '等待发布' },
  ]} />`,
  },
  {
    name: 'Tag',
    title: '标签',
    description: '用颜色标记分类。提供 onClose 时显示移除按钮，由调用方决定是否移除。',
    hooks: 'useField, useFieldState',
    parts: 'Tag, Button',
    setup: 'const visible = useFieldState(true);',
    jsx: `useField(visible)
    ? <Tag tone="accent" onClose={() => visible.set(false)}>设计</Tag>
    : <Button onClick={() => visible.set(true)}>恢复标签</Button>`,
  },
  {
    name: 'Image',
    title: '图片',
    description: '图片加载失败时可切换到备用地址。开启预览后可用回车放大，按 Esc 关闭。',
    setup: `const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360">'
    + '<rect width="720" height="360" fill="#ffe5c8"/>'
    + '<circle cx="460" cy="130" r="70" fill="#f78467"/>'
    + '<path d="M0 165Q150 84 359 207T720 149V360H0Z" fill="#b5a8dc"/>'
    + '<path d="M0 280Q120 322 338 241T720 211V360H0Z" fill="#705daa"/>'
    + '<path d="M0 250Q140 220 390 304T720 268V360H0Z" fill="#3d356b"/>'
    + '</svg>';`,
    jsx: `<Image src={'data:image/svg+xml,' + encodeURIComponent(svg)} alt="落日山景" width={240} preview />`,
  },
  {
    name: 'Watermark',
    title: '水印',
    description: '通过重复排列的 SVG 文字标记内容。可设置旋转角度和间距，保留底层内容的交互。',
    jsx: `<Watermark text="内部资料" tileWidth={108} tileHeight={56}>
    <div style={{ padding: 48 }}>季度计划</div>
  </Watermark>`,
  },
  {
    name: 'Result',
    title: '结果页',
    description: '展示成功、提示、警告或错误状态。可自定义图标，并在说明下方添加后续操作。',
    jsx: '<Result status="success" title="提交成功" description="审核结果将通过邮件通知。" />',
  },
  {
    name: 'Popconfirm',
    title: '气泡确认框',
    description:
      '在操作按钮旁请求二次确认。支持受控开关和自定义挂载容器。确认或取消时可调用 preventDefault() 保持打开。',
    hooks: 'useField, useFieldState',
    setup: 'const saved = useFieldState(false);',
    jsx: `<Popconfirm
    trigger={useField(saved) ? '已归档' : '归档项目'}
    title="确认归档项目？"
    description="归档后可在历史记录中恢复。"
    onConfirm={() => saved.set(true)}
  />`,
  },
  {
    name: 'CodeBlock',
    title: '代码块',
    description: '按原样展示代码和语言名称。复制使用浏览器剪贴板，权限不足时提示手动复制。',
    jsx: `<CodeBlock language="tsx" code={'<Button>保存</Button>'} />`,
  },
];
