import { displayEntries } from './displayCatalog';
import { interactionEntries } from './interactionCatalog';
import { layoutEntries } from './layoutCatalog';

export interface Entry {
  name: string;
  title: string;
  description: string;
  jsx: string;
  parts?: string;
  hooks?: string;
  setup?: string;
  react?: string;
}

const choices = `[
    { value: 'design', label: '设计' },
    { value: 'dev', label: '开发' },
  ]`;

const extras = [...layoutEntries, ...displayEntries, ...interactionEntries];

function include(...names: string[]) {
  return names.map((name) => {
    const entry = extras.find((item) => item.name === name);
    if (!entry) throw new Error(`Missing catalog entry: ${name}`);
    return entry;
  });
}

export const groups: { title: string; items: Entry[] }[] = [
  {
    title: '基础组件',
    items: [
      {
        name: 'Button',
        title: '按钮',
        description: '提交表单、执行操作，或在提交期间锁定按钮。默认类型为 button。',
        jsx: '<Button type="submit">保存更改</Button>',
      },
      {
        name: 'Badge',
        title: '徽标',
        description: '通过简短的文字标注分类、数量或状态。',
        jsx: '<Badge tone="success">已发布</Badge>',
      },
      {
        name: 'Avatar',
        title: '头像',
        description: '展示用户头像。图片缺失或加载失败时显示备用内容。',
        jsx: '<Avatar alt="林夏" fallback="林" />',
      },
      {
        name: 'Card',
        title: '卡片',
        description: '自由组合标题、正文和操作栏，展示一组相关内容。',
        parts: 'Card, CardHeader, CardContent, CardFooter, Button',
        jsx: `<Card>
    <CardHeader>项目概览</CardHeader>
    <CardContent>已有 4 位成员加入。</CardContent>
    <CardFooter><Button>邀请成员</Button></CardFooter>
  </Card>`,
      },
      {
        name: 'Separator',
        title: '分隔线',
        description: '用水平或垂直分隔线划分内容。垂直分隔线跟随父级高度。',
        jsx: '<Separator />',
      },
      {
        name: 'Toggle',
        title: '切换按钮',
        description: '切换单个操作的按下状态。支持受控、非受控和纯 Hook 用法。',
        jsx: '<Toggle defaultPressed>收藏</Toggle>',
      },
      ...include('ButtonGroup', 'Kbd', 'Typography', 'ToggleGroup'),
    ],
  },
  {
    title: '表单输入',
    items: [
      {
        name: 'FormField',
        title: '表单字段',
        description: '把标签、说明、必填标记与错误消息显式关联到一个输入框。',
        parts: 'FormField, TextInput',
        jsx: `<FormField label="项目名称" description="至少输入 3 个字符。" required>
    {control => <TextInput {...control} name="project" minLength={3} />}
  </FormField>`,
      },
      {
        name: 'Switch',
        title: '开关',
        description: '开关可通过空格切换，并参与原生表单的提交和重置。',
        jsx: '<Switch aria-label="接收通知" name="notify" defaultChecked />',
      },
      {
        name: 'Checkbox',
        title: '复选框',
        description: '在未选、选中和半选之间切换。',
        jsx: '<Checkbox aria-label="全选" defaultChecked="indeterminate" />',
      },
      {
        name: 'CheckboxGroup',
        title: '复选框组',
        description: '组合多项选择与全选，并从选中项推导半选状态。',
        jsx: `<CheckboxGroup legend="通知渠道" selectAllLabel="全选" items={${choices}} />`,
      },
      {
        name: 'RadioGroup',
        title: '单选组',
        description: '用方向键在可用选项之间移动，每次选择一个值。',
        jsx: `<RadioGroup legend="角色" defaultValue="design" items={${choices}} />`,
      },
      {
        name: 'SegmentedControl',
        title: '分段选择',
        description: '从一组互斥选项中选择一项。方向键跳过禁用项，可直接用于原生表单。',
        jsx: `<SegmentedControl legend="角色" name="role" defaultValue="design" items={${choices}} />`,
      },
      {
        name: 'Rating',
        title: '评分',
        description: '用键盘或鼠标选择整数评分。默认 5 星，支持 1 至 10 个选项，空值使用 null。',
        jsx: '<Rating legend="服务评分" name="score" defaultValue={4} />',
      },
      {
        name: 'Slider',
        title: '滑块',
        description: '拖动滑块或使用键盘调整数值，支持步长和范围限制。',
        jsx: '<Slider aria-label="音量" min={0} max={100} step={5} defaultValue={60} />',
      },
      {
        name: 'TextInput',
        title: '文本框',
        description: '输入一行文字。支持中文输入法、清空操作和原生校验。',
        jsx: '<TextInput aria-label="标题" placeholder="输入标题" clearable />',
      },
      {
        name: 'Textarea',
        title: '多行文本',
        description: '编辑多行文本，支持换行、字数限制和清空。',
        jsx: '<Textarea aria-label="备注" rows={4} maxLength={200} />',
      },
      {
        name: 'NumberInput',
        title: '数字输入',
        description: '输入数值，用 null 表示空值，保留未通过范围校验的编辑内容。',
        jsx: '<NumberInput aria-label="份数" defaultValue={3} min={1} max={99} />',
      },
      {
        name: 'PasswordInput',
        title: '密码输入',
        description: '显示或隐藏密码，同时保留编辑位置和选区。',
        jsx: '<PasswordInput aria-label="密码" autoComplete="new-password" />',
      },
      {
        name: 'OtpInput',
        title: '验证码',
        description: '支持全角数字、粘贴和选区替换，保留前导零。',
        jsx: '<OtpInput aria-label="验证码" length={6} required />',
      },
      {
        name: 'FileInput',
        title: '文件选择',
        description: '通过原生文件框选择、清空和提交附件。支持多选和文件类型提示。',
        jsx: `<FileInput aria-label="选择附件" name="files" multiple clearable
    onFilesChange={files => console.log(files.map(file => file.name))} />`,
      },
      {
        name: 'Select',
        title: '选择器',
        description: '使用键盘或鼠标从列表中选择一项。',
        jsx: `<Select aria-label="角色" placeholder="选择角色" items={${choices}} />`,
      },
      {
        name: 'CascadeSelect',
        title: '级联下拉选择器',
        description:
          '树形选择和多级菜单都支持单选、多选和一键清空。勾选父项可批量选择下级，横线表示部分选中。',
        parts: 'CascadeSelect, SegmentedControl',
        react: 'useState',
        setup: `const [mode, setMode] = useState('tree');
  const regions = [
    { value: 'zj', label: '浙江', children: [
      { value: 'hz', label: '杭州', children: [
        { value: 'xh', label: '西湖区' },
        { value: 'bj', label: '滨江区' },
      ] },
      { value: 'nb', label: '宁波', children: [{ value: 'yz', label: '鄞州区' }] },
    ] },
    { value: 'js', label: '江苏', children: [
      { value: 'nj', label: '南京', children: [{ value: 'xw', label: '玄武区' }] },
      { value: 'sz', label: '苏州', children: [{ value: 'gs', label: '姑苏区' }] },
    ] },
  ];`,
        jsx: `<div className="grid w-72 max-w-full gap-4">
    <SegmentedControl legend="展示方式" value={mode} onValueChange={setMode}
      items={[
        { value: 'tree', label: '树形选择' },
        { value: 'menu', label: '多级菜单' },
      ]} />
    <CascadeSelect aria-label="配送地区" placeholder="选择省 / 市 / 区"
      multiple clearable defaultValue={[['zj', 'hz', 'xh']]}
      mode={mode === 'tree' ? 'tree' : 'menu'}
      triggerClassName="w-full" items={regions} />
  </div>`,
      },
      {
        name: 'Combobox',
        title: '可搜索选择器',
        description: '输入关键词过滤列表，支持中文输入法和键盘导航。',
        jsx: `<Combobox aria-label="角色" items={${choices}} />`,
      },
      {
        name: 'MultiSelect',
        title: '多选选择器',
        description: '在浮层中搜索和勾选多项内容。',
        jsx: `<MultiSelect aria-label="角色" items={${choices}} />`,
      },
      {
        name: 'TreeSelect',
        title: '树形选择器',
        description: '在下拉树中搜索并选择节点。支持单选、多选和父子联动，筛选时保留已有选择。',
        jsx: `<TreeSelect label="配送城市" multiple
    defaultExpanded={['zhejiang']} defaultValue={['hangzhou']}
    searchPlaceholder="搜索城市"
    items={[
      { value: 'zhejiang', label: '浙江省', children: [
        { value: 'hangzhou', label: '杭州' },
        { value: 'ningbo', label: '宁波' },
        { value: 'wenzhou', label: '温州', disabled: true },
      ] },
    ]} />`,
      },
      {
        name: 'Cascader',
        title: '级联选择器',
        description: '逐列浏览层级数据，选中末级选项后返回完整路径。支持路径搜索和跨分支多选。',
        jsx: `<Cascader label="会议地点"
    defaultValue={['east', 'east-2', 'lake']}
    searchPlaceholder="搜索园区、楼层或会议室"
    items={[
      { value: 'east', label: '东区', children: [
        { value: 'east-2', label: '二楼', children: [
          { value: 'lake', label: '湖畔厅' },
          { value: 'bamboo', label: '竹影厅' },
          { value: 'pine', label: '松涛厅', disabled: true },
        ] },
      ] },
    ]} />`,
      },
      {
        name: 'Transfer',
        title: '穿梭框',
        description:
          '在两份列表间批量移动项目。两侧可独立搜索，全选和移动只影响当前筛选结果中的可用项。',
        jsx: `<Transfer aria-label="评审参会名单"
    sourceTitle="候选成员" targetTitle="参会成员"
    defaultValue={['shen']}
    items={[
      { value: 'lin', label: '林悦 · 交互设计' },
      { value: 'xu', label: '许川 · 前端开发' },
      { value: 'shen', label: '沈宁 · 产品经理' },
      { value: 'song', label: '宋雨 · 视觉设计（休假）', disabled: true },
    ]} />`,
      },
      {
        name: 'TagsInput',
        title: '标签输入',
        description: '用回车或逗号确认草稿，支持批量粘贴、去重和删除。',
        jsx: '<TagsInput aria-label="文章标签" defaultValue={["界面", "交互"]} />',
      },
      ...include('InputGroup', 'Label', 'NativeSelect', 'ColorPicker'),
    ],
  },
  {
    title: '日期与时间',
    items: [
      {
        name: 'DateInput',
        title: '日期输入',
        description: '使用浏览器原生日期控件，提交 YYYY-MM-DD 格式的字符串。',
        jsx: '<DateInput aria-label="出发日期" name="start" defaultValue="2028-02-29" />',
      },
      {
        name: 'TimeInput',
        title: '时间输入',
        description: '输入本地时刻，按秒设置步进。支持跨午夜的时间范围、原生校验和表单重置。',
        jsx: `<TimeInput aria-label="开始时间" name="start"
    min="09:00" max="18:00" step={900} defaultValue="09:30" />`,
      },
      {
        name: 'TimePicker',
        title: '时间选择器',
        description: '分列选择小时、分钟和秒，确认后生效。支持自定义步进、跨午夜范围和禁用时段。',
        jsx: `<TimePicker label="发车时间" name="departure"
    defaultValue="23:30" min="22:00" max="02:00"
    step={900} isTimeDisabled={time => time < '00:30'} />`,
      },
      {
        name: 'TimeRangePicker',
        title: '时间范围选择器',
        description:
          '选择起止时间，结束早于开始时自动标记次日。可按秒设置步进，范围内不能包含禁用时间。',
        jsx: `<TimeRangePicker label="值班时段" name="shift"
    defaultValue={['23:30', '00:45']} min="22:00" max="02:00"
    step={900} isTimeDisabled={time => time === '01:15'} />`,
      },
      {
        name: 'Calendar',
        title: '日历',
        description: '方向键移动焦点，PageUp 和 PageDown 翻月。按住 Shift 可翻年，回车确认。',
        jsx: '<Calendar defaultValue="2028-02-29" weekStartsOn={1} />',
      },
      {
        name: 'DatePicker',
        title: '日期选择器',
        description: '在浮层中选择日期。按 Esc 取消并返回触发按钮，表单提交日期字符串。',
        jsx: '<DatePicker label="到访日期" name="visit" defaultValue="2028-02-29" />',
      },
      {
        name: 'DateTimePicker',
        title: '日期时间选择器',
        description: '先选日期，再调整时分秒。支持限定每日时段，也能单独禁用某天的预约时间。',
        jsx: `<DateTimePicker label="预约时间" name="appointment"
    defaultValue="2028-02-28T10:00"
    min="2028-02-21" max="2028-03-03"
    minTime="09:00" maxTime="17:00" step={900}
    isDateDisabled={day => day === '2028-02-27'}
    isTimeDisabled={(time, day) => day === '2028-02-29' && time === '10:15'} />`,
      },
      {
        name: 'DateRangePicker',
        title: '日期范围选择器',
        description:
          '选择起止日期或使用快捷范围。先选结束日也能自动排序，两次选择同一天可指定单日。',
        jsx: `<DateRangePicker label="场地档期" name="booking"
    defaultValue={['2028-02-22', '2028-02-26']}
    min="2028-02-01" max="2028-03-31"
    isDateDisabled={day => day === '2028-02-14'}
    shortcuts={[
      { label: '二月底', value: ['2028-02-27', '2028-02-29'] },
      { label: '三月初', value: ['2028-03-01', '2028-03-03'] },
    ]} />`,
      },
      {
        name: 'DateTimeRangePicker',
        title: '日期时间范围选择器',
        description:
          '分别选择起止日期和时间。跨夜时选次日作为结束日期，整个范围都要避开禁用日期和时间。',
        jsx: `<DateTimeRangePicker label="维护时段" name="maintenance"
    defaultValue={['2028-02-29T23:30', '2028-03-01T00:45']}
    min="2028-02-26" max="2028-03-03" step={900}
    isDateDisabled={day => day === '2028-02-27'}
    isTimeDisabled={(time, day) => day === '2028-03-01' && time === '01:15'} />`,
      },
    ],
  },
  {
    title: '导航与数据',
    items: [
      {
        name: 'Breadcrumb',
        title: '面包屑',
        description: '展示页面层级，末项标识当前位置。',
        jsx: `<Breadcrumb items={[
    { label: '组件库', href: '#overview' },
    { label: '面包屑', href: '#breadcrumb' },
  ]} />`,
      },
      {
        name: 'Tabs',
        title: '标签页',
        description: '在面板间切换，支持纵向布局、手动激活和可选的动画指示器。',
        jsx: `<Tabs aria-label="项目" items={[
    { value: 'info', label: '概览', content: '项目信息' },
    { value: 'team', label: '团队', content: '项目成员' },
  ]} />`,
      },
      {
        name: 'Steps',
        title: '步骤条',
        description: '按顺序展示已完成、当前及后续步骤。应用决定什么时候进入下一步。',
        jsx: `<Steps aria-label="发布进度" current="review" items={[
    { value: 'edit', label: '编辑' },
    { value: 'review', label: '审核' },
    { value: 'live', label: '发布' },
  ]} />`,
      },
      {
        name: 'Collapsible',
        title: '折叠区',
        description: '独立展开或收起一块内容。收起时保留内部状态，支持外部控制和自由组合。',
        jsx: '<Collapsible trigger="高级设置">在此配置共享权限。</Collapsible>',
      },
      {
        name: 'Accordion',
        title: '折叠面板',
        description: '展开或收起相关内容，支持独立部件和多项展开。',
        jsx: `<Accordion items={[
    { value: 'help', label: '如何修改？', content: '打开项目设置。' },
  ]} />`,
      },
      {
        name: 'Pagination',
        title: '分页',
        description: '按页浏览数据，支持首尾边界和省略页。',
        jsx: '<Pagination aria-label="文档分页" pageCount={12} />',
      },
      {
        name: 'Tree',
        title: '树形控件',
        description: '用方向键浏览多层目录，单选一个节点，或批量勾选权限并显示父节点的半选状态。',
        jsx: `<Tree aria-label="文档权限" multiple
    defaultExpanded={['docs']} defaultValue={['read']}
    items={[
      { value: 'docs', label: '项目文档', children: [
        { value: 'read', label: '查看' },
        { value: 'edit', label: '编辑' },
        { value: 'delete', label: '删除', disabled: true },
      ] },
    ]} />`,
      },
      {
        name: 'Table',
        title: '表格',
        description: '用列定义渲染数据，按需组合排序、筛选和分页。',
        jsx: `<Table aria-label="团队" rows={['设计', '开发']} getRowKey={row => row}
    columns={[{ id: 'name', header: '名称', cell: row => row }]} />`,
      },
      {
        name: 'RowSelection',
        title: '行选择',
        description: '选择当前页或单独一行，翻页后保留其他页面的选择。',
        hooks: 'useRowSelection',
        parts: 'CheckboxGroupAll',
        setup: "const selection = useRowSelection({ rows: ['a', 'b'], getRowKey: row => row });",
        jsx: '<CheckboxGroupAll group={selection.page} aria-label="选择当前页" />',
      },
      ...include('Carousel', 'Descriptions', 'Statistic', 'Timeline', 'Tag', 'Image'),
    ],
  },
  {
    title: '浮层与菜单',
    items: [
      {
        name: 'Dialog',
        title: '对话框',
        description: '打开原生模态对话框并管理焦点。按 Esc 关闭。',
        jsx: '<Dialog trigger="查看详情" title="项目信息">仅团队成员可见。</Dialog>',
      },
      {
        name: 'AlertDialog',
        title: '确认对话框',
        description:
          '在关键操作前明确说明后果。确认时可用 preventDefault 保持打开，取消和 Esc 不会执行确认动作。',
        jsx: `<AlertDialog trigger="归档" title="归档项目？"
    description="项目可以从归档列表恢复。"
    onConfirm={() => console.log('已确认')} />`,
      },
      {
        name: 'Drawer',
        title: '抽屉',
        description: '从四个方向打开模态面板，复用原生对话框的焦点管理和 Esc 关闭行为。',
        jsx: '<Drawer trigger="筛选" title="筛选条件" side="right">选择项目状态</Drawer>',
      },
      {
        name: 'Popover',
        title: '气泡面板',
        description: '点击按钮展开内容，面板会跟随锚点移动。',
        jsx: '<Popover trigger="共享" title="访问权限">成员可编辑。</Popover>',
      },
      {
        name: 'Tooltip',
        title: '文字提示',
        description: '悬停或键盘聚焦时显示简短的辅助说明。',
        jsx: '<Tooltip trigger="保存">保存当前更改</Tooltip>',
      },
      {
        name: 'DropdownMenu',
        title: '下拉菜单',
        description: '按方向键浏览可用操作，回车选择，Esc 关闭菜单。',
        jsx: `<DropdownMenu trigger="操作" items={${choices}} onSelect={console.log} />`,
      },
      {
        name: 'Portal',
        title: '传送门',
        description: '将子树挂载至页面正文、自定义容器或 ShadowRoot。',
        parts: '',
        hooks: 'Portal',
        react: 'useState',
        setup: 'const [target, setTarget] = useState<HTMLDivElement | null>(null);',
        jsx: `<>
    <div ref={setTarget} />
    <Portal container={target}><div role="status">已保存</div></Portal>
  </>`,
      },
      ...include('Popconfirm'),
    ],
  },
  {
    title: '状态与反馈',
    items: [
      {
        name: 'Alert',
        title: '提示条',
        description: '展示与当前任务相关的状态。紧急消息可显式使用 alert 角色。',
        jsx: '<Alert tone="success">更改已保存。</Alert>',
      },
      {
        name: 'Toast',
        title: '轻提示',
        description: '每组消息独立管理。悬停或键盘聚焦暂停倒计时，时长为 0 时手动关闭。',
        hooks: 'useToast',
        parts: 'Button, Toast',
        setup: 'const toast = useToast();',
        jsx: `<>
    <Button onClick={() => toast.show('保存成功')}>保存</Button>
    <Toast toast={toast} />
  </>`,
      },
      {
        name: 'Progress',
        title: '进度条',
        description: '用原生进度条展示任务进展。省略 value 表示进度未知。',
        jsx: '<Progress aria-label="上传进度" value={68} />',
      },
      {
        name: 'Spinner',
        title: '加载指示',
        description: '为等待中的任务提供可访问的状态名称，尊重减少动态效果偏好。',
        jsx: '<Spinner aria-label="正在加载" />',
      },
      {
        name: 'EmptyState',
        title: '空状态',
        description: '说明列表为空的原因，并提供清除筛选或创建内容的操作。',
        jsx: '<EmptyState title="没有项目" description="可以先创建一个新项目。" />',
      },
      {
        name: 'Skeleton',
        title: '骨架屏',
        description: '内容就绪前保留布局，装饰性占位元素不会被屏幕阅读器朗读。',
        jsx: '<Skeleton style={{ height: 80 }} />',
      },
      ...include('Result', 'Watermark'),
    ],
  },
  {
    title: '布局与容器',
    items: include('AspectRatio', 'Flex', 'Grid', 'ScrollArea', 'Item', 'Resizable'),
  },
  {
    title: '开发与可视化',
    items: [
      ...include('CodeBlock'),
      {
        name: 'Command',
        title: '命令面板',
        description:
          '按名称或关键词过滤操作。方向键跳过禁用项，回车执行当前指令。可重复执行同一操作。',
        hooks: 'useField, useFieldState',
        setup: "const result = useFieldState('请选择命令');",
        jsx: `<div>
    <Command label="项目命令" items={[
      { value: '新建项目', label: '新建项目', keywords: ['create'] },
      { value: '导出文件', label: '导出文件', keywords: ['export'] },
    ]} onSelect={value => result.set(value)} />
    <output>{useField(result)}</output>
  </div>`,
      },
      {
        name: 'LineChart',
        title: '折线图',
        description:
          '以响应式 SVG 展示一组数值的变化趋势。数据按传入顺序绘制，读屏器可以读取每个数据点。',
        jsx: `<LineChart label="季度销售额" data={[
    {label: '一季度', value: 102},
    {label: '二季度', value: 186},
    {label: '三季度', value: 138},
    {label: '四季度', value: 242},
  ]}/>`,
      },
    ],
  },
];

export const entries = groups.flatMap((group) => group.items);

function npmImports(entry: Entry) {
  const parts = entry.parts ?? entry.name;
  return [
    entry.hooks && `import { ${entry.hooks} } from '@kingne/ui-engine-react';`,
    parts && `import { ${parts} } from '@kingne/ui-engine-react/ui';`,
  ];
}

export function exampleCode(entry: Entry, imports = npmImports(entry)) {
  return [
    "'use client';",
    entry.react && `import { ${entry.react} } from 'react';`,
    ...imports,
    '\nexport default function Example() {',
    entry.setup && `  ${entry.setup}`,
    `  return ${entry.jsx};`,
    '}',
  ]
    .filter(Boolean)
    .join('\n');
}

export function slug(name: string) {
  return name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}
