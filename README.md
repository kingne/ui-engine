# UI Engine

[官网](https://ui-engine.kingoldluck.chatgpt.site/) · [快速开始](https://ui-engine.kingoldluck.chatgpt.site/#guide) · [组件文档](https://ui-engine.kingoldluck.chatgpt.site/#overview) · [示例](https://ui-engine.kingoldluck.chatgpt.site/#playground) · [部署记录](https://github.com/kingne/ui-engine/actions/workflows/pages.yml)

React 19 组件库，包含无样式组件与 Hook、可复制的 Tailwind CSS v4 源码，以及可直接安装的 ESM 包。

## 使用 shadcn 添加组件

在 React 19、React DOM 19 和 Tailwind CSS v4 项目根目录中操作。如果还没有 `components.json`，先运行 `npx shadcn@latest init`。

**每个项目注册一次**。按 [shadcn 自定义 Registry 文档](https://ui.shadcn.com/docs/registry/getting-started) 将官网的条目地址模板写入 `components.json`。保留命令里的 `{name}`。

```sh
npx shadcn@latest registry add @ui-engine=https://ui-engine.kingoldluck.chatgpt.site/r/{name}.json
```

**之后按名称添加组件**。例如安装 Button。

```sh
npx shadcn@latest add @ui-engine/button
```

```tsx
import { Button } from '@/components/ui/ui-engine/button';

export function SaveButton() {
  return <Button type="submit">保存</Button>;
}
```

CLI 将源码和示例需要的文件写入 `aliases.ui` 下的 `ui-engine/`，按需安装 `@kingne/ui-engine-react`。自定义了别名时请调整示例导入。样式沿用项目的 shadcn 主题，组件会自动引入需要的动画 CSS。

注册完成后可以查询[组件目录](https://ui-engine.kingoldluck.chatgpt.site/r/registry.json)、查看条目或一次添加多个组件。安装前可用 `--dry-run` 预览文件变更。

```sh
npx shadcn@latest list @ui-engine
npx shadcn@latest search @ui-engine --query date
npx shadcn@latest view @ui-engine/date-picker
npx shadcn@latest add @ui-engine/dialog @ui-engine/date-time-range-picker
```

### 从 GitHub 直接安装

也可以直接读取仓库的 [registry.json](registry.json)。这种方式无需添加 `registries` 配置。

```sh
npx shadcn@latest list kingne/ui-engine
npx shadcn@latest search kingne/ui-engine --query date
npx shadcn@latest view kingne/ui-engine/date-picker
npx shadcn@latest add kingne/ui-engine/dialog kingne/ui-engine/date-time-range-picker
```

CLI 从仓库的默认分支读取源码。需要固定版本时可在组件地址后加 `#` 和完整提交 SHA，详见 [shadcn GitHub Registry](https://ui.shadcn.com/docs/registry/github)。

## 本地开发

开发组件、使用 AI 生成代码或评审改动前，请阅读 [架构设计与开发约束](ARCHITECTURE.md)，重点核对状态归属、同步通知、显式调度和资源清理。

```sh
bun install --frozen-lockfile
bun run dev
```

启动后在浏览器中打开终端给出的地址。首页提供主题色切换与交互示例。按 Ctrl K 或 ⌘ K 输入中英文名称，按 Enter 打开第一项，按 Esc 清空。

- 在 `#guide` 查看安装方法与服务端渲染说明，`#themes` 可直接调试并复制主题变量。
- 在 `#overview` 浏览 84 个组件和 Hook 文档条目，`#playground` 可集中查看使用示例。可直接访问 `#date-picker` 或 `#date-time-range-picker/api` 等地址。
- [官网](apps/playground/src/Home.tsx)和[组件文档](apps/playground/src/Docs.tsx)共用现有 Playground。[Vite 构建](apps/playground/vite.config.ts)将目录中的 TSX 代码编译成实际预览，同时从 TypeScript 声明提取主要 API。使用 `bun run build` 生成网站静态文件 `apps/playground/dist/`、Core、DOM、React 三个运行时包及独立的 shadcn Registry 包。

## 组件目录

**大列表用法**　当选项未变化时，尽量复用 `items` 和搜索用的 `filter` 函数。选项顺序、标签或禁用状态变化时传入新数组，例如 `items.map(item => item.value === key ? { ...item, disabled: true } : item)`。过滤函数只根据输入计算匹配结果，过滤规则变化时传入新函数。参见[选项、搜索和键盘导航](ARCHITECTURE.md#选项搜索和键盘导航)。

| 分类 | 组件与 Hook |
|---|---|
| 基础组件 | Button、Badge、Avatar、Card、Separator、Toggle、ButtonGroup、Kbd、Typography、ToggleGroup |
| 表单输入 | FormField、Switch、Checkbox、CheckboxGroup、RadioGroup、SegmentedControl、Rating、Slider、TextInput、Textarea、NumberInput、PasswordInput、OtpInput、FileInput、Select、CascadeSelect、Combobox、MultiSelect、TreeSelect、Cascader、Transfer、TagsInput、InputGroup、Label、NativeSelect、ColorPicker |
| 日期与时间 | DateInput、TimeInput、TimePicker、TimeRangePicker、Calendar、DatePicker、DateTimePicker、DateRangePicker、DateTimeRangePicker |
| 导航与数据 | Breadcrumb、Tabs、Steps、Collapsible、Accordion、Pagination、Tree、Table、useRowSelection、Carousel、Descriptions、Statistic、Timeline、Tag、Image |
| 浮层与菜单 | Dialog、AlertDialog、Drawer、Popover、Tooltip、DropdownMenu、Portal、Popconfirm |
| 状态与反馈 | Alert、Toast、Progress、Spinner、EmptyState、Skeleton、Result、Watermark |
| 布局与容器 | AspectRatio、Flex、Grid、ScrollArea、Item、Resizable |
| 开发与可视化 | CodeBlock、Command、LineChart |

## 安装到其他 React 19 项目

### 切换 Registry 来源或固定版本

官网地址跟随站点部署更新。需要固定 [Registry 包](https://www.npmjs.com/package/@kingne/ui-engine-registry) 版本时，首次注册可选用 jsDelivr 模板。

```sh
npx shadcn@latest registry add @ui-engine=https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.7/r/{name}.json
```

**已注册的项目**再次运行 `registry add` 会跳过同名来源。切换或升级时，直接修改 [components.json](https://ui.shadcn.com/docs/components-json#registries) 中的 `registries["@ui-engine"]`，保留其他配置。下面仅展示要合并的字段。

```json
{
  "registries": {
    "@ui-engine": "https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.7/r/{name}.json"
  }
}
```

临时安装单个组件时也可以直接指定 URL，无需改变现有来源。

```sh
npx shadcn@latest add https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.7/r/button.json
```

[固定版本的目录](https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@0.0.7/r/registry.json)覆盖组件和可选的 `animated-tabs-indicator`。自托管时在组件页展开“首次使用”，选择“当前站点”，详见[官网开发文档](apps/playground/README.md)。

### 通过 npm 使用预编译组件

在已经安装 React 19 和 React DOM 19 的项目中执行以下命令。[React 包](https://www.npmjs.com/package/@kingne/ui-engine-react)会自动安装同版本的 [Core](https://www.npmjs.com/package/@kingne/ui-engine-core) 和 [DOM](https://www.npmjs.com/package/@kingne/ui-engine-dom)。

```sh
npm install @kingne/ui-engine-react
```

<details>
<summary>使用仓库内的构建产物进行离线测试</summary>

在本仓库执行 `bun run build:lib`。将 `dist/` 中对应版本的三个 `kingne-ui-engine-*.tgz` 复制到应用的 `vendor/` 目录。

使用 npm 的应用在根目录执行以下命令。

```sh
npm install ./vendor/kingne-ui-engine-core-0.0.7.tgz ./vendor/kingne-ui-engine-dom-0.0.7.tgz ./vendor/kingne-ui-engine-react-0.0.7.tgz
```

使用 Bun 1.3.6 时，先将下面的 `overrides` 合并到应用的 `package.json`。这样 Bun 解析 React 包的传递依赖时，会使用同一组本地文件。

```json
{
  "overrides": {
    "@kingne/ui-engine-core": "file:./vendor/kingne-ui-engine-core-0.0.7.tgz",
    "@kingne/ui-engine-dom": "file:./vendor/kingne-ui-engine-dom-0.0.7.tgz"
  }
}
```

```sh
bun add ./vendor/kingne-ui-engine-core-0.0.7.tgz ./vendor/kingne-ui-engine-dom-0.0.7.tgz ./vendor/kingne-ui-engine-react-0.0.7.tgz
```

</details>

在应用入口引入一次预编译样式，即可使用带样式组件。CSS 包含 Tailwind Preflight 全局基础重置。需要深色主题时，在 `html` 添加 `dark` 类，挂到 `body` 的浮层也能继承变量。

```tsx
import '@kingne/ui-engine-react/styles.css';
import { Button, DatePicker } from '@kingne/ui-engine-react/ui';

export default function Booking() {
  return (
    <form>
      <DatePicker label="到访日期" name="visit" />
      <Button type="submit">确认预约</Button>
    </form>
  );
}
```

| 入口 | 用途 |
|---|---|
| `@kingne/ui-engine-core` | 在 React 内外使用 Field、AsyncField 和 subscribeAll |
| `@kingne/ui-engine-dom` | 原生 DOM 定位与测量 |
| `@kingne/ui-engine-react` | Hook、Portal、无样式组件和可自由组合的部件 |
| `@kingne/ui-engine-react/ui` | 预设样式组件，复用同一份 Registry 源码 |
| `@kingne/ui-engine-react/styles.css` | 主题、组件样式和默认动画 |

要完全控制样式，可以只导入无样式入口，或将 [Registry 组件](registry/ui) 连同它引用的本地文件复制到应用，用自身的 Tailwind CSS v4 构建流程引入 [主题](registry/styles/theme.css) 和 [动画](registry/styles/animations.css)。工作区开发入口也使用这个流程，安装包已编译好 CSS。

## 基础组件与反馈

- `Button` 默认是普通按钮，提交时显式传 `type="submit"`。`loading` 同时设置禁用与忙碌状态。`Avatar` 在图片缺失或加载失败时展示 `fallback` 或姓名首字，装饰性头像传 `alt=""`。
- `Breadcrumb` 按 `items` 顺序显示链接，最后一项标记当前页。纯展示部件 `Badge`、`Card`、`CardHeader`、`CardContent`、`CardFooter`、`Separator` 和 `Skeleton` 直接从 `@kingne/ui-engine-react/ui` 导入。
- `Alert` 默认使用 `status`，紧急信息可传 `role="alert"`。`Spinner` 和 `Progress` 需要 `aria-label` 或 `aria-labelledby`。`Progress` 的范围默认是 0 到 100，省略 `value` 显示进度未知的状态。

### Toast

每次 `useToast()` 创建独立队列。`show(message, duration)` 返回 ID，默认显示 5000 毫秒，传 0 时常驻。用 `dismiss(id)` 移除一条，`clear()` 清空当前队列。每个挂载的 `ToastItem` 管理自己的计时器。悬停或聚焦期间暂停，移开后继续剩余时长。关闭按钮支持 Escape。

```tsx
'use client';

import { Portal, useToast } from '@kingne/ui-engine-react';
import { Button, Toast } from '@kingne/ui-engine-react/ui';

export function SaveNotice() {
  const toast = useToast();
  return (
    <>
      <Button onClick={() => toast.show('已保存')}>保存</Button>
      <Portal><Toast toast={toast} /></Portal>
    </>
  );
}
```

在 Playground 的“快速开始”或“全部示例”末尾可以查看两个独立 Field 的渲染记录。异步查询在本地模拟，输入 `slow` 测试超时，输入 `error` 测试失败。

## 在组件内外共享 Field

局部状态可以用 `useFieldState(false)` 创建。需要让普通 TypeScript 和 React 共享状态时，在组件外创建一次 Field，两边导入同一个实例即可。Playground 的“组件外共享状态”示例用两个按钮演示双向更新。

```ts
// mute.ts
import { Field } from '@kingne/ui-engine-core';

export const muted = new Field(false);

export function toggleMute() {
  muted.update((value) => !value);
}
```

普通 TypeScript 可以在 React 挂载前读写和订阅。

```ts
import { muted, toggleMute } from './mute';

const unsubscribe = muted.subscribe(() => {
  console.log('静音', muted.get());
});

toggleMute(); // true
muted.set(false); // false
unsubscribe();
```

React 组件通过 `useField` 订阅同一个实例，外部调用 `toggleMute()` 也会更新按钮。

```tsx
import { Toggle, useField } from '@kingne/ui-engine-react';
import { muted } from './mute';

function MuteButton() {
  const pressed = useField(muted);
  return <Toggle pressed={pressed} onPressedChange={(next) => muted.set(next)}>静音</Toggle>;
}
```

查看 [状态模块](apps/playground/src/mute.ts)、[原生 DOM 绑定](apps/playground/src/bind-mute-button.ts) 和 [React 示例](apps/playground/src/SharedField.tsx)。组件卸载时只移除自己的订阅，共享状态继续保留。示例使用浏览器模块单例。服务端渲染涉及用户数据时，应为每个请求单独创建实例。

## 等多个 Field 都变化后再执行回调

`subscribeAll` 只控制组合回调。每个 Field 仍然同步通知自己的订阅者。每轮中，每个不同的来源都至少通知一次后，按注册时的输入顺序读取最新值，并将它们作为独立参数同步传给回调。回调可以只接收前几个参数，也可以不声明参数。

```ts
import { Field, subscribeAll } from '@kingne/ui-engine-core';

const x = new Field(0);
const y = new Field(0);
const unsubscribe = subscribeAll([x, y], (currentX, currentY) => {
  console.log(currentX, currentY);
});

x.set(1);
x.set(2);
y.set(0); // 同值写入不产生通知
y.set(3); // 输出 2 3，下一轮重新等待 x 和 y
unsubscribe();
```

同一个来源只订阅一次，重复位置会保留。例如 `[x, y, x]` 对应三个参数。空列表不会触发回调。每次调用独立计数，可以重复退订。组合订阅不提供跨 Field 的原子更新，也不校验各次变化是否来自同一个业务请求。

每轮完成后先清空记录，再逐项调用 `get()`，即使回调不声明参数也会读取。对象值按引用传递。若读取或回调抛错，异常会同步传给调用方，下一轮重新等待所有来源。

## Toggle

```tsx
import { Toggle, useToggle } from '@kingne/ui-engine-react';

function Toolbar() {
  const pin = useToggle();
  return (
    <>
      <Toggle defaultPressed>加粗</Toggle>
      <button {...pin.attributes} onClick={pin.toggle}>置顶</button>
    </>
  );
}
```

受控用法为 `<Toggle pressed={value} onPressedChange={setValue}>收藏</Toggle>`。父组件决定是否接受请求。挂载期间保持同一种控制模式。原生按钮默认使用 `type="button"`，在 `onClick` 中调用 `preventDefault()` 可以阻止切换。

## FormField、TimeInput 与 FileInput

`FormField` 用稳定 ID 关联标签、说明和错误信息。把回调参数传给需要标注的控件。指定 `controlId` 可沿用已有的控件 ID。`error` 会设置 `aria-invalid` 并关联错误文案，业务校验与提交由表单处理。

```tsx
'use client';

import { Button, FileInput, FormField, TimeInput } from '@kingne/ui-engine-react/ui';

export function Meeting() {
  return (
    <form onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      console.log(data.get('start'), data.getAll('files'));
    }}>
      <FormField label="开始时间" description="每 15 分钟一个时段。" required>
        {control => (
          <TimeInput {...control} name="start" min="09:00" max="18:00"
            step={900} defaultValue="09:30" />
        )}
      </FormField>
      <FormField label="附件">
        {control => <FileInput {...control} name="files" multiple accept="image/*,.pdf" clearable />}
      </FormField>
      <Button type="submit">查看提交值</Button>
      <Button type="reset">重置</Button>
    </form>
  );
}
```

- `TimeInput` 和 `useTimeInput` 使用本地时刻字符串 `HH:mm` 或 `HH:mm:ss`，秒后可带 1 到 3 位小数。空字符串表示未填。支持 `value` 与 `onValueChange` 受控，或 `defaultValue` 初始化。步长按秒计算，默认 60，也支持 `"any"`。范围和步进交给原生输入框校验，`min="22:00" max="06:00"` 表示跨午夜。
- `FileInput` 使用浏览器持有的文件列表，支持原生 `required`、`multiple`、`accept` 和 `form`，不接受 `value` 或 `defaultValue`。原生 `onChange` 先执行，未取消时向 `onFilesChange` 传递文件数组快照。取消回调不会回滚浏览器的文件选择。内置清空按钮清除文件并通知空数组，原生重置不发送选择事件。若另存了预览数据，可在表单的 `onReset` 里同步清空。
- 示例只读取本地数据。选择文件不会自动上传。参见 [表单示例](apps/playground/src/FormExamples.tsx) 和 [交互测试](tests/form-controls.test.tsx)。

## Switch

[Switch](packages/react/src/switch/switch.tsx) 渲染原生 `<input type="checkbox" role="switch">`，通过 `checked` 表达开关状态。用关联的 `label` 或 `aria-label` 提供稳定的可访问名称。支持 `ref`、`name`、`value`、`required` 和 `form`。在 `onClick` 或 `onChange` 中调用 `preventDefault()` 可以取消变更。

```tsx
import { Switch, useField, useFieldState } from '@kingne/ui-engine-react';

function Preferences() {
  const reminders = useFieldState(false);
  const checked = useField(reminders);
  return (
    <form>
      <label>每周摘要 <Switch name="digest" value="weekly" defaultChecked /></label>
      <label>
        日程提醒
        <Switch name="reminders" checked={checked} onCheckedChange={(next) => reminders.set(next)} />
      </label>
      <button type="reset">重置表单</button>
    </form>
  );
}
```

开启且未禁用的具名开关参与提交，省略 `value` 时值为 `on`。表单重置时非受控开关恢复挂载时的 `defaultChecked`，受控开关保留父级提交的 `checked`。重置不会触发 `onCheckedChange`。挂载期间不能切换控制模式。

自定义控件可用 [useSwitch](packages/react/src/switch/use-switch.ts) 取得 `checked`、`disabled`、`toggle`、`check`、`uncheck`、`reset` 和无事件的 `attributes`。例如 `<input {...state.attributes} onChange={state.toggle} aria-label="提醒" />`。使用 Hook 自行绑定事件时，表单重置也由调用方处理。

## Checkbox

[Checkbox](packages/react/src/checkbox/checkbox.tsx) 渲染原生 `<input type="checkbox">`。用 `checked` 或 `defaultChecked` 传入 `true`、`false` 或 `'indeterminate'`。点击标签或按空格时，半选和未选中都会请求选中，选中则请求取消。受控的全选框可以直接根据已选数量计算三态。

```tsx
import { Checkbox, type CheckboxState } from '@kingne/ui-engine-react';
import { useState } from 'react';

function ExportOptions() {
  const [images, setImages] = useState<CheckboxState>('indeterminate');
  return (
    <form>
      <label htmlFor="body">正文</label>
      <Checkbox id="body" name="include" value="text" defaultChecked />
      <label htmlFor="images">图片</label>
      <Checkbox id="images" name="include" value="images" checked={images} onCheckedChange={setImages} />
      <button type="reset">重置非受控选项</button>
    </form>
  );
}
```

- **表单。** 只有选中、可用且有 `name` 的复选框参与提交。省略 `value` 时提交 `on`。半选时原生 `checked` 为 `false`，不满足 `required`。支持 `form` 关联外部表单。重置会恢复非受控组件挂载时的默认值，包括半选。受控组件保留父级提交的状态，父级也可在 `onReset` 中自行更新。重置不会触发 `onCheckedChange`。
- **状态与事件。** 受控模式需要同时传入 `checked` 和 `onCheckedChange`。挂载期间不能切换控制模式。在 `onClick` 或 `onChange` 中调用 `preventDefault()` 可取消变更。父级拒绝半选到选中的请求时，输入框保留半选。
- **SSR 与水合。** 服务端输出 `data-indeterminate`，[Registry](registry/ui/checkbox.tsx) 用它显示横线。原生 `indeterminate` 是 DOM 属性，客户端提交后在绘制前同步。通过 `ref` 可访问原生输入框。
- **自定义。** [useCheckbox](packages/react/src/checkbox/use-checkbox.ts) 提供 `checked`、`indeterminate`、`disabled`、`attributes` 和 `check()`、`uncheck()`、`toggle()`、`setIndeterminate()`、`reset()`。只用 Hook 时，调用方负责绑定事件、同步原生半选属性和处理表单重置。参见 [Playground](apps/playground/src/CheckboxExamples.tsx) 和[测试](tests/checkbox.test.tsx)。

## CheckboxGroup

[CheckboxGroup](packages/react/src/checkbox-group/checkbox-group.tsx) 用一个数组管理整组选择，渲染原生 `fieldset`、`legend` 和带标签的 Checkbox。每项使用唯一的字符串 `value`。提供 `selectAllLabel` 时显示全选框。

```tsx
import {
  CheckboxGroup, CheckboxGroupAll, CheckboxGroupItem, CheckboxGroupRoot, useCheckboxGroup,
} from '@kingne/ui-engine-react';
import { useState } from 'react';

const items = [
  { value: 'mail', label: '邮件' },
  { value: 'push', label: '应用推送' },
  { value: 'sms', label: '短信', disabled: true },
];

function Channels() {
  return (
    <CheckboxGroup legend="通知渠道" name="channel" items={items}
      defaultValue={['mail']} selectAllLabel="全选可用渠道" />
  );
}

function CustomChannels() {
  const [value, setValue] = useState(['mail']);
  const group = useCheckboxGroup({ items, name: 'channel', value, onValueChange: setValue });
  return (
    <CheckboxGroupRoot group={group} legend="通知渠道">
      <label><CheckboxGroupAll group={group} /> 全选</label>
      {items.map((item) => (
        <label key={item.value}>
          <CheckboxGroupItem group={group} value={item.value} /> {item.label}
        </label>
      ))}
    </CheckboxGroupRoot>
  );
}
```

- **选择。** `defaultValue` 在挂载时初始化。传入 `value` 和 `onValueChange` 后，父级决定是否接受更新。回调按 `items` 顺序返回选中值。全选和清空各提交一次变更，选中集合没变时跳过回调。
- **禁用与半选。** 全选框只统计可用项。没有可用项时，全选框禁用。单项禁用后保留原选择，批量操作跳过它。非受控模式会移除列表中已不存在的选中值。
- **表单。** 使用 `new FormData(form).getAll('channel')` 读取同名选项。全选框、禁用项和未选中项不提交。支持 `form` 关联外部表单。重置时非受控组恢复初始选择，受控组保留父级值，均不触发变更回调。
- **自定义。** [useCheckboxGroup](packages/react/src/checkbox-group/use-checkbox-group.ts) 提供 `value`、`allChecked`、`isChecked`、`isDisabled`、`toggle`、`setChecked`、`selectAll`、`clearAll` 和 `reset`。自由组合时显式传入同一份 `group`。只使用 Hook 时自行绑定表单重置。参见 [Registry](registry/ui/checkbox-group.tsx)、[Playground](apps/playground/src/CheckboxGroupExamples.tsx) 和[测试](tests/checkbox-group.test.tsx)。

## RadioGroup

[RadioGroup](packages/react/src/radio-group/radio-group.tsx) 用原生 `fieldset`、`legend` 和带标签的 `input[type="radio"]` 表达单选。每个选项使用唯一的字符串 `value`。自定义布局时，把同一份 `group` 显式传给根组件和每个选项，并按 `items` 顺序渲染。

```tsx
import { RadioGroup, RadioGroupRoot, RadioGroupItem, useRadioGroup } from '@kingne/ui-engine-react';
import { useState } from 'react';

const items = [
  { value: 'standard', label: '标准配送' },
  { value: 'same-day', label: '当日达', disabled: true },
  { value: 'express', label: '加急配送' },
];

function Delivery() {
  return (
    <form>
      <RadioGroup items={items} legend="配送方式" name="delivery" defaultValue="standard" required />
      <button type="reset">重置</button>
    </form>
  );
}

function CustomDelivery() {
  const [value, setValue] = useState<string | null>(null);
  const group = useRadioGroup({ items, name: 'delivery', value, onValueChange: setValue });
  return (
    <RadioGroupRoot group={group} legend="配送方式">
      {items.map((item) => (
        <label key={item.value}>
          <RadioGroupItem group={group} value={item.value} /> {item.label}
        </label>
      ))}
    </RadioGroupRoot>
  );
}
```

- **状态**　非受控模式只在挂载时读取 `defaultValue`，省略时不预选。受控模式传 `value` 和 `onValueChange`，用 `null` 清空。父组件可以拒绝选择请求。选项被移除或禁用后，非受控组清除该选择，受控组只显示当前可用的值。
- **键盘**　Tab 进入已选项，未选时进入首个可用项。空格选中当前项。方向键循环移动并请求选中，跳过禁用项，RTL 下左右互换。Home 和 End 跳到首尾可用项。
- **表单**　同一表单内的独立单选组应使用不同的 `name`。只有具名且已选中的可用项参与提交。`form` 可关联外部表单，`required` 使用原生校验。重置后非受控组恢复初始可用值，受控组保留当前值，均不触发 `onValueChange`。
- **自定义**　只使用 [useRadioGroup](packages/react/src/radio-group/use-radio-group.ts) 时，可通过 `value`、`select`、`targetForKey`、`getItemAttributes` 和 `reset` 自行绑定交互、焦点和重置。参见 [Registry](registry/ui/radio-group.tsx)、[Playground](apps/playground/src/RadioGroupExamples.tsx) 和[测试](tests/radio-group.test.tsx)。

## SegmentedControl 与 Rating

`SegmentedControl` 在 [Registry](registry/ui/segmented-control.tsx) 中复用 RadioGroup，适合从几个选项中选择一个值。它沿用方向键、Home、End、禁用项跳过和表单重置逻辑。需要切换关联内容面板时可以使用 Tabs。

`Rating` 使用 `number | null`。默认 5 星，`max` 为 1 到 10 的整数，`null` 表示未选。受控时传入 `value` 和 `onValueChange`，原生表单提交评分字符串。可用 `getLabel` 自定义无障碍名称，也可以用 `useRating`、`RadioGroupRoot` 和 `RatingItem` 替换评分图标。

```tsx
import { Rating, SegmentedControl } from '@kingne/ui-engine-react/ui';

export function Feedback() {
  return (
    <>
      <SegmentedControl legend="服务方式" name="channel" defaultValue="online"
        items={[{ value: 'online', label: '线上' }, { value: 'store', label: '门店' }]} />
      <Rating legend="服务体验" name="score" defaultValue={4} required />
    </>
  );
}
```

## Slider

[Slider](packages/react/src/slider/slider.tsx) 使用原生 `input[type="range"]`。拖动滑块、点击轨道和键盘操作共用浏览器的输入事件。用 `label` 或 `aria-label` 提供可访问名称，需要说明单位时可提供 `aria-valuetext`。

```tsx
import { Slider, useField, useFieldState } from '@kingne/ui-engine-react';

function Playback() {
  return (
    <form>
      <label htmlFor="speed">播放速度</label>
      <Slider id="speed" name="speed" min={0.5} max={2} step={0.25} defaultValue={1} />
      <button type="reset">重置</button>
    </form>
  );
}

function FontSize() {
  const size = useFieldState(18);
  const value = useField(size);
  return (
    <Slider aria-label="字号" aria-valuetext={`${value} 像素`}
      min={12} max={32} step={2} value={value} onValueChange={next => size.set(next)} />
  );
}
```

- **范围与步进**　默认 `min=0`、`max=100`、`step=1`。上下限必须有限且满足 `min <= max`，步长必须为正的有限数。省略初值时取中点。数值按 `min` 起算吸附到最近的合法步长，正好居中时取较大值。例如 `min=2`、`max=10`、`step=3` 时可选 2、5、8。
- **状态与事件**　非受控模式在挂载时读取 `defaultValue`，受控模式由 `value` 和 `onValueChange` 共同使用。原生输入先交给 `onChange`，调用 `preventDefault()` 可取消本次变更。拖拽中每次有效变化都会传出数值。禁用、同值、调整范围和重置均不触发数值回调。
- **键盘与表单**　方向键按步长调整，Home 和 End 跳至首尾可用值。设置 `name` 后以数值字符串提交，可通过 `form` 关联外部表单。禁用项不提交。重置时，非受控项按当前范围恢复初始值，受控项保持父级传入值。
- **纯 Hook**　[useSlider](packages/react/src/slider/use-slider.ts) 提供 `value`、`attributes`、`setValue`、`increment`、`decrement` 和 `reset`。自定义时自行绑定事件和表单重置。参见 [Registry](registry/ui/slider.tsx)、[Playground](apps/playground/src/SliderExamples.tsx) 和[测试](tests/slider.test.tsx)。

## NumberInput

[NumberInput](packages/react/src/number-input/number-input.tsx) 使用原生 `input[type="number"]`。空值用 `null` 表示，数字 0 会正常显示和提交。未指定初值时输入框为空。

```tsx
import { NumberInput, useField, useFieldState } from '@kingne/ui-engine-react';

function PrintForm() {
  return (
    <form>
      <label htmlFor="copies">打印份数</label>
      <NumberInput id="copies" name="copies" min={1} max={99} defaultValue={3} required />
      <button type="reset">重置</button>
    </form>
  );
}

function Temperature() {
  const temperature = useFieldState<number | null>(null);
  const value = useField(temperature);
  return (
    <NumberInput aria-label="温度（摄氏度）" min={-40} max={80} step={0.5}
      value={value} onValueChange={next => temperature.set(next)} />
  );
}
```

- **数值和校验**　默认 `min=0`、`step=1`，上限可选。步长可传正数或 `"any"`。手动输入时保留越界或不符合步长的数值，让浏览器在提交时校验。需要根据合法性处理数据时可读取 `event.currentTarget.validity`。
- **受控与非受控**　受控时传 `value` 和 `onValueChange`，父级决定是否接受请求。非受控时挂载只读取一次 `defaultValue`。调用方的 `onChange` 先执行，可用 `preventDefault()` 取消本次变更。
- **表单**　设置 `name` 后提交字符串，空值提交空字符串。`required` 可阻止空值提交。`readOnly` 仍参与提交，`disabled` 不参与。可用 `form` 关联外部表单。重置时非受控项恢复初始值，受控项保持当前值，均不触发数值回调。
- **纯 Hook**　[useNumberInput](packages/react/src/number-input/use-number-input.ts) 提供 `value`、`attributes`、`setValue`、`clear` 和 `reset`，调用方自行绑定输入和表单事件。参见 [Registry](registry/ui/number-input.tsx)、[Playground](apps/playground/src/NumberInputExamples.tsx) 和[测试](tests/number-input.test.tsx)。

## DateInput

[DateInput](packages/react/src/date-input/date-input.tsx) 使用原生 `input[type="date"]`。日期值和表单提交值采用 `YYYY-MM-DD` 字符串，清空后为 `''`。日期选择器和显示格式由浏览器及系统区域设置决定。

```tsx
import { DateInput, useField, useFieldState } from '@kingne/ui-engine-react';

function Workshop() {
  return (
    <DateInput aria-label="预约日期" name="workshop" required
      min="2027-03-03" max="2027-03-31" step={7} defaultValue="2027-03-10" />
  );
}

function Departure() {
  const date = useFieldState('');
  const value = useField(date);
  return (
    <DateInput aria-label="出发日期" value={value} onValueChange={(next) => date.set(next)} />
  );
}
```

- **日期与范围**　支持 `0001-01-01` 至 `9999-12-31`。配置不存在的日期或倒置的范围会抛出错误。步长 `step` 以 `min` 为起点，接受正整数天数或 `'any'`，默认 1 天。上例从 3 月 3 日起每隔 7 天可选。超出范围或不符合步长的日期保留在输入框中，由原生校验阻止提交。
- **状态与表单**　`defaultValue` 只在挂载时初始化。受控模式下 `value` 和 `onValueChange` 一起使用，`onChange` 可调用 `preventDefault()` 取消变更。表单重置恢复非受控初值，受控值由父组件决定。`readOnly` 保留提交值，`disabled` 排除提交值。
- **纯 Hook**　[useDateInput](packages/react/src/date-input/use-date-input.ts) 返回 `value`、`attributes`、`setValue()`、`clear()` 和 `reset()` 等。调用 `setValue()` 时会忽略不存在的日期和同值写入。使用纯 Hook 时请显式绑定输入及重置事件。参见 [Registry](registry/ui/date-input.tsx)、[Playground](apps/playground/src/DateInputExamples.tsx) 和[测试](tests/date-input.test.tsx)。

## TimePicker

[TimePicker](packages/react/src/time-picker/time-picker.tsx) 在浮层中分列选择小时、分钟和秒。用 `label` 为触发器和浮层命名。沿用 [TimeInput](#formfieldtimeinput-与-fileinput) 的 24 小时本地时间，使用 `HH:mm` 或 `HH:mm:ss`，空字符串表示未选。

```tsx
import { TimePicker } from '@kingne/ui-engine-react/ui';

export function NightShuttle() {
  return (
    <TimePicker
      label="发车时间" name="departure"
      defaultValue="23:30" min="22:00" max="02:00" step={900}
      isTimeDisabled={time => time < '00:30'}
    />
  );
}
```

- **确认和取消**　非受控用法传 `defaultValue`，受控用法传 `value` 和 `onValueChange`。打开时优先定位到已确认时间，没有可用的当前值时从下界寻找第一个可用时刻。调整列只更新草稿，按 Enter 或点击确定提交，清空提交空字符串。按 Esc 或点击浮层外部关闭时取消草稿。可独立使用 `open` 和 `onOpenChange` 控制浮层，或传 `defaultOpen`。
- **秒与步进**　例如 `<TimePicker label="播出时间" showSeconds step={5} defaultValue="08:30:15" />`。时间值或上下界含秒、步长不是整分钟或传入 `step="any"` 时会自动显示秒列。可用 `showSeconds` 显式指定。步长从 `min` 开始按秒计算，支持正整数和 `"any"`，默认和 `"any"` 均按当前精度逐分钟或逐秒选择。需要小数秒时可用 TimeInput。
- **可选范围**　`min`、`max` 包含边界，`min > max` 表示跨午夜。列中省略不符合步长的数字，`isTimeDisabled(time)` 对完整时刻生效。只要某小时或分钟内还有可用时刻，就可以进入这一列的对应选项。切换时尽量保留较小单位，原组合不可用时取该选项下首个可用时刻。所有时刻都不可用时禁用确认。
- **键盘**　左右键切换列，上下键跳过禁用项，Home 和 End 定位到当前列首个或末个可选值。关闭后焦点返回触发器。可用 Tab 访问清空和确定按钮。
- **表单与水合**　传 `name` 时用隐藏字段提交已确认的字符串，可用 `form` 关联外部表单。只读时仍提交，禁用时不提交。重置会清除草稿并恢复非受控初值。服务端输出触发器和表单字段，水合后 Portal 挂载到 `document.body` 或传入的 `container`。
- **自由组合**　把 [useTimePicker](packages/react/src/time-picker/use-time-picker.ts) 的返回值作为 `picker` 传给 `TimePickerTrigger` 和 `TimePickerContent`，在调用处显式包裹 Portal。自定义面板可用 `TimePickerColumn`，也可通过 `getOptions(unit)`、`select(unit, number)`、`move(unit, key)`、`confirm()`、`clear()` 和 `reset()` 自行绑定事件。参见 [Playground](apps/playground/src/TimePickerExamples.tsx)、[Registry](registry/ui/time-picker.tsx) 和[测试](tests/time-picker.test.tsx)。

## TimeRangePicker

[TimeRangePicker](packages/react/src/time-range-picker/time-range-picker.tsx) 在同一个浮层内编辑开始和结束时间。值为 `readonly [start: string, end: string]` 或 `null`，使用与 [TimePicker](#timepicker) 一致的本地时间格式。结束早于开始表示次日，例如 `['23:30', '00:45']` 表示 1 小时 15 分钟。起止相等时长为零。

```tsx
import { TimeRangePicker } from '@kingne/ui-engine-react/ui';

export function NightShift() {
  return (
    <TimeRangePicker
      label="值班时段"
      name="shift"
      defaultValue={['23:30', '00:45']}
      min="22:00"
      max="02:00"
      step={900}
      isTimeDisabled={time => time === '01:15'}
    />
  );
}
```

- **编辑和提交**　非受控使用 `defaultValue`，受控传 `value` 和 `onValueChange`。空值打开时，两个端点从首个可选时刻开始。选列只改草稿，点击确定一次提交整个范围，清空提交 `null`。Esc 或点击外部关闭后放弃草稿。浮层可通过 `open` 和 `onOpenChange` 独立控制。
- **步进和禁用**　`min` 与 `max` 包含边界，`min > max` 表示可选窗口跨午夜。步长 `step` 以秒为单位，每天以 `min` 为基准。支持 `HH:mm`、`HH:mm:ss` 和 `showSeconds`。范围须在同一可选窗口内，两端及中间的每个步进点都要通过 `isTimeDisabled` 检查。示例中 `23:30` 到次日 `01:30` 会跨过禁用的 `01:15`，面板提示调整时段并禁用确定。
- **键盘**　点击开始或结束按钮切换编辑端。左右键切换时分秒列，上下键跳过禁用值，Home 和 End 定位到首末可选项。编辑开始时间时按 Enter 转到结束时间的小时列，再按 Enter 确认。
- **表单与水合**　有值时通过两个同名隐藏字段按起止顺序提交，用 `formData.getAll('shift')` 读取。空值或禁用时不提交，`readOnly` 仍可查看和提交。重置丢弃草稿并恢复非受控初值。SSR 输出触发器和表单字段，水合后 Portal 将浮层挂载到 `document.body` 或指定的 `container`。
- **自由组合**　将 [useTimeRangePicker](packages/react/src/time-range-picker/use-time-range-picker.ts) 的返回值作为 `picker` 传给 `TimeRangePickerTrigger` 和 `TimeRangePickerContent`，在调用处显式包裹 Portal。可复用 `TimePickerColumn` 编辑当前端，调用 `setActive('end')` 切换，或用 `canSelectRange` 检查候选时段、`selectRange` 直接提交。参见 [Registry](registry/ui/time-range-picker.tsx)、[Playground](apps/playground/src/TimeRangePickerExamples.tsx) 和[测试](tests/time-range-picker.test.tsx)。

## Calendar 与 DatePicker

`Calendar` 直接展示月历，`DatePicker` 用 Popover 和 Portal 打开同一套月历。日期值沿用 [DateInput](#dateinput) 的 `YYYY-MM-DD`，空字符串表示未选。月份使用 `YYYY-MM`。通过 `value` 与 `onValueChange` 受控，或通过 `defaultValue` 给出非受控初值。浮层可独立使用 `open` 与 `onOpenChange` 或 `defaultOpen`。

```tsx
'use client';

import { useState } from 'react';
import { Calendar, DatePicker } from '@kingne/ui-engine-react/ui';

export function Schedule() {
  const [day, setDay] = useState('2028-02-29');
  return (
    <>
      <Calendar value={day} onValueChange={setDay} weekStartsOn={1} />
      <DatePicker label="到访日期" name="visit" value={day} onValueChange={setDay} />
    </>
  );
}
```

- `min`、`max`、按天计的 `step` 与 `isDateDisabled(day)` 决定可选日期。步长从 `min` 计算，默认下界是 `0001-01-01`。周起点可设为周一（1，默认）或周日（0）。
- 方向键移动一天或一周，Home 和 End 移到周首或周末。Page Up 和 Page Down 翻月，同时按 Shift 切换年份。移动焦点保持选中值，Enter 或空格确认，Esc 关闭浮层并返回触发器。
- 指定 `name` 时，DatePicker 用隐藏字段提交日期，支持 `form` 指向外部表单。非受控重置恢复初值，受控重置由父组件处理。若需要原生日期输入和浏览器约束校验，请使用 DateInput。
- 服务端按选中值、`defaultMonth`、`today` 的优先顺序确定月份。三者都为空时，水合后才读取浏览器本地日期。跨时区的首屏需要固定月份时可显式传 `today` 或 `defaultMonth`。
- 自定义布局可用 `useCalendar` 将 `calendar` 传给 `CalendarHeader`、`CalendarGrid`、`CalendarDay`。使用 `useDatePicker` 时把同一个 `picker` 传给 `DatePickerTrigger` 和 `DatePickerContent`，再自行选择 Portal 容器。参见 [示例](apps/playground/src/examples.tsx) 和 [测试](tests/calendar.test.tsx)。

## DateTimePicker

[DateTimePicker](packages/react/src/date-time-picker/date-time-picker.tsx) 在同一个浮层里先选日期，再用 [TimePicker](#timepicker) 的时分秒列选时间。值为本地时间字符串 `YYYY-MM-DDTHH:mm` 或 `YYYY-MM-DDTHH:mm:ss`，空字符串表示未选。触发器用空格分隔日期和时间，回调和表单保留 `T`，不进行时区转换。

```tsx
import { DateTimePicker } from '@kingne/ui-engine-react/ui';

export function MuseumVisit() {
  return (
    <DateTimePicker
      label="预约时间"
      name="appointment"
      defaultValue="2028-02-28T10:00"
      min="2028-02-21"
      max="2028-03-03"
      minTime="09:00"
      maxTime="17:00"
      step={900}
      isDateDisabled={day => day === '2028-02-27'}
      isTimeDisabled={(time, day) => day === '2028-02-29' && time === '10:15'}
    />
  );
}
```

- **状态和提交**　用 `defaultValue` 初始化非受控值，或用 `value` 和 `onValueChange` 受控。可通过 `open` 和 `onOpenChange` 独立控制浮层。编辑时触发器和表单保留已确认值，确认后一次提交完整日期时间。清空提交 `''`。Esc 或点击外部关闭会放弃草稿。
- **日期和时段**　`min`、`max` 可传日期或完整本地日期时间，包含边界。传日期时当天整天有效。每天再应用 `minTime`、`maxTime` 和 `isTimeDisabled(time, day)`。例如每日 22:00 至 02:00 允许所选自然日的凌晨和夜间时段。换日优先保留原时间，不可用时定位到当天首个可选时刻。全天无可选时刻时会提示更换日期并禁止确认。
- **步进与精度**　`step` 单位为秒，每天从 `minTime` 或默认的 00:00 开始计算。首日和末日的额外限制只裁剪可选范围。例如 09:00 起每 15 分钟一场，首日下界为 09:17 时，最早可选 09:30。秒列推断和 `showSeconds` 沿用 TimePicker 的规则。
- **键盘**　日历支持方向键、Home、End 和 PageUp、PageDown，按住 Shift 翻年。按 Enter 选择日期后焦点进入小时列。左右键换列，上下键跳过禁用值，Enter 确认。通过顶部按钮可以返回日期或切换到时间。
- **表单与水合**　传入 `name` 后用一个隐藏字段提交，可用 `form` 关联外部表单。只读时保留提交值，禁用时不提交。重置放弃草稿并恢复非受控初值。SSR 输出触发器和表单字段，水合后浮层挂载到 `document.body` 或指定的 `container`。
- **自由组合**　把 [useDateTimePicker](packages/react/src/date-time-picker/use-date-time-picker.ts) 的返回值作为 `picker` 传给 `DateTimePickerTrigger` 和 `DateTimePickerContent`，用 Portal 显式指定挂载位置。也可以用 `picker.calendar` 组合 `CalendarHeader` 和 `CalendarGrid`，把 `picker` 传给 `TimePickerColumn`，自行绑定 `showDate()`、`showTime()`、`confirm()` 和 `clear()`。参见 [Registry](registry/ui/date-time-picker.tsx)、[Playground](apps/playground/src/DateTimePickerExamples.tsx) 和[测试](tests/date-time-picker.test.tsx)。

## DateRangePicker

[DateRangePicker](packages/react/src/date-range-picker/date-range-picker.tsx) 在一个月历中选择包含首尾两天的日期范围。用 `label` 为触发器和浮层命名。类型 `DateRange` 是按日期升序排列的只读元组 `[start, end]`，每个日期使用 `YYYY-MM-DD`，空值用 `null` 表示。

```tsx
import { useState } from 'react';
import type { DateRange } from '@kingne/ui-engine-react';
import { DateRangePicker } from '@kingne/ui-engine-react/ui';

function Booking() {
  const [range, setRange] = useState<DateRange | null>(null);
  return (
    <DateRangePicker
      label="场地档期" name="booking"
      value={range} onValueChange={setRange}
      defaultMonth="2028-02" min="2028-02-01" max="2028-03-31"
      isDateDisabled={day => day === '2028-02-14'}
      shortcuts={[
        { label: '跨月一周', value: ['2028-02-28', '2028-03-05'] },
        { label: '三月', value: ['2028-03-01', '2028-03-31'] },
      ]}
    />
  );
}
```

- **选择与提交**　非受控用法传 `defaultValue`。第一次点选只记录起点，第二次自动按日期排序，选两次同一天可指定单日。值改变时先调用一次 `onValueChange`，再请求关闭。浮层由 `open` 和 `onOpenChange` 独立控制，也可传 `defaultOpen`。关闭时丢弃未完成的选择。
- **日期限制**　`min` 和 `max` 包含边界。手选和快捷范围都不能包含 `isDateDisabled(day)` 禁用的日期。跨过禁用日时保留起点并提示重选。快捷项可单独设置 `disabled`。超长区间使用自定义规则时需要逐日检查，请保持这个函数简单且无副作用。
- **键盘**　方向键移动一天或一周，Home 和 End 定位到周首和周末。Page Up 和 Page Down 翻月，按住 Shift 翻年。用 Enter 或空格分别选定两端，Esc 取消本轮选择。用 Tab 可访问快捷项和清空按钮。
- **表单与水合**　传入 `name` 时，已确认的范围以两个同名字段按起止顺序提交，用 `new FormData(form).getAll('booking')` 读取。空值和禁用状态不提交日期。服务端输出触发器和表单字段，水合后通过 Portal 挂载日历，支持自定义 `container`。
- **自由组合**　把 [useDateRangePicker](packages/react/src/date-range-picker/use-date-range-picker.ts) 返回的 `picker` 传给 `DateRangePickerTrigger` 和 `DateRangePickerContent`，用 `Portal` 显式包裹后者。纯 Hook 可读取 `value`、`pendingStart`、`blocked`，调用 `select(day)`、`selectRange(range)`、`clear()` 和 `reset()`。参见 [Playground](apps/playground/src/DateRangePickerExamples.tsx)、[Registry](registry/ui/date-range-picker.tsx) 和[测试](tests/date-range-picker.test.tsx)。

## DateTimeRangePicker

[DateTimeRangePicker](packages/react/src/date-time-range-picker/date-time-range-picker.tsx) 在同一个浮层内编辑开始和结束的日期与时间。`DateTimeRange` 是只读元组 `[start, end]`，两端使用本地日期时间 `YYYY-MM-DDTHH:mm` 或 `YYYY-MM-DDTHH:mm:ss`，空值为 `null`。例如下面的维护时段跨过闰日午夜，共 1 小时 15 分钟。

```tsx
import { DateTimeRangePicker } from '@kingne/ui-engine-react/ui';

function Maintenance() {
  return (
    <DateTimeRangePicker
      label="维护时段" name="maintenance"
      defaultValue={['2028-02-29T23:30', '2028-03-01T00:45']}
      min="2028-02-26" max="2028-03-03" step={900}
      isDateDisabled={day => day === '2028-02-27'}
      isTimeDisabled={(time, day) => day === '2028-03-01' && time === '01:15'}
    />
  );
}
```

- **选择与提交**　受控模式传入 `value` 和 `onValueChange`。编辑期间保留已提交的值，确认后一次提交两端，清空时提交 `null`。可用 `open` 和 `onOpenChange` 单独控制浮层。关闭会放弃草稿。跨天需选定结束日期，起止相等表示零时长，结束早于开始时无法确认。时长按日历日和钟面时间计算，不做时区换算。
- **范围限制**　`min`、`max` 接受日期或日期时间，包含边界。`minTime`、`maxTime` 限制每日时段，`step` 单位为秒，每天从 `minTime` 或零点起算。`showSeconds` 控制秒列。范围内的每一天都要通过日期检查。设置 `isTimeDisabled(time, day)` 时，检查两端和区间内每日可选时段的步进点。长区间配合秒级步进时检查次数较多，建议使用开销小且无副作用的判断函数。
- **键盘**　方向键移动日历光标，Page Up 和 Page Down 翻月，按 Enter 选择日期并进入时间列。左右键切换列，上下键调整时间。开始时间列按 Enter 进入结束日期，结束时间列按 Enter 确认。按 Esc 取消。
- **表单与水合**　用 `new FormData(form).getAll('maintenance')` 依次读取开始和结束值。空值和禁用时不提交，只读时保留提交值。重置恢复非受控初值。SSR 输出触发器和表单字段，水合后通过 Portal 挂载到 `document.body` 或指定的 `container`。
- **自由组合**　把 [useDateTimeRangePicker](packages/react/src/date-time-range-picker/use-date-time-range-picker.ts) 的返回值作为 `picker` 传给 `DateTimeRangePickerTrigger` 和 `DateTimeRangePickerContent`，用 `Portal` 包裹后者。纯 Hook 可通过 `setActive('end', 'time')` 切换编辑位置，用 `selectDate`、`select` 和 `confirm` 分步选择，或直接调用 `selectRange`。参见 [Playground](apps/playground/src/DateTimeRangePickerExamples.tsx)、[Registry](registry/ui/date-time-range-picker.tsx) 和[测试](tests/date-time-range-picker.test.tsx)。

## TextInput

[TextInput](packages/react/src/text-input/text-input.tsx) 使用原生 `input[type="text"]`。未指定初值时显示空字符串。开启 `clearable` 后在输入框旁渲染一个 `type="button"` 的清空按钮，用 `clearLabel` 指定按钮文字。使用单独的 `label` 关联输入框，方便分别布局两个控件。

```tsx
import { TextInput, useField, useFieldState } from '@kingne/ui-engine-react';

function UsernameForm() {
  return (
    <form>
      <label htmlFor="username">用户名</label>
      <TextInput id="username" name="username" defaultValue="studio_01" required
        minLength={3} maxLength={16} pattern="[a-z][a-z0-9_]{2,15}" clearable />
      <button type="submit">提交</button>
      <button type="reset">重置</button>
    </form>
  );
}

function DocumentTitle() {
  const title = useFieldState('');
  const value = useField(title);
  return (
    <TextInput aria-label="文档标题" value={value}
      onValueChange={next => title.set(next)} clearable clearLabel="清空标题" />
  );
}
```

- **中文输入**　`onChange` 可以观察编辑过程。组合期间，输入框显示拼音草稿并带有 `data-composing`，`onValueChange` 只在组合结束且完整文本有变化时触发。取消输入并恢复原文不会触发变更。搜索和预览可绑定到 `onValueChange`。
- **状态与清空**　受控模式使用 `value` 和 `onValueChange`，父组件可以拒绝变更。非受控模式只在挂载时读取 `defaultValue`。清空按钮请求写入 `''` 并将焦点送回输入框。空值、组合期间、只读或禁用时按钮不可用。
- **表单**　`required`、`pattern`、`minLength` 和 `maxLength` 由浏览器处理。具名只读项仍参与提交，禁用项不提交。`form` 可关联外部表单。重置会清除组合草稿，非受控项恢复初值，受控项保留父级值，均不触发变更回调。
- **纯 Hook**　[useTextInput](packages/react/src/text-input/use-text-input.ts) 的 `value` 是已确认文本，`attributes.value` 是输入框当前显示的文本。自定义时分别绑定 `startComposition()`、`input(next, isComposing)` 和 `endComposition(next)`，使用 `setValue`、`clear` 和 `reset` 显式更新。参见 [Registry](registry/ui/text-input.tsx)、[Playground](apps/playground/src/TextInputExamples.tsx) 和[测试](tests/text-input.test.tsx)。

## PasswordInput

[PasswordInput](packages/react/src/password-input/password-input.tsx) 默认使用原生 `input[type="password"]`。切换显隐只改变同一输入框的 `type`，保留文本和选区。显隐按钮使用 `type="button"`，通过 `aria-controls` 关联输入框。

```tsx
import { PasswordInput, PasswordInputField, PasswordInputToggle, usePasswordInput } from '@kingne/ui-engine-react';

function LoginPassword() {
  return (
    <PasswordInput aria-label="密码" name="password" autoComplete="current-password" required />
  );
}

function NewPassword({ value, onValueChange }: {
  value: string;
  onValueChange: (next: string) => void;
}) {
  const password = usePasswordInput({ value, onValueChange });
  return (
    <>
      <label htmlFor={password.attributes.id}>新密码</label>
      <PasswordInputToggle password={password} />
      <PasswordInputField password={password} name="newPassword" autoComplete="new-password" />
    </>
  );
}
```

- 通过 `defaultValue` 初始化非受控输入框，或用 `value` 和 `onValueChange` 控制密码值。显隐状态由每个实例单独管理，切换时不会触发 `onValueChange`。服务端渲染时，初值会写入 HTML，避免传入真实密码。
- 鼠标点击按钮时保留输入框焦点。键盘聚焦按钮后可用空格或 Enter 切换。用 `showLabel` 和 `hideLabel` 设置按钮文案。独立按钮允许自行渲染内容，`onClick` 中调用 `preventDefault()` 可取消切换。
- 输入法组合期间暂停显隐切换。`readOnly` 允许查看和提交，`disabled` 会隐藏密码、禁止切换并排除提交值。表单重置时重新隐藏，非受控值恢复到挂载时的初值，受控值由父组件决定。
- [usePasswordInput](packages/react/src/password-input/use-password-input.ts) 复用文本输入动作，额外提供 `visible`、`toggleVisibility()` 和 `toggleAttributes`。纯 Hook 用法由调用方绑定输入、组合、显隐和重置事件。参见 [Registry](registry/ui/password-input.tsx)、[Playground](apps/playground/src/PasswordInputExamples.tsx) 和[测试](tests/password-input.test.tsx)。

## OtpInput

[OtpInput](packages/react/src/otp-input/otp-input.tsx) 用一个原生文本框输入数字验证码，默认 6 位。验证码始终是字符串，保留开头的零。用 `length` 设置位数，用 `required` 指定必填。

```tsx
import { OtpInput, useField, useFieldState } from '@kingne/ui-engine-react';

function VerificationCode() {
  return <OtpInput name="code" aria-label="6 位验证码" required />;
}

function PickupCode() {
  const code = useFieldState('');
  const value = useField(code);
  return (
    <OtpInput aria-label="4 位取件码" length={4} autoComplete="off"
      value={value} onValueChange={(next) => code.set(next)} />
  );
}
```

- **输入与粘贴**　全角数字转为半角，忽略其他字符。输入法组合时保留草稿，确认后再更新。粘贴时先过滤分隔符，再按选区和剩余位数插入。例如在 `012345` 中选中 `23`，粘贴 `9-87` 后得到 `019845`。可在 `onPaste` 中调用 `preventDefault()` 取消。
- **状态与表单**　非受控模式用 `defaultValue` 初始化，重置时恢复初值。受控模式由父组件决定是否接受 `onValueChange` 请求。原生表单通过 `name` 提交一个字符串，`readOnly` 保留提交值，`disabled` 排除提交值。默认设置 `inputMode="numeric"` 和 `autoComplete="one-time-code"`。
- **完成状态**　[useOtpInput](packages/react/src/otp-input/use-otp-input.ts) 提供 `value`、`complete`、`setValue()`、`clear()`、`reset()` 和输入法动作。已确认的数字达到指定位数时，`complete` 为真，输入框带有 `data-complete`。组件只检查格式，验证和提交时机由调用方决定。参见 [Registry](registry/ui/otp-input.tsx)、[Playground](apps/playground/src/OtpInputExamples.tsx) 和[测试](tests/otp-input.test.tsx)。

## Textarea

[Textarea](packages/react/src/textarea/textarea.tsx) 使用原生 `textarea`。按 Enter 插入换行，`rows`、`cols` 和 `wrap` 由浏览器处理。[Registry](registry/ui/textarea.tsx) 默认允许纵向调整高度。

```tsx
import { Textarea, useField, useFieldState } from '@kingne/ui-engine-react';

function Feedback() {
  return (
    <form>
      <label htmlFor="feedback">反馈内容</label>
      <Textarea id="feedback" name="feedback" rows={4} required maxLength={300}
        defaultValue={'第一行\n第二行'} />
      <button type="submit">提交</button>
      <button type="reset">重置</button>
    </form>
  );
}

function Notes() {
  const note = useFieldState('');
  const value = useField(note);
  return (
    <>
      <label htmlFor="notes">笔记</label>
      <Textarea id="notes" rows={4} maxLength={120} value={value}
        onValueChange={next => note.set(next)} clearable clearLabel="清空笔记" />
      <output htmlFor="notes">{value.length} / 120</output>
    </>
  );
}
```

- **多行文本**　初值、受控值和 Hook 写入的文本都将 CRLF 和 CR 统一为 LF（`\n`）。换行计入 `maxLength`，示例用 `value.length` 与浏览器的 UTF-16 长度规则保持一致。
- **输入和清空**　与 TextInput 共用中文输入处理。组合期间保留草稿，确认文本变更后才调用 `onValueChange`。可选的清空按钮会将焦点送回文本框。
- **表单**　支持 `required`、`minLength`、`maxLength` 和外部 `form`。只读字段仍参与提交，禁用字段不提交。重置时清除草稿，非受控项恢复初始值，受控项保留父级值。
- **纯 Hook**　[useTextarea](packages/react/src/textarea/use-textarea.ts) 提供与 `useTextInput` 相同的编辑动作，`attributes` 可用于原生 `textarea`。参见 [Playground](apps/playground/src/TextareaExamples.tsx) 和[测试](tests/textarea.test.tsx)。

## Tabs

[Tabs](packages/react/src/tabs/tabs.tsx) 按 `items` 的顺序渲染原生按钮和面板。每个 `value` 必须唯一且稳定。用 `aria-label` 或 `aria-labelledby` 为标签列表命名。面板切换时保留挂载，移除整个标签时对应面板也会卸载。

```tsx
import { Tabs } from '@kingne/ui-engine-react';

function Settings() {
  return (
    <Tabs
      aria-label="账户设置"
      defaultValue="profile"
      items={[
        { value: 'profile', label: '资料', content: <input aria-label="显示名称" /> },
        { value: 'billing', label: '账单', content: null, disabled: true },
        { value: 'privacy', label: '隐私', content: <p>隐私设置</p> },
      ]}
    />
  );
}
```

- 横向用左右键，`orientation="vertical"` 用上下键。方向键循环移动并跳过禁用项，Home / End 跳到首尾可用项。横向支持 RTL。
- 默认随方向键切换面板。`activationMode="manual"` 时只移动焦点，用 Enter、Space 或点击选中。可在 `onKeyDownCapture` 或 `onClickCapture` 中调用 `preventDefault()` 取消操作。
- 非受控模式下，初值缺失、选中项被移除或禁用时，自动使用首个可用项，不触发 `onValueChange`。没有可用项时隐藏所有面板。
- 受控模式传入 `value` 和 `onValueChange`，省略 `defaultValue`。父组件决定是否接受请求。若受控值没有对应的可用项，则隐藏所有面板，并保留首个可用项作为键盘入口。

### 自由组合 Tabs

需要默认样式时，从 [Registry 的 tabs.tsx](registry/ui/tabs.tsx) 导入 `TabsList`、`TabsTrigger` 和 `TabsPanel`，`useTabs` 仍从 `@kingne/ui-engine-react` 导入。[Playground](apps/playground/src/TabsExamples.tsx) 中的草稿编辑器使用带样式的独立部件，色板仅使用 Hook 和原生元素。

把同一次 [useTabs](packages/react/src/tabs/use-tabs.ts) 调用返回的 `tabs` 显式传给各个部件。按钮的顺序和禁用状态由 `items` 决定，渲染时保持相同的顺序和 `value`。列表和面板可以放在不同容器里，无需额外的根组件。

```tsx
import { TabsList, TabsPanel, TabsTrigger, useTabs } from '@kingne/ui-engine-react';

function Settings() {
  const items = [
    { value: 'profile', label: '资料' },
    { value: 'privacy', label: '隐私' },
  ];
  const tabs = useTabs({ items });
  return (
    <>
      <header>
        <TabsList tabs={tabs} aria-label="账户设置">
          {items.map(({ value, label }) => (
            <TabsTrigger key={value} tabs={tabs} value={value}>{label}</TabsTrigger>
          ))}
        </TabsList>
        <button type="button" onClick={() => tabs.select('profile')}>返回资料</button>
      </header>
      <main>
        <TabsPanel tabs={tabs} value="profile">个人资料</TabsPanel>
        <TabsPanel tabs={tabs} value="privacy">隐私设置</TabsPanel>
      </main>
    </>
  );
}
```

`TabsTrigger` 先调用传入的 `onClick` 或 `onKeyDown`，可在其中调用 `preventDefault()` 取消内置操作。

也可以只用 `useTabs` 和原生元素。将 `tabs.listAttributes`、`tabs.getTabAttributes(item, tabStop)`、`tabs.getPanelAttributes(item.value)` 分别传给列表、按钮和面板。这些属性不包含事件或 ref。自行绑定点击、键盘和焦点逻辑，使用 `tabs.targetForKey(value, key, rtl)` 计算导航目标，用 `tabs.select(value)` 请求选中。两种方式的可运行示例见 [Tabs 测试](tests/tabs.test.tsx)。

### 可选的 TabsIndicator

在带定位的列表中把指示器和按钮作为直接子元素放在一起。以下示例使用 [Registry](registry/ui/tabs.tsx) 的样式。移除 `<TabsIndicator />` 即可关闭指示线并释放尺寸监听，标签选择、键盘导航和面板继续独立工作。

```tsx
import { useTabs } from '@kingne/ui-engine-react';
import { TabsIndicator, TabsList, TabsPanel, TabsTrigger } from './registry/ui/tabs';

function ProjectTabs() {
  const items = [
    { value: 'overview', label: '概览', content: '项目概览' },
    { value: 'activity', label: '近期动态', content: '项目更新记录' },
  ];
  const tabs = useTabs({ items, orientation: 'horizontal' });
  return (
    <>
      <TabsList tabs={tabs} aria-label="项目" className="relative">
        {items.map(({ value, label }) => (
          <TabsTrigger key={value} tabs={tabs} value={value}>{label}</TabsTrigger>
        ))}
        <TabsIndicator tabs={tabs} />
      </TabsList>
      {items.map(({ value, content }) => (
        <TabsPanel key={value} tabs={tabs} value={value}>{content}</TabsPanel>
      ))}
    </>
  );
}
```

横向时指示线沿底边移动并匹配按钮宽度，纵向时沿起始侧移动并匹配按钮高度。指示线跟随已提交的选中值。手动激活模式下，仅移动焦点不会移动指示线。没有有效选中项时指示线隐藏。系统开启减少动态效果后，指示线直接对齐。

自定义样式时可从 `@kingne/ui-engine-react` 导入 [Headless TabsIndicator](packages/react/src/tabs/tabs-list.tsx)。它提供 `data-orientation`，并把选中按钮的 DOM ID 和方向传给 [trackTabsIndicator](packages/dom/src/track-tabs-indicator.ts)。这个函数把测量结果写入 `--tabs-indicator-offset` 和 `--tabs-indicator-size`。使用绝对定位，从列表左边或顶部应用偏移量。它通过 `ResizeObserver` 监听列表和按钮的尺寸变化，缺少该 API 时使用窗口缩放事件。

**服务端渲染（SSR）** 时，三种模式都输出隐藏的指示器，标签和面板正常显示选中状态。保持服务端和客户端的初始选项、选中值和方向一致。水合后指示器首次测量时直接对齐，无需在渲染中判断 `window` 是否存在。

普通 DOM 也可以直接使用同一套测量逻辑。将指示器与带有 `role="tab"` 和唯一 ID 的按钮放在同一父元素下。选中项或方向变化时调用 `update`，移除指示器时调用 `dispose`。

```ts
import { trackTabsIndicator } from '@kingne/ui-engine-dom';

const tracker = trackTabsIndicator(indicator);
tracker?.update(selectedButton.id, 'horizontal');

// 卸载时
tracker?.dispose();
```

## Collapsible、Steps 与 EmptyState

单个区域可直接使用 `<Collapsible trigger="高级选项">…</Collapsible>`。折叠保留内部 DOM 和编辑状态。若收起时焦点仍在区域内，焦点会返回触发器。需要分开放置按钮和内容时，显式共享同一个 `collapsible`。

```tsx
'use client';

import { useCollapsible } from '@kingne/ui-engine-react';
import { Button, CollapsibleContent, CollapsibleTrigger } from '@kingne/ui-engine-react/ui';

export function Details() {
  const details = useCollapsible({ defaultOpen: true });
  return (
    <>
      <CollapsibleTrigger collapsible={details}>详情</CollapsibleTrigger>
      <CollapsibleContent collapsible={details}>
        <Button onClick={details.close}>收起</Button>
      </CollapsibleContent>
    </>
  );
}
```

- `Steps` 根据 `items` 的顺序和 `current` 标记已完成、当前、后续步骤。每个 `value` 必须唯一，`current` 必须匹配其中一项。用 `orientation="vertical"` 切换纵向。导航、校验和数据保存由应用控制。
- `EmptyState` 是 Registry 展示组件。用 `title` 和 `description` 解释空状态，`icon` 用作装饰，子节点可放置清除筛选等操作。参见 [流程示例](apps/playground/src/WorkflowExamples.tsx)。

## Accordion

[Accordion](packages/react/src/accordion/accordion.tsx) 默认一次展开一项，再次激活同一个标题可将它收起。开启 `multiple` 后可同时展开多项。两种模式都用字符串数组表示展开项，`[]` 表示全部收起。

```tsx
import { Accordion, AccordionTrigger, AccordionPanel, useAccordion } from '@kingne/ui-engine-react';
import { useState } from 'react';

const items = [
  { value: 'invite', label: '如何邀请成员？', content: '在工作区设置中选择成员。' },
  { value: 'transfer', label: '如何转移所有权？', content: '选择新的所有者。', disabled: true },
  { value: 'leave', label: '如何退出工作区？', content: '在个人设置中选择退出。' },
];

function Questions() {
  return <Accordion items={items} defaultValue={['invite']} headingLevel={3} />;
}

function CustomQuestions() {
  const [value, setValue] = useState<string[]>([]);
  const accordion = useAccordion({ items, multiple: true, value, onValueChange: setValue });
  return items.map(item => (
    <div key={item.value}>
      <h3>
        <AccordionTrigger accordion={accordion} value={item.value}>
          {item.label}
        </AccordionTrigger>
      </h3>
      <AccordionPanel accordion={accordion} value={item.value}>
        {item.content}
      </AccordionPanel>
    </div>
  ));
}
```

- **状态**　每项的 `value` 必须唯一。展开项按 `items` 顺序输出，忽略未知值并去重。单项模式只保留第一个匹配项。非受控模式只在挂载时读取 `defaultValue`，移除项后会清理对应状态。受控模式由父组件决定是否接受 `onValueChange` 的请求。
- **键盘**　Tab 依次访问可用按钮和面板中的可聚焦内容。上下方向键循环移动焦点，Home 和 End 跳到首尾，均跳过禁用按钮。Enter 或空格切换展开状态。
- **内容**　标题默认为 `h3`，可用 `headingLevel` 选择 2 至 6。面板通过 `hidden` 收起，保留内部状态。收起不会禁用其中的表单字段，需要排除提交时请显式禁用字段。
- **组合**　按钮和面板通过相同的 `accordion` 与 `value` 关联，可以放在不同容器。纯 Hook 用法可直接取 [useAccordion](packages/react/src/accordion/use-accordion.ts) 的 `isExpanded`、`toggle`、`getTriggerAttributes`、`getPanelAttributes` 和 `targetForKey`，自行绑定事件和管理焦点。参见 [Registry](registry/ui/accordion.tsx)、[Playground](apps/playground/src/AccordionExamples.tsx) 和[测试](tests/accordion.test.tsx)。

## Dialog

完整组件将触发按钮、标题、正文和关闭按钮组合在一起。`ref` 指向原生 `<dialog>`。默认关闭，传入 `defaultOpen` 可在挂载后打开。

```tsx
import { Dialog } from './registry/ui/dialog';

<Dialog trigger="查看说明" title="保存位置" closeLabel="知道了">
  草稿只保存在当前浏览器中。
</Dialog>
```

需要外部控制时传入 `open` 和 `onOpenChange`。需要自定义布局时，让各部件显式共享同一个 `dialog`。独立的 `DialogContent` 必须提供 `aria-label` 或 `aria-labelledby`。以下示例将原生按钮与带样式的部件组合，完整的表单示例见 [DialogExamples](apps/playground/src/DialogExamples.tsx)。

```tsx
import { useDialog } from '@kingne/ui-engine-react';
import { DialogClose, DialogContent } from './registry/ui/dialog';

function Details() {
  const dialog = useDialog();
  return (
    <>
      <button {...dialog.triggerAttributes} onClick={dialog.show}>查看详情</button>
      <DialogContent dialog={dialog} aria-labelledby={dialog.titleId}>
        <h2 id={dialog.titleId}>项目详情</h2>
        <DialogClose dialog={dialog}>返回</DialogClose>
      </DialogContent>
    </>
  );
}
```

- 从 `@kingne/ui-engine-react` 导入同名组件可获得无样式版本。纯 Hook 用法可读取 `open`、`triggerAttributes`、`contentAttributes`，显式绑定 `show()` 和 `close()`。自行渲染原生对话框时也要管理 `showModal()`、取消事件和卸载清理。
- 触发按钮和关闭按钮的 `onClick`、对话框的 `onCancel` 均可通过 `preventDefault()` 取消默认动作。Esc 和关闭按钮先请求关闭，父组件可以拒绝。关闭时保留子节点和表单输入。需要丢弃草稿时由业务代码显式重置。
- 使用浏览器原生 `showModal()` 管理模态层、背景交互和焦点。服务端输出关闭的对话框，水合后根据已提交状态打开。目标浏览器需要支持 `HTMLDialogElement.showModal()`。默认点击背景不关闭。

## AlertDialog 与 Drawer

两者沿用 Dialog 的 `open`、`defaultOpen`、`onOpenChange` 和原生模态交互。

- `AlertDialog` 关联标题和说明，按取消或 Esc 不执行 `onConfirm`。点击确认时先执行 `onConfirm`，如果事件未取消就请求关闭。需要等待异步操作时，在回调开头同步调用 `event.preventDefault()`，由调用方处理成功、错误和关闭时机。可用 `confirmDisabled` 禁止重复确认。
- `Drawer` 是 Registry 中的 Dialog 布局，默认从右侧打开，也支持 `left`、`top`、`bottom`。独立部件组合使用 `useDialog`、`DialogTrigger`、`DrawerContent` 和 `DialogClose`。需要指定容器时显式用 Portal 包裹内容。

```tsx
'use client';

import { AlertDialog, Drawer } from '@kingne/ui-engine-react/ui';

export function ProjectActions({ archive }: { archive: () => void }) {
  return (
    <>
      <Drawer trigger="筛选" title="项目状态" side="right">筛选选项</Drawer>
      <AlertDialog trigger="归档" title="归档项目？"
        description="项目可以从归档列表恢复。" onConfirm={archive} />
    </>
  );
}
```

## Portal

[Portal](packages/react/src/portal.tsx) 从 `@kingne/ui-engine-react` 独立导出。默认挂到 `document.body`，不额外生成包装元素。Dialog 保持原地渲染，需要移动时可以只包裹内容。

```tsx
import { DialogContent, DialogTrigger, Portal, useDialog } from '@kingne/ui-engine-react';

function Details() {
  const dialog = useDialog();
  return (
    <>
      <DialogTrigger dialog={dialog}>查看详情</DialogTrigger>
      <Portal>
        <DialogContent dialog={dialog} aria-label="详情">
          <button type="button" onClick={dialog.close}>关闭</button>
        </DialogContent>
      </Portal>
    </>
  );
}
```

指定挂载点时，传入真实的 DOM 节点。下面的回调 ref 在容器就绪后更新状态。初始值 `null` 会让 Portal 等待，避免内容先挂到 `body`。

```tsx
import { Portal } from '@kingne/ui-engine-react';
import { useState } from 'react';

function Preview() {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <Portal container={target}>预览内容</Portal>
      <div ref={setTarget} />
    </>
  );
}
```

- `container` 支持 `Element` 和 `DocumentFragment`，可直接传入已创建的 `ShadowRoot`。页面的 CSS 选择器无法穿透 Shadow DOM，需在内部提供相应样式。
- SSR 和首次水合都省略 Portal 子树，客户端挂载后才显示。省略 `container` 即可使用默认目标，避免在服务端渲染 JSX 时直接读取 `document.body`。
- 切换容器会重建 Portal 子树。Playground 的[对比示例](apps/playground/src/PortalExamples.tsx)将计数保存在父组件，切换原地渲染、默认挂载、自定义容器和 ShadowRoot 时可保留数值。

## Popover

[Popover](packages/react/src/popover/popover.tsx) 提供非模态浮层。触发按钮可以反复开关浮层，页面其他控件仍可交互。完整组件默认原地渲染，`ref` 指向内容节点。以下示例使用 [Registry 样式](registry/ui/popover.tsx)，从 `@kingne/ui-engine-react` 导入同名组件可使用无样式版本。

```tsx
import { Popover } from './registry/ui/popover';

<Popover trigger="查看共享规则" title="谁能查看项目？" align="start" closeLabel="知道了">
  仅工作区成员和受邀访客可查看。
</Popover>
```

非受控模式使用 `defaultOpen` 指定初值。受控模式同时提供 `open` 和 `onOpenChange`，父组件提交新值后才改变显隐和焦点。需要跨容器时，在调用处用 [Portal](#portal) 包裹内容，触发按钮保留在原处。

```tsx
import { Portal, usePopover } from '@kingne/ui-engine-react';
import { useState } from 'react';
import { PopoverClose, PopoverContent, PopoverTrigger } from './registry/ui/popover';

function Filters() {
  const [open, setOpen] = useState(false);
  const popover = usePopover({ open, onOpenChange: setOpen });
  return (
    <>
      <PopoverTrigger popover={popover}>筛选</PopoverTrigger>
      <Portal>
        <PopoverContent popover={popover} aria-label="筛选项目" align="end">
          <label><input type="checkbox" /> 只看我创建的项目</label>
          <PopoverClose popover={popover}>完成</PopoverClose>
        </PopoverContent>
      </Portal>
    </>
  );
}
```

- **定位。** `side` 支持 `top`、`bottom`，默认向下。`align` 支持 `start`、`center`、`end`，默认居中，起止方向跟随触发按钮的文字方向。`offset` 默认 8px。[trackPopover](packages/dom/src/track-popover.ts) 在空间不足时优先选择空间较大的一侧，实际方向写入 `data-side`。
- **跟随。** [trackPosition](packages/dom/src/positioning/track-position.ts) 同步完成首次定位，并监听滚动、窗口缩放和元素尺寸变化（`ResizeObserver`）。支持 `IntersectionObserver` 时，[observeMove](packages/dom/src/positioning/observe-move.ts) 也会检测布局变化引起的按钮位移，即使按钮尺寸保持不变。独立使用时，在浮层关闭或卸载时调用返回的清理函数。只需计算坐标时可直接将同一坐标系下的矩形传给 [computePosition](packages/dom/src/positioning/compute-position.ts)，无需 DOM。
- **挂载。** 触发按钮与浮层应位于同一文档中。定位采用视口坐标和 `position: fixed`，祖先的变换或裁剪影响定位时，显式传入合适的 Portal 容器。模态 Dialog 内的浮层应挂在该对话框内部。
- **键盘与焦点。** 独立内容需要 `aria-label` 或 `aria-labelledby`。打开时聚焦面板，Tab 可进入内部控件。Esc、关闭按钮、外部按下或焦点移出都会请求关闭。关闭时若焦点仍在面板中则归还给触发按钮，已经移到外部的焦点保持不动。可在按钮的 `onClick` 或面板的 `onKeyDown` 中调用 `preventDefault()` 取消相应动作。
- **自定义。** [usePopover](packages/react/src/popover/use-popover.ts) 提供 `open`、`show()`、`close()`、`toggle()`。自定义触发按钮可用 `<button {...popover.triggerAttributes} ref={popover.registerTrigger} onClick={popover.toggle}>筛选</button>`。完全自定义面板时自行绑定 `contentAttributes`、定位、焦点和关闭行为。
- **SSR 与水合。** 原地渲染的面板初始隐藏，关闭后保留子节点。通过 Portal 渲染时服务端省略该子树。客户端等待触发按钮和面板都就绪后再测量、显示和聚焦。参考 [Playground](apps/playground/src/PopoverExamples.tsx) 和[水合测试](tests/popover.test.tsx)。

## Tooltip

用 [Tooltip](packages/react/src/tooltip/tooltip.tsx) 为按钮补充简短说明。按钮本身应有可访问名称。提示内容不接管焦点，需要链接、表单或其他可交互内容时使用 Popover。

```tsx
import { Portal, Tooltip, TooltipContent, TooltipTrigger, useTooltip } from '@kingne/ui-engine-react';

function Tools({ pin, zoom }: { pin: () => void; zoom: () => void }) {
  const hint = useTooltip({ delay: 0 });
  return (
    <>
      <Tooltip trigger="置顶" triggerProps={{ onClick: pin }}>
        将此项目固定在列表顶部
      </Tooltip>
      <TooltipTrigger tooltip={hint} onClick={zoom}>放大</TooltipTrigger>
      <Portal>
        <TooltipContent tooltip={hint} side="bottom">放大预览文字</TooltipContent>
      </Portal>
    </>
  );
}
```

- **交互。** 指针悬停默认等待 `delay={400}` 毫秒，移出后等待 `closeDelay={150}` 毫秒，移入提示框会取消关闭。键盘聚焦立即显示，焦点和悬停都离开后收起。Esc 可立即关闭并保留焦点。触屏指针不触发悬停。
- **状态。** 非受控模式使用 `defaultOpen`，禁用按钮会收起提示。受控模式传入 `open` 和 `onOpenChange`，由调用方决定是否接受请求。纯 [useTooltip](packages/react/src/tooltip/use-tooltip.ts) 用法可自行绑定 `registerTrigger`、`triggerAttributes`、`contentAttributes` 以及 `enter`、`leave`、`focus`、`blur`，或直接调用 `show()` 和 `close()`。
- **布局。** 默认在按钮上方居中，相距 8px。`side`、`align`、`offset` 与 Popover 共用 [trackPosition](packages/dom/src/positioning/track-position.ts)。原地渲染的提示在 SSR 时隐藏，客户端提交后定位。需要跨容器时显式包裹 Portal。参见 [Registry](registry/ui/tooltip.tsx) 和 [Playground](apps/playground/src/TooltipExamples.tsx)。

## DropdownMenu

[DropdownMenu](packages/react/src/dropdown-menu/dropdown-menu.tsx) 默认原地渲染。传入有唯一字符串 `value` 的 `items`，数组顺序决定键盘导航顺序。`disabled` 项会显示并跳过。选中可用项时先调用 `onSelect(value)`，再请求关闭菜单。

```tsx
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  Portal, useDropdownMenu,
} from '@kingne/ui-engine-react';
import { useState } from 'react';

const actions = [
  { value: 'copy', label: '创建副本' },
  { value: 'archive', label: '归档', disabled: true },
];

function ProjectActions({ run }: { run: (value: string) => void }) {
  return <DropdownMenu trigger="项目操作" items={actions} onSelect={run} />;
}

function PortaledActions({ run }: { run: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const menu = useDropdownMenu({ items: actions, open, onOpenChange: setOpen, onSelect: run });
  return (
    <>
      <DropdownMenuTrigger menu={menu}>更多操作</DropdownMenuTrigger>
      <Portal>
        <DropdownMenuContent menu={menu} align="end">
          {actions.map(({ value, label }) => (
            <DropdownMenuItem key={value} menu={menu} value={value}>{label}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </Portal>
    </>
  );
}
```

- **状态。** 非受控模式可传 `defaultOpen`。受控模式要求同时传入 `open` 和 `onOpenChange`，父级决定是否接受请求。自定义布局时显式共享同一个 `menu`，也可以直接使用 [useDropdownMenu](packages/react/src/dropdown-menu/use-dropdown-menu.ts) 的动作、语义属性和焦点注册函数。可在部件的 `onClick` 或 `onKeyDown` 中调用 `preventDefault()` 取消相应动作。
- **键盘。** 点击、Enter、Space 或 ↓ 打开并聚焦首个可用项，↑ 从末项打开。菜单内 ↑ 和 ↓ 循环移动，Home 和 End 跳至首尾，Enter 和 Space 激活当前项。没有可用项时聚焦菜单容器。Esc 或选中后通常返回触发按钮，已移至外部的焦点保持不动。Tab 和 Shift+Tab 关闭菜单并保留浏览器的焦点顺序。
- **定位与水合。** 默认在按钮下方靠起始侧对齐，间距 8px。通过 [trackPosition](packages/dom/src/positioning/track-position.ts) 跟随布局变化。原地菜单在 SSR 时隐藏，Portal 内容在客户端挂载。按钮和面板均就绪后才定位并移动焦点。参见 [Registry](registry/ui/dropdown-menu.tsx)、[Playground](apps/playground/src/DropdownMenuExamples.tsx) 和[行为测试](tests/dropdown-menu.test.tsx)。

## Select

[Select](packages/react/src/select/select.tsx) 用于从一组固定选项中选择一个值。每项提供唯一的字符串 `value`、文本 `label` 和可选的 `disabled`。用 `aria-label` 或 `aria-labelledby` 为触发按钮命名。

```tsx
import { Portal, Select, SelectContent, SelectOption, SelectTrigger, useSelect } from '@kingne/ui-engine-react';
import { useState } from 'react';

const items = [
  { value: 'daily', label: '每天一次' },
  { value: 'weekly', label: '每周一次' },
  { value: 'monthly', label: '每月一次', disabled: true },
];

function Digest() {
  return <Select aria-label="摘要频率" name="frequency" defaultValue="weekly" items={items} />;
}

function PortaledDigest() {
  const [value, setValue] = useState<string | null>(null);
  const select = useSelect({ items, value, onValueChange: setValue });
  return (
    <>
      <SelectTrigger select={select} aria-label="摘要频率" placeholder="选择频率" />
      <Portal>
        <SelectContent select={select} align="end">
          {items.map((item) => (
            <SelectOption key={item.value} select={select} value={item.value}>
              {item.label}
            </SelectOption>
          ))}
        </SelectContent>
      </Portal>
    </>
  );
}
```

- **浏览与确认。** 焦点留在触发按钮。↑ 和 ↓ 循环浏览可用项，Home 和 End 移至首尾。高亮由 `aria-activedescendant` 和 `data-active` 表达，已选值由 `aria-selected` 表达。Enter、Space 或点击确认选择。Esc、Tab 和点击外部关闭列表并保留原值。
- **状态。** 选中值和展开状态可分别使用 `defaultValue`、`defaultOpen` 初始化，或分别传入 `value` 与 `onValueChange`、`open` 与 `onOpenChange`。受控空值为 `null`。选择新值时先请求更新值，再请求关闭。自定义 DOM 时可直接使用 [useSelect](packages/react/src/select/use-select.ts) 的 `move`、`choose`、`show`、`close` 和语义属性。
- **表单。** 在 Select 或 SelectTrigger 上传入 `name`，必要时用 `form` 指向外部表单。隐藏输入跟随触发按钮，空值、禁用字段和禁用选项不提交。重置表单恢复非受控初始值，不触发 `onValueChange`。
- **布局。** 默认原地渲染，服务端输出已选文本并隐藏列表。使用 Portal 时只迁移列表。选项就绪后由 [trackPosition](packages/dom/src/positioning/track-position.ts) 定位。完整组件可通过 `contentProps` 指定 `side`、`align`、`offset` 和 `data-ui-motion`。参见 [Registry](registry/ui/select.tsx)、[Playground](apps/playground/src/SelectExamples.tsx) 和[测试](tests/select.test.tsx)。

## CascadeSelect

[CascadeSelect](packages/react/src/cascade-select/cascade-select.tsx) 用一个下拉框选择完整路径。通过 `mode` 切换树形选择和多级菜单，已选值在切换时保留。

```tsx
import { CascadeSelect } from '@kingne/ui-engine-react/ui';

const regions = [
  { value: 'zj', label: '浙江', children: [
    { value: 'hz', label: '杭州' },
    { value: 'nb', label: '宁波' },
  ] },
  { value: 'js', label: '江苏', children: [
    { value: 'nj', label: '南京' },
    { value: 'sz', label: '苏州' },
  ] },
];

export function DeliveryRegion({ mode }: { mode: 'tree' | 'menu' }) {
  return (
    <CascadeSelect aria-label="配送地区" items={regions} mode={mode}
      multiple clearable name="region" defaultValue={[['zj', 'hz']]} />
  );
}
```

- **树形选择**　`mode="tree"` 在同一列内缩进展示各级节点。点击父项或按回车展开、收起分支。上下键沿可见节点移动，左右键展开或返回上级。
- **多级菜单**　`mode="menu"` 为默认值。点击父项时向右展开下一列，左右键切换层级，上下键在当前列内移动。
- **选项与搜索**　每项提供字符串 `value`、`label` 和可选的 `children`、`disabled`。同级值唯一，不同分支可重复。两种模式都支持搜索完整路径，搜索词可用空格分隔。按 Esc 关闭面板。
- **单选和多选**　默认单选，选择末级后回传一条路径，例如 `['js', 'nj']`。开启 `multiple` 后使用路径数组。勾选“浙江”会选中杭州和宁波，取消其中一项后浙江显示半选。再次勾选半选父项会补全，取消全选父项会清除该分支。禁用项不参与联动。点击父项名称或按回车浏览分支，点击复选框或按空格切换勾选。每次操作立即回传按树顺序排列的末级路径，“完成”只关闭面板。
- **一键清空**　两种模式默认提供清空按钮，点击后清空全部路径，包括搜索时隐藏的选项，焦点返回触发按钮。可用 `clearable={false}` 隐藏按钮，或用 `clearLabel` 设置可访问名称。清空时 `onValueChange` 收到 `[]`。
- **状态和表单**　用 `value` 与 `onValueChange` 受控，或用 `defaultValue` 初始化。通过 `new FormData(form).getAll('region')` 读取同名字段。单选按层级提交，多选每个值是一条 JSON 编码路径，例如 `'["zj","hz"]'`，用 `JSON.parse` 还原。禁用项和未选中项不提交。用 `form` 关联外部表单，重置时恢复非受控初值。
- **自定义布局**　[useCascadeSelect](packages/react/src/cascade-select/use-cascade-select.ts) 提供单选动作 `selectPath(path)` 和 `clear()`。多选使用 [useCascader](packages/react/src/cascader/use-cascader.ts) 的 `multiple: true`、`select(path)`、`clear()` 和 `reset()`。如需分开摆放各级下拉框，可以在 `CascadeSelectRoot` 中按 `cascade.levels` 渲染 Select，展开 `cascade.getLevelProps(index)` 并绑定 `onValueChange={key => cascade.choose(index, key)}`。参见 [Playground](apps/playground/src/CascadeSelectExamples.tsx)、[Registry](registry/ui/cascade-select.tsx) 和[行为测试](tests/cascade-select.test.tsx)。

## Combobox

[Combobox](packages/react/src/combobox/combobox.tsx) 用可编辑的文本框筛选单选列表。每项提供唯一的字符串 `value`、显示文本 `label` 和可选的 `disabled`。用 `aria-label` 或 `aria-labelledby` 为文本框命名。

```tsx
import {
  Combobox, ComboboxContent, ComboboxInput, ComboboxOption, Portal, useCombobox,
} from '@kingne/ui-engine-react';

const cities = [
  { value: 'hz', label: '杭州', pinyin: 'hangzhou' },
  { value: 'sz', label: '苏州', pinyin: 'suzhou' },
  { value: 'nj', label: '南京', pinyin: 'nanjing', disabled: true },
];

function CityField() {
  return <Combobox aria-label="城市" name="city" items={cities} defaultValue="hz" />;
}

function CityPicker({ value, onValueChange }: {
  value: string | null;
  onValueChange: (value: string) => void;
}) {
  const combobox = useCombobox({
    items: cities, value, onValueChange,
    filter: (item, query) => item.label.includes(query) || item.pinyin.includes(query.toLowerCase()),
  });
  return (
    <>
      <ComboboxInput combobox={combobox} aria-label="城市" />
      <Portal>
        <ComboboxContent combobox={combobox}>
          {combobox.filteredItems.map(item => (
            <ComboboxOption key={item.value} combobox={combobox} value={item.value}>
              {item.label}
            </ComboboxOption>
          ))}
          {!combobox.filteredItems.length && <div role="status">没有匹配的城市</div>}
        </ComboboxContent>
      </Portal>
    </>
  );
}
```

- **状态与表单。** 选中值和展开状态分别沿用 Select 的受控与非受控参数。传入 `name` 只提交已选项的值。搜索时即使已选项被过滤掉，提交值也保持不变。表单重置恢复非受控初值。
- **搜索。** [useCombobox](packages/react/src/combobox/use-combobox.ts) 区分搜索词 `query`、当前高亮项 `active` 和已选值 `value`。中文输入法确认后才更新筛选。默认忽略首尾空白和大小写，按标签做包含匹配。空搜索词显示全部选项，其他情况可以用 `filter(item, query)` 自定义匹配。完整组件用 `emptyText` 设置无结果提示。
- **键盘与焦点。** 点击输入框、键入或按上下方向键展开。方向键循环浏览可用项，展开时 Home 和 End 跳到首尾。Enter 或点击确认，焦点保留在文本框。Esc、Tab 或点击外部取消搜索，Tab 继续移动焦点。
- **布局与水合。** 默认原地渲染，服务端输出已选标签并隐藏列表。需要跨容器时只用 Portal 包裹列表，挂载后由 `trackPosition` 跟随输入框。参见 [Registry](registry/ui/combobox.tsx)、[Playground](apps/playground/src/ComboboxExamples.tsx) 和[测试](tests/combobox.test.tsx)。

## MultiSelect

[MultiSelect](packages/react/src/multi-select/multi-select.tsx) 用可搜索的复选框列表选择多个值。每项提供唯一字符串 `value`、显示文本 `label` 和可选的 `disabled`。用 `aria-label` 或 `aria-labelledby` 为触发按钮和面板命名。

```tsx
import {
  MultiSelect, MultiSelectContent, MultiSelectTrigger, Portal, useMultiSelect,
} from '@kingne/ui-engine-react';

const teams = [
  { value: 'design', label: '设计' },
  { value: 'dev', label: '研发' },
  { value: 'ops', label: '运营', disabled: true },
];

function TeamField() {
  return <MultiSelect aria-label="团队" items={teams} name="team" defaultValue={['dev']} />;
}

function TeamFilter({ value, onValueChange }: {
  value: string[];
  onValueChange: (next: string[]) => void;
}) {
  const multiSelect = useMultiSelect({ items: teams, value, onValueChange });
  return (
    <>
      <MultiSelectTrigger multiSelect={multiSelect} aria-label="团队" placeholder="全部团队" />
      <Portal>
        <MultiSelectContent multiSelect={multiSelect} aria-label="团队" searchPlaceholder="搜索团队" />
      </Portal>
    </>
  );
}
```

- **选择。** 勾选立即生效，面板保持打开。使用 `defaultValue` 初始化非受控选择，或用 `value` 和 `onValueChange` 受控。面板可单独用 `defaultOpen` 或 `open` 与 `onOpenChange` 管理。完成、Esc 和点击外部收起面板并保留选择。
- **搜索与键盘。** 展开后焦点移入搜索框，Tab 移到复选框，空格切换勾选。中文输入法确认后才过滤。默认按标签匹配，忽略大小写和首尾空白，也可提供 `filter(item, query)`。搜索隐藏的选项保留选择。“清空选择”会取消全部可用选项，包含搜索隐藏的选项，禁用项保持原状。
- **表单。** 触发按钮旁按选项顺序渲染同名隐藏字段，使用 `new FormData(form).getAll('team')` 读取。禁用选项和禁用组件不提交。可用 `form` 指向外部表单。表单重置恢复非受控初值。
- **自由组合。** [useMultiSelect](packages/react/src/multi-select/use-multi-select.ts) 暴露 `group`、`popover`、`selected`、`value`、`query`、`setQuery` 和 `filteredItems`。默认原地渲染，需要跨容器时只将面板放入 Portal。参见 [Registry](registry/ui/multi-select.tsx)、[Playground](apps/playground/src/MultiSelectExamples.tsx) 和[测试](tests/multi-select.test.tsx)。

## TreeSelect

[TreeSelect](packages/react/src/tree-select/tree-select.tsx) 在 Popover 中组合搜索框和 [Tree](#tree)。用 `label` 为按钮、浮层和树命名。默认通过 Portal 挂到 `document.body`，也可传 `container`。服务端输出包含当前选择的按钮，水合后再挂载浮层。

```tsx
'use client';

import { useState } from 'react';
import { TreeSelect } from '@kingne/ui-engine-react/ui';

const cities = [
  { value: 'zj', label: '浙江省', children: [
    { value: 'hz', label: '杭州' },
    { value: 'nb', label: '宁波' },
    { value: 'wz', label: '温州', disabled: true },
  ] },
];

export function DeliveryCities() {
  const [value, setValue] = useState(['hz']);
  return (
    <TreeSelect label="配送城市" items={cities} multiple
      value={value} onValueChange={setValue}
      defaultExpanded={['zj']} searchPlaceholder="搜索省份或城市" />
  );
}
```

- **状态与选择**　选择、展开和浮层开关分别使用 `value`、`expanded`、`open` 与对应的 `on…Change` 回调。也可以分别使用 `defaultValue`、`defaultExpanded`、`defaultOpen`。单选允许选择分支或叶子，选中后请求关闭。开启 `multiple` 后返回按树顺序排列的叶子值，面板保持打开，点“完成”关闭。
- **搜索**　默认忽略首尾空格和大小写，中文输入法确认后才过滤。匹配子节点时自动展开祖先路径，匹配分支时显示整个子树。搜索期间半选状态和父级勾选只针对结果中的可用叶子。上例中，搜索“宁波”再勾选“浙江省”会保留已选的杭州。禁用子树始终跳过。清空查询或浮层实际关闭时恢复原来的展开状态。
- **自定义文本**　字符串和数字标签直接用作搜索与按钮摘要，其他标签默认使用节点值。可通过 `getItemText(item)` 提供纯文本，通过 `filter(item, query)` 自定义匹配规则。用 `placeholder`、`searchPlaceholder` 和 `emptyText` 设置选择提示、搜索提示与无结果文案。
- **键盘**　触发按钮上按上下键打开并聚焦搜索框。输入关键词后按 Enter 选择首个直接匹配的可用节点。搜索框的下键和上键分别进入首个和末个可用行。树内沿用 Tree 的键盘行为，在第一行按上键可回到搜索框。Esc 关闭，Tab 可以移出面板。
- **自由组合**　调用 [useTreeSelect](packages/react/src/tree-select/use-tree-select.ts)，把同一个 `picker` 传给 `TreeSelectTrigger` 和 `TreeSelectContent`，显式用 `Portal` 包裹后者。也可以自行绑定 `picker.tree`、`picker.popover`、`setQuery` 和 `select`。参见 [Playground](apps/playground/src/TreeSelectExamples.tsx)、[Registry](registry/ui/tree-select.tsx) 和[行为测试](tests/tree-select.test.tsx)。

## Cascader

[Cascader](packages/react/src/cascader/cascader.tsx) 按列展示多级选项。用 `label` 为触发器、浮层和树命名。数据沿用 [Tree](#tree) 的 `value`、`label`、`children` 和 `disabled`。同级的 `value` 需要唯一，不同分支可重复使用相同的值。

```tsx
'use client';

import { useState } from 'react';
import { Cascader } from '@kingne/ui-engine-react/ui';

const rooms = [
  { value: 'east', label: '东区', children: [
    { value: 'floor2', label: '二楼', children: [
      { value: 'lake', label: '湖畔厅' },
      { value: 'pine', label: '松涛厅', disabled: true },
    ] },
  ] },
];

export function MeetingRoom() {
  const [path, setPath] = useState<string[] | null>(null);
  return <Cascader label="会议地点" items={rooms} value={path} onValueChange={setPath} />;
}
```

- **单选**　点击父项名称进入下一列，切换分支会替换右侧各列。选择湖畔厅时提交 `['east', 'floor2', 'lake']` 并请求关闭。空值用 `null` 表示。
- **多选**　开启 `multiple`，用路径数组表示选择，例如 `defaultValue={[['east', 'floor2', 'lake']]}`。点击父项复选框可批量切换该分支的可用叶子。父项支持半选，禁用子树跳过导航和批选。每次操作立即回传按树顺序排列的叶子路径，点“完成”关闭。
- **受控状态**　选择和可见性分别用 `value`、`onValueChange` 以及 `open`、`onOpenChange` 控制。也可以分别传入 `defaultValue` 和 `defaultOpen`。受控父组件拒绝关闭时保留搜索与浏览位置。
- **路径搜索**　以完整路径显示匹配的叶子，支持用空格分隔关键词，例如“东区 湖畔”。清空搜索恢复浏览列，跨分支的选择会保留。用 `getItemText(item)` 指定标签文本或通过 `filter(path, query)` 按节点值路径自定义匹配。
- **键盘**　打开时聚焦搜索框，上下键进入选项，列内按上下键、Home 和 End 移动。右键进入下一级，左键返回父项，RTL 下方向互换。回车进入分支或选择叶子，多选时空格切换勾选。Esc 关闭并返回触发器。
- **自由组合**　将 [useCascader](packages/react/src/cascader/use-cascader.ts) 的结果作为 `picker` 传给 `CascaderTrigger` 和 `CascaderContent`，可自行用 `Portal` 指定挂载位置。完整组件默认挂到 `document.body`，支持 `container`。服务端输出包含已选路径的触发按钮，水合后挂载面板。参见 [Playground](apps/playground/src/CascaderExamples.tsx)、[Registry](registry/ui/cascader.tsx) 和[行为测试](tests/cascader.test.tsx)。

## Transfer

[Transfer](packages/react/src/transfer/transfer.tsx) 在两个列表间移动选项。用 `aria-label` 或 `aria-labelledby` 为整组控件命名，每项提供唯一的字符串 `value` 和可搜索的 `label`。

```tsx
import { useState } from 'react';
import { Transfer } from '@kingne/ui-engine-react/ui';

const members = [
  { value: 'lin', label: '林悦 · 交互设计' },
  { value: 'xu', label: '许川 · 前端开发' },
  { value: 'shen', label: '沈宁 · 主持人', disabled: true },
];

function Attendees() {
  const [value, setValue] = useState(['shen']);
  return (
    <Transfer aria-label="评审名单" items={members}
      sourceTitle="候选成员" targetTitle="参会成员"
      value={value} onValueChange={setValue} />
  );
}
```

- **名单与勾选**　`value` 保存目标侧的键。非受控用法传 `defaultValue`。两侧各自保留临时勾选，勾选本身不会改变名单。每次有效穿梭按 `items` 顺序请求一次新名单。父组件拒绝时保留勾选，接受后移入另一侧的项默认未勾选。禁用项留在原侧。
- **筛选范围**　两侧分别用 TextInput 搜索，默认忽略首尾空白和英文字母大小写，可用 `filter(item, query)` 自定义匹配。标题显示本侧总数，全选旁显示当前可见的已勾选数和可用数。全选、半选和穿梭仅计算可见且可用的项。清空搜索可找回被隐藏的勾选。
- **键盘**　在搜索框按 ↓ 或 ↑ 进入首项或末项，Esc 清空搜索。在列表用 ↑、↓、Home、End 移动焦点并跳过禁用项。空格切换勾选，Enter 移动本侧勾选项。移动后焦点留在原侧，有可用行时可继续操作。
- **自由组合**　将 [useTransfer](packages/react/src/transfer/use-transfer.ts) 的结果显式传给 `<TransferList transfer={transfer} side="source" />` 和 `<TransferButton transfer={transfer} to="target" />`。交换 `source` 和 `target` 可组成反向操作。纯 Hook 用法可直接绑定两侧的 `items`、`group`、`query`、`setQuery`、`canMove` 和 `transfer.move(to)`。服务端输出两侧初始列表，水合复用原有输入框。参见 [Playground](apps/playground/src/TransferExamples.tsx)、[Registry](registry/ui/transfer.tsx) 和[行为测试](tests/transfer.test.tsx)。

## TagsInput

[TagsInput](packages/react/src/tags-input/tags-input.tsx) 用于录入自由文本标签。用 `aria-label` 或 `aria-labelledby` 为输入框命名。输入草稿与已确认的标签分别保存。

```tsx
import { TagsInput, TagsInputField, TagsInputItem, useTagsInput } from '@kingne/ui-engine-react';

function ArticleTags() {
  return (
    <TagsInput aria-label="文章标签" name="tag"
      defaultValue={['界面设计', '交互']} placeholder="输入标签" />
  );
}

function Keywords({ value, onValueChange }: {
  value: string[];
  onValueChange: (next: string[]) => void;
}) {
  const tags = useTagsInput({ value, onValueChange });
  return (
    <>
      <TagsInputField tags={tags} aria-label="关键词" />
      <button type="button" onClick={() => tags.add('React')}>添加 React</button>
      {tags.value.map(tag => <TagsInputItem key={tag} tags={tags} value={tag} />)}
    </>
  );
}
```

- **输入。** 有草稿时按回车、中文逗号或英文逗号确认。粘贴包含逗号或换行的文本会按当前选区插入并一次提交，单段文本保留原生粘贴行为。中文输入法组合期间保留草稿。标签去除首尾空白、忽略空项、区分大小写，并按首次出现的顺序去重。
- **删除。** 输入框为空时按退格删除最后一项。点击标签的删除按钮后焦点回到输入框。调用方可以在 `onKeyDown`、`onPaste` 或独立标签的 `onRemoveClick` 中调用 `preventDefault()` 取消相应操作。
- **状态。** `defaultValue` 初始化非受控标签，`value` 和 `onValueChange` 用于受控模式。父组件拒绝新增时保留草稿。使用 [useTagsInput](packages/react/src/tags-input/use-tags-input.ts) 时，`commit()` 确认当前草稿，`add(tag)` 直接添加一个推荐词并保留草稿，`remove(tag)` 和 `clear()` 分别删除一项或全部已确认标签。
- **表单。** `name` 为每个已确认标签生成一个同名隐藏字段，使用 `new FormData(form).getAll('tag')` 读取。草稿不提交，`readOnly` 保留提交值，`disabled` 排除提交值。重置清空草稿并恢复非受控初值。完整组件的 `ref` 指向文本框。参见 [Registry](registry/ui/tags-input.tsx)、[Playground](apps/playground/src/TagsInputExamples.tsx) 和[测试](tests/tags-input.test.tsx)。

## Pagination

[Pagination](packages/react/src/pagination/pagination.tsx) 用于在当前界面内切换数据页。用 `aria-label` 或 `aria-labelledby` 为导航命名。调用方提供总页数 `pageCount`，负责按页取数。页码从 1 开始，总页数为 0 时 Hook 返回 `page = 0`，隐藏页码并禁用前后翻页。

```tsx
import { Pagination, PaginationButton, usePagination } from '@kingne/ui-engine-react';

function Archive() {
  return <Pagination aria-label="归档记录分页" pageCount={24} defaultPage={6} />;
}

function Preview({ page, onPageChange }: { page: number; onPageChange: (page: number) => void }) {
  const pagination = usePagination({ pageCount: 12, page, onPageChange });
  return (
    <nav aria-label="草稿分页">
      <PaginationButton pagination={pagination} page="previous" />
      <span>{pagination.page} / {pagination.pageCount}</span>
      <PaginationButton pagination={pagination} page="next" />
    </nav>
  );
}
```

- **状态。** `defaultPage` 初始化非受控页码，`page` 与 `onPageChange` 组成受控用法。总页数减少时显示有效范围内最近的一页，非受控模式会保留调整后的页码。范围变化不会触发用户翻页回调。
- **导航。** 默认布局最多显示 7 个页码或省略号，保留首页、末页和当前页。原生按钮支持 Tab、Enter 与空格，当前页标记为 `aria-current="page"`。禁用、重复、越界及被 `preventDefault()` 取消的操作均不触发翻页。
- **自定义。** [usePagination](packages/react/src/pagination/use-pagination.ts) 返回 `items`、`getButtonAttributes(target)` 和 `goTo(target)`。目标可以是页码、`'previous'` 或 `'next'`。可使用独立按钮，也可自行绑定原生事件。参见 [Registry](registry/ui/pagination.tsx)、[Playground](apps/playground/src/PaginationExamples.tsx) 和[测试](tests/pagination.test.tsx)。

## Tree

[Tree](packages/react/src/tree/tree.tsx) 接收递归的 `TreeNode[]`。每个节点有稳定、整棵树唯一的字符串 `value` 和用于显示的 `label`，可选 `children` 和 `disabled`。没有子节点或传入空数组时按叶子处理。给树提供 `aria-label` 或 `aria-labelledby`。

```tsx
'use client';

import { useState } from 'react';
import { Tree } from '@kingne/ui-engine-react/ui';

const items = [{
  value: 'docs', label: '项目文档',
  children: [
    { value: 'read', label: '查看' },
    { value: 'edit', label: '编辑' },
    { value: 'delete', label: '删除', disabled: true },
  ],
}];

export function Permissions() {
  const [value, setValue] = useState(['read']);
  return (
    <Tree aria-label="文档权限" items={items} multiple
      value={value} onValueChange={setValue} defaultExpanded={['docs']} />
  );
}
```

- **状态归属**　选择用 `value` 和 `onValueChange` 受控，展开用 `expanded` 和 `onExpandedChange` 受控。两者分别支持 `defaultValue` 和 `defaultExpanded`。受控时回调只提出请求，父组件传回新值后生效。挂载期间保持各自的受控模式和单选或多选模式稳定。
- **单选**　默认可选中分支或叶子，值为字符串或 `null`。点击名称选中，重复选中不触发回调。点击箭头只改变展开状态，收起时保留后代的展开和选择记录。
- **多选**　开启 `multiple` 后，输入可以用分支值代表所有可选后代。回调只返回按树中顺序排列的叶子值。勾选半选分支会选满，勾选已全选的分支会清空。父节点根据全部可选后代推导，包括收起后不可见的部分。禁用节点及其子树跳过导航和级联，已有的禁用叶子值保留。
- **键盘**　整棵树共用一个 Tab 入口。上下键依次移动焦点，Home 和 End 跳到首尾。右键展开分支或进入第一个可用子节点，左键收起分支或返回父节点，RTL 下左右键互换。按空格或 Enter 选择。外部收起当前分支时，焦点回到仍可见的祖先。
- **自由组合**　用 [useTree](packages/react/src/tree/use-tree.ts) 获取状态，将同一个 `tree` 传给 `TreeRoot` 和按 `tree.visibleItems` 排列的 `TreeItem`。每行传入 `value`，子内容可自定义。自选 DOM 时可读取 `tree.attributes`、`tree.getItemAttributes(value)`，显式绑定 `select`、`toggleExpanded` 和导航动作。参见 [Playground](apps/playground/src/TreeExamples.tsx)、[Registry](registry/ui/tree.tsx) 和[行为测试](tests/tree.test.tsx)。

## Table

[Table](packages/react/src/table/table.tsx) 使用原生表格元素。每列用唯一的 `id` 标识，`header` 定义标题，`cell(row)` 渲染内容。提供 `compare(a, b)` 的列可以排序。为表格传入 `aria-label` 或 `aria-labelledby`，用 `getRowKey` 返回稳定的行标识，保证排序后同一条记录仍对应原来的 DOM 节点。

```tsx
import { Table, type TableColumn } from '@kingne/ui-engine-react';

type DocumentRow = { id: number; title: string; views: number };
const columns: TableColumn<DocumentRow>[] = [
  { id: 'title', header: '文档', cell: row => row.title },
  { id: 'views', header: '浏览量', cell: row => row.views, compare: (a, b) => a.views - b.views },
];

function Documents({ rows }: { rows: readonly DocumentRow[] }) {
  return (
    <Table aria-label="文档库" columns={columns} rows={rows} getRowKey={row => row.id}
      defaultSort={{ column: 'views', direction: 'descending' }} emptyText="没有匹配的文档" />
  );
}
```

- **交互。** 点击表头按钮或按 Enter、空格，依次切换升序、降序和原始顺序。换列时从升序开始。只有当前排序列带有 `aria-sort`。设置 `disabled` 可暂停排序操作。
- **状态。** 非受控模式使用 `defaultSort` 初始化。受控模式传入 `sort` 和 `onSortChange`，用 `null` 表示原始顺序。排序使用数组副本，同值记录保留输入顺序。更新数据时传入新数组。
- **组合。** [useTable](packages/react/src/table/use-table.ts) 返回排序后的 `rows`。将同一个 `table` 传给 `TableHead` 和 `TableBody`，也可在自定义的 `th` 上展开 `table.getHeaderAttributes(id)`，内部放置 `TableSortButton`。纯 Hook 用法由调用方显式绑定 `table.toggleSort(id)`。
- **筛选与翻页。** 先把筛选后的全部记录传给 `useTable`，再把 `table.rows.slice(start, end)` 传给 `TableBody` 的 `rows`。筛选或排序变化时由调用方重置页码。参见 [Playground 文档库](apps/playground/src/TableExamples.tsx)、[Registry](registry/ui/table.tsx) 和[测试](tests/table.test.tsx)。

## useRowSelection

[useRowSelection](packages/react/src/use-row-selection.ts) 用稳定的字符串键记录跨页选择。先筛选、排序和分页，再把当前页的 `rows` 传给 Hook。将 `selection.page` 传给现有的 `CheckboxGroupAll` 和 `CheckboxGroupItem`。选择列由调用方提供，Table 和分页组件各自保持独立。

```tsx
import { CheckboxGroupAll, CheckboxGroupItem, Table, useRowSelection } from '@kingne/ui-engine-react';

type FileRow = { id: string; title: string; locked: boolean };

function FilePage({ rows }: { rows: readonly FileRow[] }) {
  const selection = useRowSelection({
    rows,
    getRowKey: row => row.id,
    isRowDisabled: row => row.locked,
    defaultValue: ['brief'],
  });

  return (
    <>
      <Table
        aria-label="导出文件"
        rows={rows}
        getRowKey={row => row.id}
        columns={[
          {
            id: 'selection',
            header: <CheckboxGroupAll group={selection.page} aria-label="全选本页" />,
            cell: row => (
              <CheckboxGroupItem group={selection.page} value={row.id} aria-label={row.title} />
            ),
          },
          { id: 'title', header: '文件', cell: row => row.title },
        ]}
      />
      <output>本页已选 {selection.page.value.length} 项，共选 {selection.value.length} 项</output>
    </>
  );
}
```

- **跨页状态。** `selection.value` 按选择顺序返回去重后的全部键，`selection.isSelected(key)` 可查询其他页。每一行的键要跨页唯一，数字 ID 可以用 `String(row.id)` 转换。翻页时保持 Hook 所在组件挂载。筛选、暂时移出当前页和翻页都保留选择。
- **当前页操作。** `selection.page.value` 按当前行顺序列出本页已选键。`page.toggle(key)`、`page.setChecked(key, checked)`、`page.selectAll()` 和 `page.clearAll()` 只改变当前页的可用行。禁用行保留原有状态，全选和半选只统计可用行。空页和全禁用页的表头复选框不可操作。一次全选最多触发一次回调。
- **状态归属。** 非受控模式的 `selection.reset()` 恢复所有页的初值。受控模式传入 `value` 和 `onValueChange`，父组件可以拒绝更新。永久删除记录时由父组件移除对应的键。原生表单只提交已挂载且可用的具名复选框，跨页批量操作请读取 `selection.value`。
- **示例与验证。** 参见 [Playground](apps/playground/src/RowSelectionExamples.tsx)、[行为测试](tests/row-selection.test.tsx) 和 [SSR 示例](tests/fixtures/ssr-row-selection.tsx)。

## Registry 默认动画

使用安装包时，预编译样式已包含以下动画。复制 Registry 源码时，在 Tailwind CSS v4 入口中紧接 `@import "tailwindcss";` 引入 [animations.css](registry/styles/animations.css)，参考 [Playground](apps/playground/src/index.css)。只需引入一次。Headless 组件和纯 Hook 用法默认不带动画。

| Registry 组件 | 默认 `data-ui-motion` | 效果 |
|---|---|---|
| TimeInput、TimePickerTrigger、TimeRangePickerTrigger、FileInput、Rating、RatingItem、Button、Calendar、CalendarGrid、CalendarDay、DatePickerTrigger、DateTimePickerTrigger、DateRangePickerTrigger、DateTimeRangePickerTrigger、Toggle、Slider、NumberInput、DateInput、TextInput、PasswordInput、PasswordInputField、PasswordInputToggle、OtpInput、Textarea、ComboboxInput、MultiSelectTrigger、TagsInput、TagsInputField、TagsInputItem、PaginationButton、TableSortButton、TabsTrigger、AccordionTrigger | `colors` | 150ms 颜色过渡 |
| Spinner、Button 加载图标 | `spin` | 旋转 |
| Skeleton | `pulse` | 透明度循环变化 |
| SegmentedControl | `segments` | 直属选项的颜色过渡 |
| Drawer、DrawerContent | `drawer` | 从指定方向进入，持续 200ms |
| Switch | `switch` | 150ms 轨道颜色和滑块位移过渡 |
| AlertDialog、Collapsible、CollapsibleContent、Toast、ToastItem、TimePicker、TimePickerContent、TimeRangePicker、TimeRangePickerContent、DatePicker、DatePickerContent、DateTimePicker、DateTimePickerContent、DateRangePicker、DateRangePickerContent、DateTimeRangePicker、DateTimeRangePickerContent、TabsPanel、AccordionPanel、Dialog、DialogContent、Popover、PopoverContent、ComboboxContent、MultiSelectContent | `panel-enter` | 显示时从下方 4px 淡入，持续 160ms |
| TabsIndicator | `indicator` | 200ms 位置与宽度或高度过渡 |
| Tabs | `tabs` | 根元素为直属标签按钮和面板启用上述效果 |
| Pagination | `pagination` | 直属分页按钮的颜色过渡 |
| Tree、独立的 TreeItem | `tree`、`colors` | 树节点的颜色过渡 |
| TreeSelect、TreeSelectContent、独立的 TreeSelectTrigger | `panel-enter`、`colors` | 面板显示时淡入，独立按钮使用颜色过渡 |
| Cascader、CascaderContent、独立的 CascaderTrigger | `panel-enter`、`colors` | 面板显示时淡入，独立按钮使用颜色过渡 |
| Transfer、TransferList、TransferButton | `colors` | 搜索框、复选框和穿梭按钮使用颜色过渡 |
| Table、TableHead | `table` | 表头排序按钮的颜色过渡 |
| Accordion | `accordion` | 标题按钮颜色过渡，面板展开时淡入 |

```tsx
<Switch data-ui-motion="none" />
<Tabs items={items} aria-label="账户设置" data-ui-motion="none" />
<TabsPanel tabs={tabs} value="profile" data-ui-motion="custom-enter" />
<TabsIndicator tabs={tabs} className="[--ui-motion-duration:300ms] [--ui-motion-easing:linear]" />
```

`none` 关闭该组件的默认动画，面板内的 Switch 等独立组件仍可自行声明动画。要分别控制标签和面板，使用独立部件。自定义值由调用方编写对应的属性选择器，例如 `[data-ui-motion="custom-enter"]`。默认动画尊重系统的减少动态效果设置，自定义动画也应遵循该设置。

### 可选的 JS 动画

[animateElement](registry/animations/animate-element.ts) 可以在普通 TypeScript 中直接调用。传入 DOM 元素、关键帧和原生动画参数，返回浏览器的 `Animation`，可直接调用 `pause()`、`play()` 或 `cancel()`。浏览器缺少 `Element.animate` 或系统要求减少动态效果时返回 `null`。播放期间开启减少动态效果会取消动画。

```ts
import { animateElement } from './registry/animations/animate-element';

function showPanel(panel: HTMLElement) {
  panel.hidden = false;
  const animation = animateElement(panel, [{ opacity: 0 }, { opacity: 1 }], 160);
  return () => animation?.cancel();
}
```

在上面的 Tabs 示例中，任选一种指示器放进 `TabsList`。切换效果可参考 [Playground](apps/playground/src/TabsExamples.tsx)。

| 模式 | JSX | 导入路径 |
|---|---|---|
| CSS 动画（默认） | `<TabsIndicator tabs={tabs} />` | `./registry/ui/tabs` |
| JS 动画 | `<AnimatedTabsIndicator tabs={tabs} />` | `./registry/ui/animated-tabs-indicator` |
| 无动画 | `<TabsIndicator tabs={tabs} data-ui-motion="none" />` | `./registry/ui/tabs` |

[AnimatedTabsIndicator](registry/ui/animated-tabs-indicator.tsx) 显式绑定 JS 动画，使用 `data-ui-motion="js"` 避开默认 CSS 过渡。单独给普通元素加这个属性不会启动 JS。指示器首次显示直接对齐，此后用 200ms 过渡位置和尺寸。快速切换从当前画面继续，隐藏、换向或卸载时取消。覆盖为 `none` 或其他值时会解除 JS 绑定。

## 项目结构

- [Core](packages/core/src) 提供同步 Field、subscribeAll 和支持去重、取消、超时的 AsyncField。每次调用 `run` 都要处理 Promise 拒绝，包括任务被替换或取消的情况。
- [DOM](packages/dom/src) 提供独立的布局测量和监听函数，可直接用于原生 DOM。
- [React](packages/react/src) 提供状态 Hook、无样式组件和独立部件。
- [Registry](registry/ui) 提供带样式组件，共用 [主题变量](registry/styles/theme.css)。
- [Playground](apps/playground/src) 提供可搜索的组件目录、用法代码和交互示例。
- [本地打包](scripts/build-library.ts) 生成三个 ESM 压缩包、类型声明和预编译样式。

## 验证

推送到 `main` 后，[GitHub Actions](.github/workflows/pages.yml) 自动执行测试、类型检查、Playground lint 和 Registry 校验。全部通过后才会构建官网与文档，并发布到 [GitHub Pages](https://kingne.github.io/ui-engine/)。[发布说明](apps/playground/README.md#自动部署)介绍了如何确认线上版本。npm 发版保持独立。

```sh
bun run test
bun run typecheck
bun run build
bun run --filter @ui-engine/playground lint
bun run test:package
bun run test:registry
```

运行时测试由 Bun 自动发现，编译期反例在 [tests/contracts.ts](tests/contracts.ts) 中，由 typecheck 检查。

运行 `bun run bench` 可以对比 [Field、Tabs 和 ToggleGroup 的性能](benchmarks/state.tsx)。Bun 编译工作区源码，Node 使用生产版 React 执行，每项预热 3 次后取 11 次的中位数。Tabs 测量一次建索引和一轮连续方向键目标查找，ToggleGroup 测量完整的服务端渲染。浏览器布局、绘制和真实按键延迟需单独测量。请在同一机器和 Node 版本下比较，耗时不作为 CI 的固定阈值。

组件目录、依赖或安装路径发生变化后，运行 `bun run registry:sync`，将根目录的 `registry.json` 与源码一起提交。运行 `npx shadcn@latest registry validate ./registry.json` 检查文件引用。

`bun run build:registry` 单独生成 `dist/registry/r/` 和 Registry 的 npm 压缩包。`bun run test:registry` 重新构建 Registry，逐个隔离安装文件，验证本地依赖、样式、共享文件一致性和所有文档示例的 TypeScript 编译。

`bun run build` 构建 Playground 和本地安装包。`bun run test:package` 重新构建安装包，在临时目录用 npm 离线安装，再用 TypeScript 编译目录中的全部示例，并通过 Node 验证 ESM、样式与 React 服务端渲染。该检查需要本机提供 Node 与 npm。

## 发布到 npm

### 在 GitHub Actions 中选择版本

1. 将准备发布的改动合入 `main`。打开 [Release a new version](https://github.com/kingne/ui-engine/actions/workflows/release-version.yml)，点击 **Run workflow**，选择 `main`。
2. 在 **Version increment** 中选择 `patch`、`minor` 或 `major`。勾选 **Preview only** 可以只查看计算结果，预览任务只有读取权限。
3. **取消勾选 Preview only 后运行会真实发布。** 工作流会创建带注释的标签，运行摘要提供链接，可继续查看 [Publish npm packages](https://github.com/kingne/ui-engine/actions/workflows/publish-npm.yml) 的测试、发包、部署和 Release 创建进度。

| 选择 | 递增规则 | 以 `v0.0.4` 为例 |
| --- | --- | --- |
| `patch` | 修订号加一 | `v0.0.5` |
| `minor` | 次版本号加一，修订号归零 | `v0.1.0` |
| `major` | 主版本号加一，次版本号和修订号归零 | `v1.0.0` |

[版本计算脚本](scripts/release-version.ts) 按版本号选取最高的正式标签，忽略预发布标签。它会检查该标签已合入 `main`、四个包的版本与 npm 的 `latest` 一致、目标版本未被占用。若没有新提交或只有机器人同步版本的提交，会跳过创建和发布。版本任务串行执行，创建标签前再次核对 `main` 的提交号，已有标签不会被覆盖。

由于 [GitHub 对内置令牌的触发限制](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)，创建标签后会显式调度原发布工作流。只有机器人在匹配的标签和提交上发起的调度才能写入。若标签已创建但调度失败，在原版本任务中选择 **Re-run failed jobs**，重试会先查找同一提交和标签的发布记录。发布已经启动后，在对应的发布记录中重试失败任务。

### 手动标签和只读演练

普通 `main` 推送仍只触发网站工作流。在 [Publish npm packages](https://github.com/kingne/ui-engine/actions/workflows/publish-npm.yml) 手动选择 **Run workflow** 并输入标签可以演练完整打包流程，请将 `release_sha` 留空。针对已发布的版本，选择对应代码并勾选 `check_published` 可额外验证公网下载。个人手动演练不会发包、提交、部署或创建 Release。

| 新标签 | 四个包的版本 | npm 渠道 | 公网验证通过后 |
| --- | --- | --- | --- |
| `v1.2.3` | `1.2.3` | `latest` | 同步到 `main`，官网部署成功后创建 GitHub Release |
| `v1.2.3-rc.1` | `1.2.3-rc.1` | `next` | 保持官网的正式版本，跳过 GitHub Release |

需要指定版本或发布预发布版时，也可以直接在已合入 `main` 的提交上推送新标签。下面的命令会触发真实发布，先将示例标签替换为新版本。

```sh
git tag v1.2.3
git push origin v1.2.3
```

[工作流](.github/workflows/publish-npm.yml) 先检查已提交的 Registry，再在临时工作区按标签同步四个包的版本、`CORE_VERSION`、内部依赖和 Registry。测试、类型检查、lint、shadcn 校验、安装及 SSR 测试和 npm 模拟发布全部通过后，发布任务才会按 Core → DOM → React → Registry 的顺序上传同一批压缩包。

### 发布后的版本同步

1. [公网校验](scripts/verify-release.ts)匿名读取 npm 渠道和完整性信息，下载四个压缩包并与已测试的产物逐字节比较。随后从 jsDelivr 下载固定版本的两个索引和全部条目，与 Registry 包内文件比较。遇到同步延迟、网络超时、限流或服务端暂时不可用时，每隔 30 秒重试，等待预算共 15 分钟。内容不一致会立即停止。
2. 正式版在校验通过后检出最新 `main`，确认分支已包含标签提交，执行 `bun run release:prepare "$RELEASE_TAG" --sync-main`。机器人只提交四个包的版本、`CORE_VERSION`、锁文件、Registry 索引和安装文档。有更高版本时拒绝回退。
3. 机器人推送成功后，显式调度 [Pages 工作流](.github/workflows/pages.yml)部署 `main`。这是因为 [GitHub 的工作流触发规则](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)会阻止内置令牌的普通推送再次启动工作流。发布任务跟踪[调度返回的运行编号](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)，核对分支和同步提交，等待构建、部署和两个公网入口的线上检查全部成功。若版本文件已同步，直接检查该提交最近的 Pages 运行，跳过再次提交和部署。

### 部署后的 shadcn CLI 安装验证

正式版的 Pages 部署验证成功后，[发布工作流](.github/workflows/publish-npm.yml)并行检查官网和本次标签固定版本的 jsDelivr。每个任务只有仓库读取权限，使用独立的临时项目和 shadcn CLI 4.24.1。普通 `main` 部署保持原有流程。

1. [验证脚本](scripts/verify-shadcn.ts)准备 React 19、Tailwind CSS v4 和 TypeScript，注册两次 `@ui-engine`，检查原有别名和其他 Registry 配置是否保留。
2. 通过 `list`、`search` 和 `view` 检查目录、日期搜索结果和条目声明的 React 依赖版本。
3. 用 `add` 安装 Button 和 DateTimeRangePicker，检查样式文件和实际安装的 Core、DOM、React 版本，再用项目自己的 `tsc` 编译示例，并用 React 服务端渲染验证两个组件的输出。

本地复查当前已发布的正式版时，在仓库根目录执行以下命令。官网始终跟随最近部署的版本，验证历史版本时只运行 jsDelivr 检查，并将标签换成目标版本。

```sh
tag=$(node -p "'v' + require('./registry/package.json').version")
bun run release:shadcn "$tag" website
bun run release:shadcn "$tag" jsdelivr
```

### GitHub Release 与更新日志

两种来源的安装检查都通过后，[发布脚本](scripts/github-release.ts)用本次正式版本的标签创建 [GitHub Release](https://github.com/kingne/ui-engine/releases)。它会核对标签仍指向发包提交，并通过 [GitHub CLI](https://cli.github.com/manual/gh_release_create) 的 `--verify-tag` 要求标签已存在。普通 `main` 推送、手动演练和预发布版都不会创建 Release。

更新日志包含组件文档、本版 npm 和 Registry 链接，以及 GitHub 自动生成的发布说明。脚本从上一个已合入的正式标签开始，补充最多 100 条主线非合并提交的摘要，略过机器人同步版本的提交。首次发布从仓库起点计算。

- **避免重复创建**时，按标签检查所有分页中的 Release 和草稿，保留已有内容。查询失败会中止。若创建时发生并发冲突，只有再次查到同一标签的 Release 才视为成功。
- **重试失败的任务**时，在原发布记录选择 **Re-run failed jobs**。任一来源安装失败时，另一来源会继续完成检查，Release 暂停创建。重试安装检查不会重新发包或部署。若同步期间 `main` 有新提交，普通推送会拒绝覆盖，重试时从最新 `main` 重新生成。若复用的 Pages 记录缺失或失败，先为对应的 `main` 提交运行或重试 Pages，再重试发布中的失败任务。
- **恢复部分发布**时，只跳过版本和内容校验值都相同的包。同版本内容冲突或渠道已有更高版本时会停止。需要修改已发布内容时使用新版本。
- **发布权限**由四个包各自的 [npm 可信发布](https://docs.npmjs.com/trusted-publishers/) 配置授予，均绑定到 `kingne/ui-engine`、`publish-npm.yml` 和 GitHub 的 `npm` 环境。该环境只允许 `v*.*.*` 标签。只有发布任务拥有 OIDC 写权限，无需长期 npm 令牌。
