import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export interface ApiProp {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

// Shared descriptions are keyed by public prop names. Types and optionality come from TS.
const descriptions: Record<string, string> = {
  items: '按展示顺序传入的数据项。',
  value: '受控值，配合 onValueChange 更新。',
  defaultValue: '非受控初始值，与 value 互斥。',
  onValueChange: '值变化时接收新值。传入 value 时必填。',
  loading: '显示加载状态并暂时禁用按钮。',
  variant: '选择组件外观。',
  size: '按钮尺寸，默认为 md。',
  tone: '区分内容状态的颜色方案。',
  label: '控件名称，用来标识操作或内容。',
  children: '渲染在组件内部的内容。',
  trigger: '触发操作的按钮内容。',
  checked: '受控选中状态，配合 onCheckedChange 使用。',
  defaultChecked: '非受控模式下的初始选中状态。',
  onCheckedChange: '接收切换后的选中状态。传入 checked 时必填。',
  pressed: '受控的按下状态。',
  defaultPressed: '首次渲染时是否按下。',
  onPressedChange: '按下状态变化时接收新状态。传入 pressed 时必填。',
  multiple: '允许同时选择多项。',
  type: '按钮用途，默认 button，不会意外提交表单。',
  onClick: '点击时调用，接收原生元素的 React 事件。',
  disabled: '禁用交互，保留当前显示内容。',
  readOnly: '只读模式，保留表单值。',
  min: '可选范围的下限，包含边界。',
  max: '可选范围的上限，包含边界。',
  step: '相邻可选值之间的间距。',
  orientation: '选择排列方向。',
  defaultMonth: '初始月份，格式为 YYYY-MM。',
  today: '指定今天的日期，格式为 YYYY-MM-DD。',
  weekStartsOn: '每周起始日，0 为周日，1 为周一。',
  isDateDisabled: '返回 true 时禁止选择该日期。',
  minTime: '每日可选时段的起点。',
  maxTime: '每日可选时段的终点。',
  showSeconds: '控制秒列的显示。',
  isTimeDisabled: '返回 true 时禁止选择该时间。',
  shortcuts: '提供可直接选择的日期范围。',
  open: '受控打开状态，配合 onOpenChange 使用。',
  defaultOpen: '非受控模式下是否默认打开。',
  onOpenChange: '打开或关闭时接收目标状态。传入 open 时必填。',
  side: '指定面板出现的方向。',
  align: '面板和触发器之间的对齐方式。',
  offset: '面板与触发器的间距，单位为像素。',
  container: 'Portal 挂载位置。省略时挂到 body，null 暂停挂载。',
  delay: '打开前等待的毫秒数。',
  closeDelay: '关闭前等待的毫秒数。',
  onConfirm: '点击确认按钮时执行。',
  onCancel: '点击取消按钮时执行。',
  confirmDisabled: '单独禁用确认按钮。',
  confirmLabel: '确认按钮的文字。',
  cancelLabel: '取消按钮的文字。',
  closeLabel: '关闭按钮的文字或可访问名称。',
  onClose: '点击关闭按钮时通知父级。',
  onSelect: '选中后返回对应的标识。',
  triggerProps: '传给触发器的附加属性。',
  contentProps: '传给浮层内容的附加属性。',
  name: '提交表单时使用的字段名。',
  required: '标记为必填字段。',
  placeholder: '值为空时显示的提示。',
  form: '通过表单 ID 关联组件外部的表单。',
  description: '补充说明内容。',
  title: '显示的标题。',
  controlId: '关联标签与表单控件的 ID。',
  error: '校验失败时显示的错误消息。',
  legend: '整组选项的可访问标题。',
  selectAllLabel: '全选框旁的文字。',
  getLabel: '根据评分生成可访问名称。',
  length: '验证码的位数，默认为 6。',
  clearable: '允许通过清空按钮移除输入内容。',
  clearLabel: '清空按钮的可访问名称。',
  showLabel: '显示密码按钮的名称。',
  hideLabel: '隐藏密码按钮的名称。',
  onFilesChange: '文件列表变化时返回所选文件。',
  accept: '可选文件的 MIME 类型或扩展名，多个值用逗号分隔。',
  onChange: '原生选项发生变化时读取事件的 currentTarget。',
  htmlFor: '关联控件的 ID，也可直接包裹控件。',
  maxLength: '浏览器允许输入的最大长度。',
  filter: '判断一个条目是否匹配搜索词。',
  searchPlaceholder: '搜索框内的提示文字。',
  getItemText: '提取用于搜索和展示的节点文本。',
  emptyText: '没有数据或匹配项时显示的内容。',
  expanded: '受控的展开节点标识集合。',
  defaultExpanded: '首次渲染时展开的节点标识。',
  onExpandedChange: '展开或收起后接收新的节点集合。',
  sourceTitle: '左侧待选列表的标题。',
  targetTitle: '右侧已选列表的标题。',
  current: '当前步骤的 value，需与一项匹配。',
  activationMode: '焦点移动时自动选中，或等待用户确认。',
  headingLevel: '折叠标题使用的 HTML 标题级别。',
  pageCount: '总页数。没有数据时传 0。',
  page: '受控的当前页码。',
  defaultPage: '非受控初始页码，默认为第 1 页。',
  onPageChange: '请求翻页时接收目标页码。',
  rows: '当前页的行数据。',
  columns: '列配置，定义展示内容和排序规则。',
  getRowKey: '为每行返回稳定、唯一的标识。',
  isRowDisabled: '返回 true 的行不可选，也不参与全选。',
  sort: '受控排序，null 表示未排序。',
  defaultSort: '首次渲染使用的排序规则。',
  onSortChange: '切换排序时返回目标排序规则。',
  separator: '面包屑各项之间的分隔内容。',
  role: '普通状态用 status，紧急通知用 alert。',
  toast: '传入 useToast() 返回的消息控制对象。',
  icon: '自定义图标内容。',
  src: '图片地址。',
  alt: '图片无法显示时的替代文本。',
  fallback: '图片缺失或加载失败时的后备内容。',
  preview: '允许打开大图预览。',
  previewLabel: '预览按钮的可访问名称。',
  data: '按绘制顺序传入标签和数值。',
  fillArea: '填充折线下方的区域。',
  ratio: '宽度除以高度，例如 16 / 9。默认值为 1。',
  direction: '主轴方向，决定内容按行或列排列。',
  justify: '控制主轴上的剩余空间分配。',
  wrap: '空间不足时是否允许换行。',
  gap: '子元素间距，数值以像素为单位。',
  slides: '按轮播顺序传入各页内容。',
  loop: '首尾之间允许循环切换。',
  index: '受控的当前页索引，从 0 开始。',
  defaultIndex: '非受控初始页索引，从 0 开始。',
  onIndexChange: '切换时接收目标页索引。',
  first: '分隔条前的面板内容。',
  second: '分隔条后的面板内容。',
  prefix: '显示在数值之前的内容。',
  suffix: '显示在数值之后的单位或文字。',
  precision: '保留的小数位数。',
  locale: '格式化数值时使用的语言地区代码。',
  text: '重复显示的水印文字。',
  rotate: '水印文字的旋转角度。',
  tileWidth: '单个水印区域的宽度，单位为像素。',
  tileHeight: '单个水印区域的高度，单位为像素。',
  status: '结果状态，决定默认图标及颜色。',
  code: '要展示和复制的代码文本。',
  language: '代码块标注的语言。',
  copyable: '是否提供复制按钮。',
  copyLabel: '复制按钮的可访问名称。',
  'aria-label': '为控件提供可访问名称。',
  'aria-labelledby': '使用页面上已有文字的元素 ID 命名。',
  'data-ui-motion': '指定动画名称，传 none 关闭默认动画。',
  tabIndex: '设置键盘焦点顺序。默认 0，允许方向键滚动。',
  inputProps: '为内部的输入控件补充属性。',
  inputRef: '获取输入框节点，便于聚焦。',
  className: '追加到组件上的 CSS 类名。',
  style: '自定义内联样式。',
  ref: '获取对应 DOM 节点的引用。',
};

const specific: Record<string, Record<string, string>> = {
  CascadeSelect: {
    items: '按 children 嵌套的选项。同一级的 value 必须唯一。',
    mode: 'tree 在同一列展开树节点，menu 逐列展示多级菜单。默认使用 menu。',
    multiple: '开启多选，父项联动全部可用后代。只选部分后代时父项显示半选。',
    clearable: '有选中值时显示清空按钮，默认开启。',
    clearLabel: '清空按钮的可访问名称，默认为“清空选择”。',
    value: '单选传一条路径，多选传路径数组。空数组表示未选择。',
    onValueChange: '单选回传完整路径，多选回传按树顺序排列的末级路径数组。清空时回传空数组。',
    name: '使用 FormData.getAll 读取。单选按层级提交，多选的每个值是一条 JSON 路径。',
  },
  DateInput: { value: '格式为 YYYY-MM-DD，空字符串表示未填写。' },
  DatePicker: { value: '格式为 YYYY-MM-DD，空字符串表示未选择。' },
  DateRangePicker: { value: '按起止顺序传入两个 YYYY-MM-DD 日期，空值为 null。' },
  TimeInput: { value: '本地时间，格式为 HH:mm，可带秒和毫秒。' },
  TimePicker: { value: '本地时间，格式为 HH:mm 或 HH:mm:ss。' },
  TimeRangePicker: { value: '传入起止时间，结束早于开始时表示跨午夜。' },
  DateTimePicker: { value: '本地日期时间，例如 2028-03-01T09:30，可带秒。' },
  DateTimeRangePicker: {
    value: '按起止顺序传入两个本地日期时间，跨天时明确写出结束日期。',
    isTimeDisabled: '按日期和时间检查范围内的步进点，返回 true 时无法确认。',
  },
  RowSelection: { value: '已选行的标识，可包含当前页以外的行。' },
  Table: { rows: '待显示的行数据，组件排序保留原数组。' },
  Tree: { items: '递归节点列表，通过 children 提供子节点。' },
  Tabs: { items: '提供各个标签的 value、label 和内容。value 在同组内唯一。' },
  Transfer: { value: '已穿梭至右侧的选项标识。' },
  Avatar: { fallback: '图片加载前或失败时显示的备用内容。' },
  ButtonGroup: { disabled: '禁用组内所有表单控件。' },
  InputGroup: { disabled: '禁用组内所有表单控件。' },
  Accordion: { multiple: '允许同时展开多个面板。' },
  Label: { required: '显示星号。请同时给输入控件设置 required 开启校验。' },
  FormField: { children: '渲染函数，将参数展开到对应的输入控件上。' },
  ToggleGroup: { type: '控制同时可按下一个或多个选项。' },
  ColorPicker: { value: '受控颜色值，格式为 #rrggbb。' },
  Checkbox: {
    checked: '受控选中状态，也可传 indeterminate 表示半选。',
    value: '选中后用于表单提交的值。',
  },
  Switch: { value: '开启后用于表单提交的值。' },
  NativeSelect: {
    value: '选中项的值，受控时与 onChange 一起使用。',
    defaultValue: '非受控初始选项，多选时传入数组。',
    size: '下拉列表一次展示的选项行数。',
    children: '原生 option 或 optgroup 元素。',
  },
  Textarea: { rows: '输入框的可见文本行数。' },
  Resizable: { value: '第一个面板所占的百分比。' },
  Descriptions: { columns: '每行展示的属性数量。' },
  Progress: { value: '当前进度。省略时表示总进度未知。', max: '进度上限，默认为 100。' },
  Statistic: { value: '待展示的数值或文本。' },
  Flex: { align: '设置子元素在交叉轴上的对齐方式。' },
  Grid: { columns: '列数或 CSS 网格轨道定义，默认等分两列。' },
  ScrollArea: { orientation: '允许滚动的方向，默认纵向。' },
  Image: { fallback: '加载失败时尝试使用的备用图片地址。' },
  Skeleton: { style: '指定占位区域的宽度、高度与形状。' },
  Tag: { onClose: '提供该回调时显示关闭按钮，由调用方移除标签。' },
};

// Native DOM types include hundreds of events and unrelated attributes.
const native: Record<string, string[]> = {
  Button: ['disabled', 'type', 'onClick', 'form'],
  ButtonGroup: ['disabled', 'aria-label'],
  InputGroup: ['disabled', 'aria-label'],
  NativeSelect: [
    'defaultValue',
    'value',
    'onChange',
    'multiple',
    'disabled',
    'name',
    'size',
    'required',
  ],
  Label: ['htmlFor'],
  ScrollArea: ['tabIndex'],
  TextInput: ['name', 'placeholder', 'required', 'maxLength'],
  Textarea: ['name', 'placeholder', 'required', 'rows', 'maxLength'],
  PasswordInput: ['name', 'placeholder', 'required'],
  OtpInput: ['name', 'required'],
  NumberInput: ['name', 'placeholder', 'required'],
  FileInput: ['name', 'accept', 'multiple', 'disabled', 'required'],
  TagsInput: ['name', 'placeholder'],
  Switch: ['name', 'value', 'required'],
  Checkbox: ['name', 'value', 'required'],
  Slider: ['name', 'aria-label'],
  ColorPicker: ['name', 'aria-label'],
  TimeInput: ['name', 'required'],
  DateInput: ['name', 'required'],
  Combobox: ['placeholder', 'aria-label'],
  TreeSelect: ['name'],
  Cascader: ['name'],
};

function propType(checker: ts.TypeChecker, value: ts.Type) {
  const display = (type: ts.Type) =>
    checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
  // The same callback occurs in both controlled and uncontrolled options.
  if (value.isUnion()) {
    const variants = value.types.filter((type) => !(type.flags & ts.TypeFlags.Undefined));
    if (variants.length && variants.every((type) => type.getCallSignatures().length)) {
      const signatures = [...new Set(variants.map(display))];
      if (signatures.length === 1 && signatures[0]) return signatures[0];
      return signatures.map((sig) => `(${sig})`).join(' | ');
    }
  }
  return display(value).replace(/ \| undefined$/, '');
}

function describe(component: string, prop: string, needsName: boolean) {
  if (prop === 'step') {
    if (component.includes('Time')) return '时间步进，单位为秒。';
    if (component === 'Calendar' || component.startsWith('Date')) return '可选日期的步进天数。';
  }
  if (prop === 'aria-label' && needsName) return '可访问名称，和 aria-labelledby 至少提供一项。';
  return specific[component]?.[prop] ?? descriptions[prop];
}

export function generateApi(entries: readonly { name: string }[]): Record<string, ApiProp[]> {
  const sources = ['../../packages/react/src/index.ts', '../../registry/ui/index.ts'].map((path) =>
    fileURLToPath(new URL(path, import.meta.url)),
  );
  const program = ts.createProgram(sources, {
    strict: true,
    exactOptionalPropertyTypes: true,
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
    skipLibCheck: true,
    noEmit: true,
  });
  const checker = program.getTypeChecker();
  const components = new Map<string, ts.Symbol>();
  for (const path of sources) {
    const source = program.getSourceFile(path);
    const module = source && checker.getSymbolAtLocation(source);
    if (!module) throw new Error(`Cannot read API exports from ${path}`);
    for (const symbol of checker.getExportsOfModule(module)) components.set(symbol.name, symbol);
  }

  const api: Record<string, ApiProp[]> = {};
  const order = Object.keys(descriptions);
  const priority = (row: ApiProp) => (row.required ? -1 : order.indexOf(row.name));
  for (const { name } of entries) {
    const component = components.get(name) ?? components.get(`use${name}`);
    if (!component) throw new Error(`Missing component export for ${name}`);
    const signature = checker.getTypeOfSymbol(component).getCallSignatures()[0];
    const parameter = signature?.parameters[0];
    if (!parameter) throw new Error(`Missing props for ${name}`);
    const props = checker.getNonNullableType(checker.getTypeOfSymbol(parameter));
    const rows: ApiProp[] = [];
    const attributes = native[name] ?? [];
    const needsName =
      props.isUnion() &&
      props.types.some((branch) => {
        const label = branch.getProperty('aria-label');
        return label && !(label.flags & ts.SymbolFlags.Optional);
      });
    for (const prop of checker.getPropertiesOfType(props)) {
      const key = prop.name;
      const required = !(prop.flags & ts.SymbolFlags.Optional);
      const custom = prop.declarations?.some((d) => !d.getSourceFile().isDeclarationFile);
      if (
        !custom &&
        !required &&
        !attributes.includes(key) &&
        !['children', 'className', 'style', 'ref'].includes(key)
      )
        continue;
      const description = describe(name, key, needsName);
      if (!description) {
        if (required) throw new Error(`Missing description for ${name}.${key}`);
        continue;
      }
      let type = propType(checker, checker.getTypeOfSymbol(prop));
      if (type === 'undefined' || type === 'never') continue;
      if (name.endsWith('RangePicker')) type = type.replace(/\bRange\b/g, name.slice(0, -6));
      if (key === 'toast') type = 'UseToastReturn';
      if (type.includes('import(')) throw new Error(`Unresolved type in ${name}.${key}`);
      rows.push({ name: key, required, type, description });
    }
    if (!rows.length) throw new Error(`Missing documented props for ${name}`);
    api[name] = rows.sort((a, b) => priority(a) - priority(b));
  }
  return api;
}
