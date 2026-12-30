import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CascadeSelect,
  Cascader,
  Checkbox,
  CheckboxGroup,
  Collapsible,
  Combobox,
  DateInput,
  FormField,
  NumberInput,
  OtpInput,
  Progress,
  RadioGroup,
  Rating,
  SegmentedControl,
  Select,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  TagsInput,
  Textarea,
  TextInput,
  TimeInput,
  Toggle,
  Tree,
  TreeSelect,
} from '@kingne/ui-engine-react/ui';
import { moreDemos } from './MoreDemos';

const items = [
  { value: 'dev', label: '开发' },
  { value: 'design', label: '设计' },
];

export function Preview({ name }: { name: string }) {
  const Additional = moreDemos[name];
  if (Additional)
    return (
      <div className="flex w-full items-center justify-center">
        <Additional />
      </div>
    );
  switch (name) {
    case 'Button':
      return (
        <>
          <Button>
            <span className="text-lg leading-none">+</span>新建
          </Button>
          <Button variant="outline">取消</Button>
        </>
      );
    case 'Avatar':
      return (
        <div className="flex -space-x-1.5 [&>span]:ring-2 [&>span]:ring-muted">
          <Avatar alt="安" style={{ background: '#dfddff', color: '#4939bd' }} />
          <Avatar alt="KL" fallback="KL" style={{ background: '#ffe2c7', color: '#984411' }} />
          <Avatar alt="叶" style={{ background: '#c2efe4', color: '#126655' }} />
          <Avatar
            alt="其他成员"
            fallback="+3"
            style={{ background: 'var(--background)', color: 'var(--muted-foreground)' }}
          />
        </div>
      );
    case 'Badge':
      return (
        <div className="flex gap-1.5 whitespace-nowrap">
          <Badge tone="success">● 已发布</Badge>
          <Badge tone="accent">评审中</Badge>
          <Badge tone="warning">待办</Badge>
        </div>
      );
    case 'Card':
      return (
        <Card className="flex w-48 items-center gap-3 rounded-xl p-3">
          <span className="rounded-lg bg-indigo-50 p-2">
            <img src="./mark.svg" alt="" width={22} height={22} />
          </span>
          <div>
            <strong className="block text-sm">UI Engine</strong>
            <span className="text-xs text-muted-foreground">组件设计规范</span>
          </div>
        </Card>
      );
    case 'Separator':
      return (
        <div className="flex gap-3 text-sm text-muted-foreground">
          编辑 <Separator orientation="vertical" /> 复制 <Separator orientation="vertical" /> 分享
        </div>
      );
    case 'Toggle':
      return (
        <div className="flex gap-1.5">
          <Toggle defaultPressed>
            <b>B</b>
          </Toggle>
          <Toggle>
            <i>I</i>
          </Toggle>
          <Toggle>
            <u>U</u>
          </Toggle>
        </div>
      );
    case 'FormField':
      return (
        <FormField label="项目名称" required className="w-full">
          {(control) => <TextInput {...control} placeholder="输入名称" />}
        </FormField>
      );
    case 'SegmentedControl':
      return (
        <SegmentedControl
          items={items}
          legend="团队"
          defaultValue="dev"
          className="border border-border"
        />
      );
    case 'Rating':
      return <Rating legend="服务评分" defaultValue={4} className="[&>legend]:sr-only" />;
    case 'TimeInput':
      return <TimeInput defaultValue="09:30" aria-label="开始时间" />;
    case 'TimePicker':
      return (
        <div className="grid gap-1 rounded-lg border border-border bg-background p-2 text-center text-xs text-muted-foreground tabular-nums">
          {[
            ['07', '29', '10'],
            ['08', '30', '15'],
            ['09', '31', '20'],
          ].map((row) => (
            <div
              key={row[0]}
              className="grid grid-cols-3 gap-1 rounded-md py-1 even:bg-primary/10 even:font-medium even:text-primary"
            >
              {row.map((unit) => (
                <span key={unit} className="w-11">
                  {unit}
                </span>
              ))}
            </div>
          ))}
        </div>
      );
    case 'TimeRangePicker':
      return (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm tabular-nums">
          <span className="rounded-md bg-primary/10 px-2 py-1 font-medium text-primary">23:30</span>
          <span className="text-muted-foreground">至</span>
          <span className="flex items-center gap-1">
            <span className="text-xs text-primary">次日</span>00:45
          </span>
        </div>
      );
    case 'FileInput':
      return (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 text-xs">
          <span className="font-medium text-primary">选择文件</span>
          <span className="text-muted-foreground">plan.pdf</span>
        </div>
      );
    case 'Steps':
      return (
        <div className="flex items-center text-xs">
          <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-primary">
            ✓
          </span>
          <span className="h-px w-9 bg-primary/40" />
          <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
            2
          </span>
          <span className="h-px w-9 bg-border" />
          <span className="grid size-7 place-items-center rounded-full border border-border bg-background">
            3
          </span>
        </div>
      );
    case 'Collapsible':
      return (
        <Collapsible trigger="高级选项" className="w-full">
          显示详情
        </Collapsible>
      );
    case 'Drawer':
      return (
        <div className="flex h-20 w-40 justify-end overflow-hidden rounded-lg border border-border bg-foreground/15">
          <div className="grid w-1/2 content-start gap-2 bg-background p-2 shadow-md">
            <span className="text-xs font-medium">筛选</span>
            <span className="h-1.5 rounded-full bg-border" />
            <span className="h-1.5 w-2/3 rounded-full bg-primary/50" />
          </div>
        </div>
      );
    case 'AlertDialog':
      return (
        <div className="rounded-xl border border-border bg-background p-3 shadow-sm">
          <strong className="text-xs">确认归档？</strong>
          <div className="mt-2 flex gap-2">
            <Button variant="outline" size="sm">
              取消
            </Button>
            <Button size="sm">归档</Button>
          </div>
        </div>
      );
    case 'EmptyState':
      return (
        <div className="grid w-full justify-items-center gap-1 rounded-lg border border-dashed border-border bg-background py-3 text-xs">
          <strong>暂无项目</strong>
          <span className="text-primary">新建项目</span>
        </div>
      );
    case 'Switch':
      return (
        <div className="flex gap-5">
          <Switch defaultChecked />
          <Switch />
        </div>
      );
    case 'Checkbox':
      return (
        <div className="flex gap-5">
          <Checkbox defaultChecked />
          <Checkbox defaultChecked="indeterminate" />
          <Checkbox />
        </div>
      );
    case 'CheckboxGroup':
      return <CheckboxGroup legend="团队" items={items} defaultValue={['dev']} />;
    case 'RadioGroup':
      return <RadioGroup legend="角色" items={items} defaultValue="design" />;
    case 'Slider':
      return <Slider aria-label="音量" defaultValue={65} />;
    case 'TextInput':
      return <TextInput placeholder="输入项目名称" className="w-full" />;
    case 'Textarea':
      return <Textarea placeholder="添加备注…" rows={2} />;
    case 'NumberInput':
      return <NumberInput defaultValue={12} className="w-32" />;
    case 'PasswordInput':
      return (
        <span className="w-44 rounded-lg border border-border bg-background px-4 py-2 text-base tracking-widest">
          ••••••••
        </span>
      );
    case 'OtpInput':
      return <OtpInput length={4} defaultValue="027" />;
    case 'Select':
      return <Select aria-label="角色" items={items} defaultValue="design" />;
    case 'CascadeSelect':
      return (
        <CascadeSelect
          aria-label="配送地区"
          className="w-full max-w-64"
          mode="tree"
          defaultValue={['zj', 'hz']}
          items={[
            { value: 'zj', label: '浙江', children: [{ value: 'hz', label: '杭州' }] },
            { value: 'js', label: '江苏', children: [{ value: 'nj', label: '南京' }] },
          ]}
        />
      );
    case 'Combobox':
      return <Combobox aria-label="角色" items={items} placeholder="搜索角色" className="w-full" />;
    case 'MultiSelect':
      return (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
          <Badge tone="accent">开发</Badge>
          <Badge tone="accent">设计</Badge>⌄
        </div>
      );
    case 'TreeSelect':
      return (
        <TreeSelect
          label="所属团队"
          items={[{ value: 'product', label: '产品中心', children: items }]}
          defaultValue="design"
          defaultExpanded={['product']}
          triggerClassName="w-full max-w-48"
        />
      );
    case 'Cascader':
      return (
        <Cascader
          label="会议地点"
          triggerClassName="w-full max-w-52"
          defaultValue={['east', 'east-2', 'lake']}
          items={[
            {
              value: 'east',
              label: '东区',
              children: [
                { value: 'east-2', label: '二楼', children: [{ value: 'lake', label: '湖畔厅' }] },
              ],
            },
          ]}
        />
      );
    case 'Transfer':
      return (
        <div className="grid w-full max-w-52 grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
          <div className="grid gap-2 rounded-lg border border-border bg-background p-2">
            <span className="flex items-center gap-1.5 text-primary">
              <span className="grid size-3.5 place-items-center rounded bg-primary text-primary-foreground">
                ✓
              </span>
              林悦
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3.5 rounded border border-border" />
              许川
            </span>
          </div>
          <span className="grid text-center text-base text-primary">
            <span>→</span>
            <span>←</span>
          </span>
          <div className="grid gap-2 rounded-lg border border-border bg-background p-2">
            <span className="flex items-center gap-1.5">
              <span className="size-3.5 rounded border border-border" />
              沈宁
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3.5 rounded border border-border" />
              江澄
            </span>
          </div>
        </div>
      );
    case 'TagsInput':
      return <TagsInput aria-label="标签" defaultValue={['CSS', 'React']} />;
    case 'DateInput':
      return <DateInput defaultValue="2028-02-29" />;
    case 'Calendar':
      return (
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {[...'一二三四五六日'].map((d) => (
            <span className="text-muted-foreground" key={d}>
              {d}
            </span>
          ))}
          {[8, 9, 10, 11, 12, 13, 14].map((d) => (
            <span
              key={d}
              className={`size-6 rounded-md leading-6 ${d === 10 ? 'bg-primary text-primary-foreground' : ''}`}
            >
              {d}
            </span>
          ))}
        </div>
      );
    case 'DatePicker':
      return <Button variant="outline">2028-02-29 ⌄</Button>;
    case 'DateTimePicker':
      return (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm tabular-nums">
          <span>2028-02-28</span>
          <span className="rounded-md bg-primary/10 px-2 py-1 font-medium text-primary">10:00</span>
        </div>
      );
    case 'DateRangePicker':
      return (
        <div className="rounded-lg border border-border bg-background p-3 text-center text-xs">
          <div className="mb-2 font-medium">2028 年 2 月</div>
          <div className="grid grid-cols-7 tabular-nums">
            {[21, 22, 23, 24, 25, 26, 27].map((day) => (
              <span
                key={day}
                className={`size-6 leading-6 ${
                  day === 22 || day === 26
                    ? 'rounded-md bg-primary text-primary-foreground'
                    : day > 22 && day < 26
                      ? 'bg-primary/10 text-primary'
                      : ''
                }`}
              >
                {day}
              </span>
            ))}
          </div>
        </div>
      );
    case 'DateTimeRangePicker':
      return (
        <div className="grid grid-cols-[auto_auto_auto] items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-background p-3 text-xs tabular-nums">
          <span className="text-muted-foreground">开始</span>
          <span>2028-02-29</span>
          <span className="rounded-md bg-primary/10 px-2 py-1 font-medium text-primary">23:30</span>
          <span className="text-muted-foreground">结束</span>
          <span>2028-03-01</span>
          <span className="rounded-md bg-primary/10 px-2 py-1 font-medium text-primary">00:45</span>
        </div>
      );
    case 'Breadcrumb':
      return (
        <Breadcrumb
          items={[
            { label: '主页', href: '#overview' },
            { label: '团队', href: '#team' },
            { label: '设计', href: '#design' },
          ]}
        />
      );
    case 'Tabs':
      return (
        <div className="flex items-center gap-4 rounded-lg border border-border bg-muted p-1 pr-3 text-sm text-muted-foreground">
          <span className="rounded-md bg-background px-2.5 py-1.5 text-primary shadow-xs">
            概览
          </span>{' '}
          计划 <span>成员</span>
        </div>
      );
    case 'Accordion':
      return (
        <Accordion
          items={[{ value: 'help', label: '常见问题', content: '查看解答' }]}
          className="w-full"
        />
      );
    case 'Pagination':
      return (
        <>
          <span>‹</span>
          <Button size="sm">1</Button>
          <Button variant="outline" size="sm">
            2
          </Button>
          <span>…</span>
          <span>›</span>
        </>
      );
    case 'Tree':
      return (
        <Tree
          aria-label="项目目录"
          className="w-full max-w-48"
          defaultExpanded={['docs']}
          defaultValue="guide"
          items={[
            {
              value: 'docs',
              label: '项目文档',
              children: [
                { value: 'guide', label: '使用指南' },
                { value: 'api', label: '接口说明' },
              ],
            },
          ]}
        />
      );
    case 'Table':
    case 'RowSelection':
      return (
        <div className="grid w-48 gap-2 rounded-lg border border-border bg-background p-3">
          {['设计', '开发'].map((s, i) => (
            <div className="flex items-center gap-2 text-xs" key={s}>
              {name === 'RowSelection' && <Checkbox defaultChecked={!i} />}
              {s} <span className="ml-auto h-1.5 w-16 rounded bg-border" />
              <span className="size-2 rounded-full bg-primary/50" />
            </div>
          ))}
        </div>
      );
    case 'Dialog':
      return (
        <div className="w-40 rounded-xl border border-border bg-background px-3 py-2 text-sm shadow-md">
          <strong>确认发布？</strong>
          <div className="mt-2 text-end">
            <Button size="sm">确认</Button>
          </div>
        </div>
      );
    case 'Tooltip':
      return (
        <div className="grid justify-items-center gap-1">
          <span className="rounded-md bg-foreground px-2 py-1 text-xs text-background">
            保存更改
          </span>
          <Button size="sm" variant="outline">
            保存
          </Button>
        </div>
      );
    case 'Popover':
      return (
        <div className="rounded-lg border border-border bg-background px-5 py-3 text-sm shadow-md">
          仅团队成员可见
        </div>
      );
    case 'DropdownMenu':
      return <Button variant="outline">更多操作 ⌄</Button>;
    case 'Portal':
      return (
        <>
          <div className="size-11 rounded-lg border border-dashed border-muted-foreground/60" />
          <span className="text-primary">⟶</span>
          <div className="size-11 rounded-lg bg-primary/15 p-2.5">
            <img alt="" src="./mark.svg" />
          </div>
        </>
      );
    case 'Alert':
      return <Alert tone="success">✓ 更改已保存</Alert>;
    case 'Toast':
      return (
        <div className="flex w-48 justify-between rounded-lg border border-border bg-background px-3 py-2 text-sm shadow-md">
          已复制链接 <span>×</span>
        </div>
      );
    case 'Progress':
      return (
        <div className="w-44 rounded-lg bg-background p-2">
          <Progress aria-label="上传" value={64} />
        </div>
      );
    case 'Spinner':
      return <Spinner aria-label="加载中" />;
    case 'Skeleton':
      return (
        <div className="flex w-44 items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="grid grow gap-2">
            <Skeleton className="w-2/3" />
            <Skeleton />
          </div>
        </div>
      );
  }
}
