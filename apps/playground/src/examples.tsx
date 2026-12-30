import { Portal, useCalendar, useDatePicker, useToast } from '@kingne/ui-engine-react';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  CalendarGrid,
  CalendarHeader,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Progress,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Toast,
} from '@kingne/ui-engine-react/ui';
import { type ComponentType, useState } from 'react';
import { AccordionExamples } from './AccordionExamples';
import { CascadeSelectExamples } from './CascadeSelectExamples';
import { CascaderExamples } from './CascaderExamples';
import { CheckboxExamples } from './CheckboxExamples';
import { CheckboxGroupExamples } from './CheckboxGroupExamples';
import { ComboboxExamples } from './ComboboxExamples';
import { DateInputExamples } from './DateInputExamples';
import { DateRangePickerExamples } from './DateRangePickerExamples';
import { DateTimePickerExamples } from './DateTimePickerExamples';
import { DateTimeRangePickerExamples } from './DateTimeRangePickerExamples';
import { DialogExamples } from './DialogExamples';
import { DropdownMenuExamples } from './DropdownMenuExamples';
import {
  FileInputExamples,
  FormFieldExamples,
  RatingExamples,
  SegmentedControlExamples,
  TimeInputExamples,
} from './FormExamples';
import { moreDemos } from './MoreDemos';
import { MultiSelectExamples } from './MultiSelectExamples';
import { NumberInputExamples } from './NumberInputExamples';
import { OtpInputExamples } from './OtpInputExamples';
import { PaginationExamples } from './PaginationExamples';
import { PasswordInputExamples } from './PasswordInputExamples';
import { PopoverExamples } from './PopoverExamples';
import { PortalExamples } from './PortalExamples';
import { RadioGroupExamples } from './RadioGroupExamples';
import { RowSelectionExamples } from './RowSelectionExamples';
import { SelectExamples } from './SelectExamples';
import { SliderExamples } from './SliderExamples';
import { ToggleExamples } from './StateExamples';
import { SwitchExamples } from './SwitchExamples';
import { TableExamples } from './TableExamples';
import { TabsExamples } from './TabsExamples';
import { TagsInputExamples } from './TagsInputExamples';
import { TextareaExamples } from './TextareaExamples';
import { TextInputExamples } from './TextInputExamples';
import { TimePickerExamples } from './TimePickerExamples';
import { TimeRangePickerExamples } from './TimeRangePickerExamples';
import { TooltipExamples } from './TooltipExamples';
import { TransferExamples } from './TransferExamples';
import { TreeExamples } from './TreeExamples';
import { TreeSelectExamples } from './TreeSelectExamples';
import {
  AlertDialogExamples,
  CollapsibleExamples,
  DrawerExamples,
  EmptyStateExamples,
  StepsExamples,
} from './WorkflowExamples';

function CalendarExamples() {
  const [day, setDay] = useState('2028-02-29');
  const calendar = useCalendar({
    value: day,
    onValueChange: setDay,
    defaultMonth: '2028-02',
    isDateDisabled: (value) => [0, 6].includes(new Date(value).getUTCDay()),
  });
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <section className="panel p-5">
        <h3 className="font-semibold">非受控 · 周日开始</h3>
        <p className="mt-2 mb-5 text-sm text-muted-foreground">可从本月切换到前后月份。</p>
        <Calendar className="mx-auto" weekStartsOn={0} />
      </section>
      <section className="panel p-5">
        <h3 className="font-semibold">自由组合 · 工作日</h3>
        <p className="mt-2 mb-5 text-sm text-muted-foreground">
          选择工作日，周末不可选。试试 2028 年的闰日。
        </p>
        <div className="mx-auto w-80 max-w-full">
          <CalendarHeader calendar={calendar} />
          <CalendarGrid calendar={calendar} />
          <div className="mt-3 flex items-center justify-between">
            <output className="font-mono text-sm">{day || '尚未选择'}</output>
            <Button size="sm" variant="outline" onClick={calendar.clear}>
              清空
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function DatePickerExamples() {
  const [submitted, setSubmitted] = useState('');
  const [day, setDay] = useState('2028-02-22');
  const picker = useDatePicker({
    value: day,
    onValueChange: setDay,
    min: '2028-02-01',
    max: '2028-03-31',
    step: 7,
  });
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <form
        className="panel space-y-4 p-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(String(new FormData(event.currentTarget).get('visit')) || '空值');
        }}
        onReset={() => setSubmitted('')}
      >
        <h3 className="font-semibold">预约日期</h3>
        <DatePicker
          label="预约日期"
          name="visit"
          defaultValue="2028-02-29"
          onValueChange={() => setSubmitted('')}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">查看提交值</Button>
          <Button type="reset" variant="outline">
            重置
          </Button>
          <output className="font-mono text-sm">{submitted}</output>
        </div>
      </form>
      <section className="panel space-y-4 p-6">
        <h3 className="font-semibold">自定义触发器 · 每周例会</h3>
        <DatePickerTrigger picker={picker} label="例会日期">
          {picker.value || '选择周二'}
        </DatePickerTrigger>
        <Portal>
          <DatePickerContent picker={picker} label="例会日期" />
        </Portal>
        <p className="text-sm text-muted-foreground">2028 年 2 月到 3 月，每周二可选。</p>
      </section>
    </div>
  );
}

function ButtonExamples() {
  const [clicks, setClicks] = useState(0);
  return (
    <div className="panel space-y-6 p-6">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setClicks((n) => n + 1)}>计数 {clicks}</Button>
        <Button variant="outline" onClick={() => setClicks(0)}>
          重置
        </Button>
        <Button variant="ghost" onClick={() => setClicks((n) => n + 10)}>
          加 10
        </Button>
        <Button variant="danger" disabled={!clicks} onClick={() => setClicks((n) => n - 1)}>
          减 1
        </Button>
      </div>
      <Separator />
      <div className="flex flex-wrap items-center gap-4">
        <Button loading>保存中</Button>
        <Button variant="outline" disabled>
          不可用
        </Button>
        <Button size="sm" onClick={() => setClicks((n) => n + 1)}>
          小号 +1
        </Button>
        <Button size="lg" onClick={() => setClicks((n) => n + 1)}>
          大号 +1
        </Button>
      </div>
    </div>
  );
}
function BadgeExamples() {
  return (
    <div className="panel flex flex-wrap gap-3 p-6">
      <Badge>草稿</Badge>
      <Badge tone="accent">评审中</Badge>
      <Badge tone="success">已发布</Badge>
      <Badge tone="warning">待确认</Badge>
      <Badge tone="danger">未通过</Badge>
    </div>
  );
}
function AvatarExamples() {
  const [image, setImage] = useState(true);
  return (
    <div className="panel flex flex-wrap items-center gap-4 p-6">
      <Avatar
        alt="UI Engine"
        fallback="UI"
        src={image ? './mark.svg' : undefined}
        imageClassName="p-2"
      />
      <Avatar alt="林安" />
      <Avatar alt="Kai Li" fallback="KL" />
      <Button variant="outline" onClick={() => setImage(!image)}>
        {image ? '移除图片' : '恢复图片'}
      </Button>
    </div>
  );
}
function CardExamples() {
  const [joined, setJoined] = useState(false);
  return (
    <Card className="max-w-sm">
      <CardHeader>设计协作组</CardHeader>
      <CardContent>
        <Badge tone={joined ? 'success' : 'neutral'}>{joined ? '已加入' : '可加入'}</Badge>
        <p className="mt-3 text-muted-foreground">每周三一起评审设计稿与组件更新。</p>
      </CardContent>
      <CardFooter>
        <Button variant={joined ? 'outline' : 'solid'} onClick={() => setJoined(!joined)}>
          {joined ? '退出小组' : '加入小组'}
        </Button>
      </CardFooter>
    </Card>
  );
}
function SeparatorExamples() {
  return (
    <div className="panel grid gap-4 p-6 text-sm">
      <span className="font-semibold">团队文档</span>
      <Separator />
      <div className="flex gap-4">
        设计 <Separator orientation="vertical" /> 前端 <Separator orientation="vertical" /> 产品
      </div>
    </div>
  );
}
function BreadcrumbExamples() {
  return (
    <div className="panel p-6">
      <Breadcrumb
        items={[
          { label: '组件总览', href: '#overview' },
          { label: '导航与数据', href: '#group-3' },
          { label: '面包屑', href: '#breadcrumb' },
        ]}
      />
    </div>
  );
}
function AlertExamples() {
  return (
    <div className="panel grid gap-3 p-6">
      <Alert>请在周五前提交评审材料。</Alert>
      <Alert tone="success">项目已保存，团队成员现在可以查看。</Alert>
      <Alert tone="warning">存储空间即将用完。</Alert>
      <Alert tone="danger" role="alert">
        保存失败，请检查网络连接。
      </Alert>
    </div>
  );
}
function ToastExamples() {
  const toast = useToast();
  return (
    <div className="panel flex flex-wrap gap-3 p-6">
      <Button onClick={() => toast.show('草稿已保存')}>显示 5 秒</Button>
      <Button variant="outline" onClick={() => toast.show('需要确认的通知，请手动关闭。', 0)}>
        常驻通知
      </Button>
      <Button variant="ghost" disabled={!toast.items.length} onClick={toast.clear}>
        清空通知
      </Button>
      <Portal>
        <Toast toast={toast} />
      </Portal>
    </div>
  );
}
function ProgressExamples() {
  const [progress, setProgress] = useState(64);
  return (
    <div className="panel grid max-w-lg gap-4 p-6">
      <div className="flex justify-between text-sm">
        上传进度 <output>{progress}%</output>
      </div>
      <Progress value={progress} aria-label="上传进度" />
      <Slider
        value={progress}
        min={0}
        max={100}
        aria-label="调整进度"
        onValueChange={setProgress}
      />
      <span className="text-sm">进度未知</span>
      <Progress aria-label="正在准备" />
    </div>
  );
}
function SpinnerExamples() {
  return (
    <div className="panel flex items-center gap-4 p-6">
      <Spinner aria-label="加载中" />
      <span className="text-sm">正在获取数据</span>
      <Separator orientation="vertical" />
      <Spinner aria-label="静态指示" data-ui-motion="none" />
      <span className="text-sm">关闭动画</span>
    </div>
  );
}
function SkeletonExamples() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="panel max-w-md space-y-5 p-6">
      <div aria-busy={loading} className="flex min-h-12 items-center gap-3">
        {loading ? (
          <>
            <Skeleton className="size-11 rounded-full" />
            <div className="grid grow gap-2">
              <Skeleton className="w-1/3" />
              <Skeleton className="w-2/3" />
            </div>
          </>
        ) : (
          <>
            <Avatar alt="周宁" />
            <div>
              <strong>周宁</strong>
              <p className="text-sm text-muted-foreground">设计系统维护者</p>
            </div>
          </>
        )}
      </div>
      <Button variant="outline" onClick={() => setLoading(!loading)}>
        {loading ? '显示内容' : '重新加载'}
      </Button>
    </div>
  );
}

const demos: Record<string, ComponentType> = {
  FormField: FormFieldExamples,
  FileInput: FileInputExamples,
  TimeInput: TimeInputExamples,
  TimePicker: TimePickerExamples,
  TimeRangePicker: TimeRangePickerExamples,
  SegmentedControl: SegmentedControlExamples,
  Rating: RatingExamples,
  Steps: StepsExamples,
  Collapsible: CollapsibleExamples,
  Drawer: DrawerExamples,
  AlertDialog: AlertDialogExamples,
  EmptyState: EmptyStateExamples,
  Accordion: AccordionExamples,
  Checkbox: CheckboxExamples,
  CheckboxGroup: CheckboxGroupExamples,
  Combobox: ComboboxExamples,
  DateInput: DateInputExamples,
  Dialog: DialogExamples,
  DropdownMenu: DropdownMenuExamples,
  MultiSelect: MultiSelectExamples,
  NumberInput: NumberInputExamples,
  OtpInput: OtpInputExamples,
  Pagination: PaginationExamples,
  PasswordInput: PasswordInputExamples,
  Popover: PopoverExamples,
  Portal: PortalExamples,
  RadioGroup: RadioGroupExamples,
  RowSelection: RowSelectionExamples,
  Select: SelectExamples,
  CascadeSelect: CascadeSelectExamples,
  Slider: SliderExamples,
  Switch: SwitchExamples,
  Table: TableExamples,
  Tabs: TabsExamples,
  TagsInput: TagsInputExamples,
  Textarea: TextareaExamples,
  TextInput: TextInputExamples,
  Tooltip: TooltipExamples,
  Tree: TreeExamples,
  TreeSelect: TreeSelectExamples,
  Cascader: CascaderExamples,
  Transfer: TransferExamples,
  Toggle: ToggleExamples,
  Calendar: CalendarExamples,
  DatePicker: DatePickerExamples,
  DateTimePicker: DateTimePickerExamples,
  DateRangePicker: DateRangePickerExamples,
  DateTimeRangePicker: DateTimeRangePickerExamples,
  Button: ButtonExamples,
  Badge: BadgeExamples,
  Avatar: AvatarExamples,
  Card: CardExamples,
  Separator: SeparatorExamples,
  Breadcrumb: BreadcrumbExamples,
  Alert: AlertExamples,
  Toast: ToastExamples,
  Progress: ProgressExamples,
  Spinner: SpinnerExamples,
  Skeleton: SkeletonExamples,
};

export function Demo({ name }: { name: string }) {
  const Component = demos[name] ?? moreDemos[name];
  if (!Component) throw new Error(`Missing example for ${name}`);
  return <Component />;
}
