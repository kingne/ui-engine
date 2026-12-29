# UI Engine 架构与组件开发约束

本文适用于手写代码、AI 生成代码和代码评审。**读者从一个交互入口出发，查看当前模块和直接依赖的公开契约，就应能解释这次操作的执行顺序。** 如果必须先查找外层是否包了某个函数、全局队列当前处于什么模式，才能判断一次写入何时生效，就需要调整设计。

## 1. 让执行流程在局部可见

| 原则 | 写代码时如何落实 |
|---|---|
| 状态与依赖显式 | 通过参数、实例字段或具名导入表达依赖。状态的创建位置决定它的生命周期。使用普通对象组合 Field，派生值优先用纯函数计算。 |
| 写入可追踪 | 在具名动作中直接调用 `set`、`update` 或其他具名动作。避免通过字符串事件、隐式事件总线、Proxy 或自动依赖收集串联业务流程。 |
| 执行顺序明确 | 把校验、读写、回调和副作用按实际执行顺序写出来。需要先后关系的步骤放进同一动作，避免依赖多个监听器碰巧按某个顺序注册。 |
| 调度显式 | 在使用处写出微任务、定时器或动画帧边界，展示合并条件、读取哪次输入以及取消方式。普通写入不读取全局调度上下文。 |
| 清理有归属 | 订阅者移除自己的监听器。任务、定时器、动画帧和 DOM 绑定的拥有者负责清理。让注册与清理在同一作用域内可见。 |
| 优先在调用处组合 | 当几行显式、类型安全的代码就能组合已有能力时，将逻辑保留在调用处，允许少量易读的重复。只有多个真实场景反复需要相同的行为和生命周期管理，且执行时机、异常传播和清理规则一致时，才提取公共抽象。 |

例如，排查“点击后为什么没有选中”时，从 [Toggle 的事件入口](packages/react/src/toggle/toggle.tsx) 检查事件是否被取消，再看 [useToggle 的 request](packages/react/src/toggle/use-toggle.ts) 是否禁用、是否同值、谁持有状态，以及何时调用父组件。需要追踪订阅时再进入 [React 适配模块](packages/react/src/use-field.ts)。

例如，读取多个 Field 的最新值时，用普通函数逐个调用 `get()`。需要等每个来源都通知过一次再执行回调时，用 [subscribeAll](packages/core/src/subscribe-all.ts)。只有消费者需要保留上一轮的完整快照时，才在调用处用一个 Field 保存它，并由订阅者负责退订。

## 2. 按职责组织源码

| 位置 | 职责与边界 |
|---|---|
| [Core](packages/core/src) | 提供框架无关的状态和任务管理。普通 TypeScript 可以直接创建、读取、修改和订阅 Field。保持 Core 独立于 React 和浏览器 DOM。 |
| [DOM](packages/dom/src) | 接收 DOM 节点和显式传入的目标，负责布局测量、监听和清理。独立于 React、Field 和动画实现。 |
| [React Adapter](packages/react/src/use-field.ts) | `useFieldState` 惰性持有局部实例，`useField` 订阅读取。只读消费者依赖 `ReadableField`，需要写入时才要求 `WritableField`。 |
| [Portal](packages/react/src/portal.tsx) | 在 React 层通过 `createPortal` 选择挂载位置。容器由调用方提供，独立于 Field、DOM 测量、焦点管理和动画。 |
| [交互 Hook](packages/react/src/toggle/use-toggle.ts) | 返回扁平的状态、动作和可选用的 `attributes`。属性中只提供语义和状态标记，事件由使用者显式绑定。 |
| [Headless 组件](packages/react/src/toggle/toggle.tsx) | 选择原生元素，处理事件顺序、ref、键盘和表单语义。优先复用浏览器行为，避免同一按键触发两次动作。 |
| [Registry](registry/ui) | 用 Tailwind CSS v4 和 CSS 变量提供可复制的样式源码。视觉变体读取原生属性、ARIA 或 `data-*`，不另建一份交互状态。 |
| [Playground](apps/playground/src) 与 [测试](tests) | 展示真实调用路径，用行为测试验证可观察的结果与顺序。 |

组件在 TypeScript 和 JSX 中直接组合。保留调用处对 DOM 结构和事件的控制，避免用 `asChild`、Slot、`cloneElement` 或通用 props 合并器隐藏执行顺序。核心交互优先使用 React、HTML、CSS 和原生 Web API。

### 源码、安装包与示例

- [React 入口](packages/react/src/index.ts) 保持无样式。带样式的 `@kingne/ui-engine-react/ui` 直接复用 [Registry 入口](registry/ui/index.ts)，允许继续按文件复制。只有视觉差异的部件可以直接留在 Registry，避免为它们创建空 Hook 或 Field。
- [样式入口](packages/react/styles.css) 统一引用主题变量与默认动画。构建安装包时只扫描 Registry，避免引入 Playground 专用布局。应用自行决定是否引入预编译 CSS。
- [目录](apps/playground/src/catalog.ts) 中每个条目对应一个预览、一个可交互的示例和一段可复制的代码。更改导出时，用 [独立安装测试](scripts/test-package.ts) 检查构建后的模块、声明文件、样式和示例，避免依赖工作区专用路径。
- [shadcn Registry](apps/playground/registry.ts) 从同一份目录和组件源码生成。每个条目的 URL 可以独立安装，包含实现和基础示例依赖的本地文件。文件写入 `@ui/ui-engine/`，保留项目的主题和现有同名组件。交互行为继续复用已发布的 React 包，按需引入局部动画样式。
- [安装面板](apps/playground/src/RegistryInstall.tsx)遵循 [shadcn 的自定义 Registry 流程](https://ui.shadcn.com/docs/registry/getting-started)。每个项目用 `registry add` 注册一次 `@ui-engine`，之后用 `add @ui-engine/<name>` 添加组件。注册使用 `r/{name}.json` 模板，`r/registry.json` 提供目录。官网地址和固定版本从 [Registry 包](registry/package.json) 读取，切换来源时保留命名空间和自托管子目录。
- CLI 和 npm 示例共享 JSX。子组件与主组件共用文件时，在[导入映射](apps/playground/src/registry-example.ts)登记归属。新增组件后执行 `bun run test:registry`，确保每个示例单独安装也能编译。Registry 保留独立的版本字段和构建入口。通过[版本标签统一发布](README.md#发布到-npm)时，四个包使用同一个版本，并按依赖顺序发布已经通过验证的压缩包。
- [GitHub Registry](registry.json) 直接读取指定提交的源文件。组件应显式导入依赖的动画 CSS 和辅助模块，生成器只负责收集文件并指定安装路径。修改条目或依赖后运行 `bun run registry:sync`，通过[一致性测试](tests/shadcn-registry.test.ts)核对 GitHub、官网和 npm Registry 安装内容。

### 复合组件的设计原则

当多个元素共享交互状态，又需要独立布局或绑定事件时，按各自的 DOM 职责拆分。例如，标签列表可以和操作按钮放在工具栏里，面板可以放在正文中。Toggle、Switch 这类单元素组件保留简单结构。

1. **显式共享状态。** 在共同的使用位置调用一次交互 Hook，将返回值通过具名参数传给各部件，例如 `<TabsTrigger tabs={tabs} value="edit" />`。同一组部件共用同一份状态，多个实例独立。避免通过隐式 Context、子组件挂载顺序或 DOM 查询推断所属实例和业务数据。
2. **明确数据来源。** [useTabs](packages/react/src/tabs/use-tabs.ts) 从 `items` 得到顺序、唯一标识和禁用状态。调用方用同一份数据按序渲染按钮，面板通过稳定的 `value` 关联。按钮注册只提供定位焦点所需的 DOM 引用，卸载或标识变化时清理。
3. **让交互顺序可见。** 每个部件负责自己的原生元素、事件和 ref。以 [TabsTrigger](packages/react/src/tabs/tabs-trigger.tsx) 为例，方向键先交给调用方，检查取消和修饰键后计算目标，再移动焦点。自动模式接着请求选中，手动模式等原生按钮激活。焦点和选中值可以不同。
4. **复用默认组合。** [Tabs](packages/react/src/tabs/tabs.tsx) 用公开部件拼出常用布局。特殊布局直接组合部件，避免为每种排版增加配置项。[Registry](registry/ui/tabs.tsx) 的完整组件与独立部件共享样式，透传原生属性和 ref，交互仍由 Headless 层处理。
5. **保留纯 Hook 用法。** 调用方可以只取状态、动作和语义属性，自选 DOM 并显式绑定键盘、点击、焦点和清理逻辑。无需挂载默认根组件。参考 [Playground](apps/playground/src/TabsExamples.tsx) 中的草稿编辑器和原生色板。

### Portal 与浮层挂载

- **在 JSX 中明确挂载位置。** 组件默认原地渲染，需要迁移的子树由调用方显式包裹 `<Portal>`。例如 [Dialog](packages/react/src/dialog/dialog-content.tsx) 使用原生 `showModal()` 进入浏览器顶层，保留原有 DOM 位置。需要将内容放到外部容器时只包裹 `DialogContent`，触发按钮留在原处。不要给每个浮层重复增加 Portal 参数或隐式读取全局容器。
- **容器有明确的所有者。** 省略 `container` 或传入 `undefined` 时使用 `document.body`。传入 `Element` 或 `DocumentFragment`（含 `ShadowRoot`）时直接挂载到该节点。传入 `null` 时暂停渲染，等待调用方传入可用节点。Portal 不查询、创建或删除挂载容器，也不添加包装节点。
- **区分 React 树和 DOM 树。** Context 和 React 事件沿 React 树传播。样式继承、裁剪、原生表单归属和模态交互范围取决于真实 DOM。模态框内部的浮层应选择可交互的挂载点。Shadow DOM 内的样式由调用方提供。
- **明确水合与重挂载边界。** 服务端与客户端首次渲染均返回空，挂载后再创建 Portal。首屏必须输出的内容保留在原处。切换目标节点会重建子树，需保留的状态放到 Portal 外部。卸载时由 React 清理该子树，保留容器及其他内容。参见[对比示例](apps/playground/src/PortalExamples.tsx)。

### React Effect 的选择与 SSR 兼容性

**先判断是否需要同步外部系统，再判断能否等到浏览器绘制后再同步。** 手写和 AI 生成的组件都按下表选择执行位置。使用 `useLayoutEffect` 时，应能说明推迟执行会让用户看到什么错误画面，或造成什么焦点问题。

| 场景 | 执行位置 | 约束 |
|---|---|---|
| 根据 props 或状态计算显示内容、ARIA 属性 | 渲染期间直接计算 | 保持纯函数，不用 Effect 复制状态或触发二次渲染。 |
| 用户点击、提交表单、请求变更状态 | 事件处理函数或具名动作 | 在动作中明确写入与回调顺序，避免通过监听结果反推用户操作。 |
| 组件需持续同步外部资源，允许稍后生效 | 默认用 [`useEffect`](https://react.dev/reference/react/useEffect) | 例如注册非布局事件、连接外部服务。React 也可能在绘制前执行它，不能依赖它保证绘制后的时机。 |
| DOM 提交后必须在下一次绘制前完成的工作 | 使用 [`useLayoutEffect`](https://react.dev/reference/react/useLayoutEffect) | 例如测量并对齐指示器、同步模态窗口与焦点、挂载 Portal 内容。回调及其中触发的同步更新会阻塞绘制，只保留必要操作。 |

两个 Hook 都在组件或自定义 Hook 顶层无条件调用。把启用条件和节点检查放在回调内，依赖项覆盖回调读取的响应式值。依赖变化时先清理上一次绑定，卸载时释放本次持有的资源。开发环境的 StrictMode 可能额外执行一次初始化和清理，重复挂载后不能残留监听器、定时器、动画或过期回调。

#### 服务端渲染与水合

- **区分 SSR 与服务端组件。** `useEffect` 和 `useLayoutEffect` 的回调都不会在服务端渲染期间执行。使用 React Server Components 时，在需要这些 Hook 的[客户端模块边界](https://react.dev/reference/rsc/use-client)声明 `'use client'`。客户端组件仍可能参与 SSR，不能据此假定浏览器环境已就绪。无需仅为 SSR 引入 `useIsomorphicLayoutEffect` 或按环境切换 Hook。
- **保证[首次水合](https://react.dev/reference/react-dom/client/hydrateRoot)与服务端输出一致。** 模块加载、状态初始化和首轮渲染不得依赖 `window`、`document` 或真实布局。使用相同的初始快照、稳定 ID 和一致的节点、文本及属性。不要用 `typeof window` 分支生成两套首屏 JSX，也不要用 `suppressHydrationWarning` 掩盖可修复的差异。
- **显式设计水合前的界面。** 服务端 HTML 可能在水合前已经可见，`useLayoutEffect` 只能控制客户端提交后的绘制。[Portal](packages/react/src/portal.tsx) 首轮返回空，挂载后才解析默认容器。[DialogContent](packages/react/src/dialog/dialog-content.tsx) 保留关闭的原生节点，提交后按状态调用 `showModal()`。[TabsIndicator](packages/react/src/tabs/tabs-list.tsx) 先隐藏，测量后直接对齐。首屏必需的内容应提供可用的服务端输出。
- **验证完整流程。** 在没有浏览器全局对象的独立进程中导入并渲染组件，再用同一份 HTML 执行 `hydrateRoot`。检查节点复用、水合警告、可恢复错误、挂载后交互与卸载清理。参考 [Portal 水合测试](tests/portal.test.tsx)和[指示器水合测试](tests/indicator-ssr.test.tsx)。涉及实际布局、闪烁或焦点时在真实浏览器中复查。

## 3. 状态归属与同步通知

- **局部状态**由组件实例持有。仅调用 `useFieldState(initial)` 不会订阅。把 `useField(field)` 放在实际需要渲染该值的组件里。
- **共享状态**可以像 [mute.ts](apps/playground/src/mute.ts) 一样在组件外创建。[原生 DOM](apps/playground/src/bind-mute-button.ts) 与 [React](apps/playground/src/SharedField.tsx) 直接使用同一个实例。消费者卸载时只退订，不能清空其他消费者的监听器。SSR 中的用户状态按请求隔离，服务端和 hydration 的初始快照保持一致。
- **受控状态**由外部 props 决定，只有 `undefined` 表示没有传入受控值。类型允许时，`false`、`0`、`''` 和 `null` 都是有效值。动作只发送变更请求，父组件可以拒绝。避免通过 Effect 把 props 镜像到内部 Field。沿用 Toggle 的互斥参数和挂载期间禁止切换模式的约定。

### 一个值由谁提交

支持受控与非受控两种用法时，复用内部 [useControllableField](packages/react/src/use-field.ts)。它负责确定所有者、惰性初始化和 React 订阅。**组件自己决定能否变更、如何比较、提交什么以及何时通知。**

```ts
const { value: pressed, read, local } = useControllableField(
  'useToggle', pressedProp, () => defaultPressed,
);

function request(next?: boolean) {
  if (disabled) return;
  const current = read();
  const value = next ?? !current;
  if (value === current) return;
  local?.field.set(value);
  onPressedChange?.(value);
}
```

- JSX 和 ARIA 读取本次渲染的 `pressed`。动作调用 `read()`，使同一事件中的第二次调用能看到第一次非受控写入。受控时两次都读到父组件提供的值。
- 非受控时 `local` 持有 Field 和初值。默认值的复制、规范化放在纯初始化函数里。表单重置可以写回 `local.initial`，是否需要重新校验由组件决定。受控时 `local` 为 `null`，仍然执行变更回调。
- 按独立的状态归属调用。例如 [Select](packages/react/src/select/use-select.ts) 的选择值和展开状态可以分别受控。父组件拒绝新选择时，本地菜单仍能关闭。输入草稿和键盘高亮等纯局部值可以直接用 `useFieldState` 与 `useField`。

### 选项、搜索和键盘导航

- 对于按 `value` 唯一标识的平铺选项，用 [useOptionIndex](packages/react/src/use-option-index.ts) 一次遍历构建索引。`positions.has(key)` 判断选项是否存在，`positions.get(key)` 返回其在可用项中的位置。位置 `0` 有效，禁用项保留键且没有位置。逐项渲染使用 `isEnabled(key)`，避免在每行重复扫描整个数组。
- 方向、首尾循环、焦点移动和是否选中留在各自的动作里。比较 [Tabs](packages/react/src/tabs/use-tabs.ts) 与 [RadioGroup](packages/react/src/radio-group/use-radio-group.ts) 的 `targetForKey`。层级、跨页选择等不同语义保留独立实现。
- [Combobox](packages/react/src/combobox/use-combobox.ts) 从完整集合解析已选值，从搜索结果计算导航位置。搜索只依赖选项、去掉首尾空白的查询词和过滤函数。单纯移动高亮可以复用结果。
- 将传入的数组和选项当作不可变快照。增删、排序、修改标签或禁用状态时传新数组。过滤函数保持纯净，过滤规则变化时传新函数。缓存只减少重复计算，任何一次重新计算都应得到相同的结果。

### Field 的顺序是稳定契约

[Field](packages/core/src/field.ts) 在任何调用位置都按相同规则执行。先检查同实例重入，再用 `Object.is` 跳过同值写入。新值通过同步校验后，先提交，再同步通知，最后恢复写入标记。

- 通知期间 `get()` 已读到新值。对象更新要替换引用。React 完成 DOM 提交的时间由 React 决定。
- 同一实例在更新计算或通知期间禁止再次写入，包括同值写入。不同实例可同步更新，但应避免循环联动。
- 每次订阅独立，退订幂等。本轮新增监听器从下一轮生效，本轮尚未执行的监听器可以立即取消。
- 用 Set 保存独立的订阅记录。订阅关系变化后，在下一次通知开始时生成遍历快照，之后复用。本轮遍历持有原有快照，退订通过记录上的 `active` 立即生效。快照只保存监听顺序，状态写入和通知仍然同步。
- 首个监听器异常原样向上传播，后续监听停止，已提交的状态保留。用 `finally` 恢复标记。同步通知不经过 Promise 队列，不自动重试或静默忽略异常。

### AsyncField 的异步边界

[AsyncField](packages/core/src/async-field.ts) 在没有进行中任务时调用 `run()`，会同步提交 `pending`，实际任务在微任务中启动。默认按 `Object.is` 逐项比较参数，相同请求复用进行中的 Promise。替换任务时取消旧任务，保持 `pending`，不重复通知。启动前和结果提交前分别检查任务身份，防止已取消的任务启动或过期结果回写。

成功时一次提交包含 `status` 和 `data` 的完整快照，通知后再完成调用方的 Promise。终态监听器抛错会使 `run()` 拒绝，已提交的终态保留。每次调用都要处理拒绝，包括取消和替换。可复用实例清理时使用 `cancel()`，只有确定永久释放的拥有者才调用 `dispose()`。

## 4. 多次写入与 Batch

**当前没有通用 Batch API。** 不引入通过外层 `batch(() => ...)`、全局深度计数或隐式待通知队列改变普通 `set()` 行为的机制。选择更新方式时，先问订阅者能否看到中间状态。

| 需求 | 做法 |
|---|---|
| 多个值必须一起生效 | 用一个 Field 保存完整快照。在局部算出下一份数据，一次提交。 |
| 各值独立变化、独立订阅 | 分成多个 Field。具名动作中按顺序写入，允许监听器观察到中间状态。 |
| 既要独立订阅，又禁止观察中间状态 | 当前多个 `set()` 无法保证原子性。先列出观察者和期望顺序，再评估是否需要新的协调机制。 |

例如位置的两个坐标需要同时生效。先完成计算，再调用一次 `set`，订阅者就能读到同一份坐标。

```ts
import { Field } from '@kingne/ui-engine-core';

const position = new Field({ x: 0, y: 0 });

function moveBy(dx: number, dy: number) {
  const { x, y } = position.get();
  position.set({ x: x + dx, y: y + dy });
}
```

[格式重置](apps/playground/src/App.tsx) 中的两个状态可以独立变化，因此依次调用 `bold.set(false)` 和 `italic.set(false)`。第一步的监听器可能读到旧的斜体状态，也可能抛错阻止第二步执行。React 合并渲染不能为外部订阅者提供跨 Field 的原子性。

若未来确有协调需求，调用处必须能看出参与的实例、准备、提交、通知及失败后的清理顺序。明确同值、重复订阅、通知期间退订和重入的行为，避免跨 `await` 保持隐式批处理上下文。不要把可遗漏通知的静默写入作为普通组件的默认方案。

## 5. 调度与 Scheduler

**当前没有通用 Scheduler API。** 普通交互默认同步执行。有明确时序需求时，在负责该副作用的模块中表达调度策略。

| 时机 | 使用方式 | 调用处应说明的行为 |
|---|---|---|
| 当前同步流程结束后 | `queueMicrotask` 或 Promise 链 | 是否合并重复请求，如何跳过失效任务，异常由谁处理 |
| 指定延迟后 | `setTimeout` | 后续输入是否替换旧定时器，何时 `clearTimeout` |
| 下一次绘制前 | `requestAnimationFrame` | 哪些写入合并到同一帧，读取最新值还是保留首次值，何时取消 |

以下是浏览器端示例。Field 每次变化仍然同步通知，只有这个 DOM 消费者把绘制合并到下一帧。每次绑定持有独立的帧标记，解绑时同时取消订阅和未执行的绘制。

```ts
import type { ReadableField } from '@kingne/ui-engine-core';

function bindPosition(
  element: HTMLElement,
  position: ReadableField<{ x: number; y: number }>,
) {
  let frame: number | null = null;

  function paint() {
    const { x, y } = position.get();
    element.style.transform = `translate(${x}px, ${y}px)`;
  }

  paint();
  const unsubscribe = position.subscribe(() => {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      paint();
    });
  });

  return () => {
    unsubscribe();
    if (frame !== null) cancelAnimationFrame(frame);
  };
}
```

例如同一帧前连续提交两个不同位置，普通订阅者可以收到两次通知。上面的绑定只预约一次绘制，执行时读取第二个位置。若提前解绑，待执行的绘制会被取消。浏览器相关代码留在 DOM 使用方，避免让 Core 加载时依赖浏览器环境。

## 6. 动画设计原则

**交互决定目标状态，视图负责呈现变化。** 例如，用户选中另一个标签时，`select` 沿用原有的受控或非受控流程。React 提交后，旧面板立即隐藏，新面板显示并播放入场动画。快速切换时，下一次选择无需等待上一段动画结束。

- **区分首次定位与后续动画。** 遵循[服务端渲染与水合](#服务端渲染与水合)约束。依赖布局的指示器在客户端提交后先测量、显示，再绑定动画。首次定位直接对齐，后续位置或尺寸变化才播放动画。
- **保持状态提交时机。** Core 不依赖动画。交互 Hook 和 Headless 层提供状态、语义属性与必要的 DOM 引用。不要用定时器或动画完成事件推迟 Field 写入、订阅通知或变更回调。纯视觉中间帧交给浏览器，只有进度本身有业务含义时才考虑共享状态。
- **分开表达状态、布局和动画。** 复用 `aria-pressed`、`checked`、`aria-selected`、`hidden` 和 `data-orientation` 表达状态与方向。静态样式与定位保留在组件中，测量结果通过组件专属 CSS 变量传递。移除动画后仍能得到正确的位置、尺寸和最终样式。
- **Registry 显式声明默认动画。** 在 JSX 中先写 `data-ui-motion` 默认值，再展开调用方的 props，允许传入 `none` 或自定义值。Headless 和纯 Hook 不注入默认动画。复合组件选择器只匹配本组件拥有的结构，例如完整 [Tabs](registry/ui/tabs.tsx) 只作用于直属列表中的按钮和直属面板，避免影响嵌套实例。
- **控制样式优先级。** [默认动画](registry/styles/animations.css) 放在 `@layer components` 中，用 `:where()` 包裹属性选择器，关键帧使用 `ui-` 前缀。使用 `--ui-motion-duration`、`--ui-motion-easing` 调整参数。避免在默认 `className` 中再叠加动画工具类或使用 `!important`。`none` 仅停止匹配默认规则，保留调用方自己的动画。
- **JS 动画显式调用。** [animateElement](registry/animations/animate-element.ts) 只依赖原生 Web Animations API，返回原生动画句柄或 `null`。由视图层显式传入 DOM 引用并管理取消与清理。不要全局扫描 `data-ui-motion` 来执行 JavaScript，也不要让 CSS 与 JS 同时驱动同一属性。
- **复用已有测量结果。** [TabsIndicator](packages/react/src/tabs/tabs-list.tsx) 将选中按钮的 DOM ID 和方向传给 [trackTabsIndicator](packages/dom/src/track-tabs-indicator.ts)，由后者统一测量并将目标位置和尺寸写入 CSS 变量。CSS、JS 和无动画模式共享这份结果。[AnimatedTabsIndicator](registry/ui/animated-tabs-indicator.tsx) 仅在自己的 DOM 节点上[监听测量结果](registry/animations/bind-indicator-motion.ts)和显隐变化。只有中途改选或调整尺寸时才读取当前动画帧，随后取消旧动画并过渡到新目标。卸载时断开监听并取消本实例的动画。
- **无动画时交互完整。** 尊重 `prefers-reduced-motion: reduce`，关闭非必要的过渡和动画，包括伪元素上的滑块移动。默认样式直接表达最终状态。键盘、焦点、可访问性和表单行为不依赖动画是否播放。
- **按需处理生命周期。** 需要退出动画时，分别考虑业务是否打开和 DOM 是否仍需保留。明确退出时的焦点与交互规则，处理无动画、取消、重新打开和卸载，避免旧回调移除新内容。需要测量或主动控制时，在拥有对应 DOM 的视图中启动并清理动画。多个场景的生命周期确实一致后再提取公共能力。

## 7. 新组件与 AI 生成代码的评审清单

开始实现前，用一个真实交互描述输入、状态所有者、提交与通知顺序、外部回调和清理方式。评审时从事件入口顺读代码，逐项核对适用的条目。

- [ ] 能从当前模块找到状态来源、写入点、订阅者入口和生命周期归属，无需猜测全局模式或调用栈外层配置。
- [ ] 能解释禁用、同值、连续操作、父级拒绝和用户事件被取消时的行为。事件对象不会被误当作状态值。
- [ ] 能指出每次通知可读到的快照。跨字段中间状态、监听器抛错和旧任务晚到都有明确处理。
- [ ] 能指出何时同步执行、何时延迟、重复请求如何处理，以及卸载或取消后哪些操作仍可能运行。
- [ ] 每个 Effect 都能指出要同步的外部资源和重新执行的条件。使用 `useLayoutEffect` 时能解释为何必须在绘制前完成，已检查 StrictMode 下的清理和重新绑定。
- [ ] SSR 可在无浏览器全局对象的环境中完成。首次水合复用服务端节点，无水合警告或可恢复错误。依赖 DOM 的行为在客户端提交后生效。
- [ ] 注册与释放成对出现。多实例互不干扰，单个消费者卸载不破坏共享状态。
- [ ] 原生语义、可访问名称、键盘、焦点和表单行为符合组件用途。样式可以独立替换。
- [ ] 复合组件验证了默认布局、独立部件组合和纯 Hook 用法。跨容器的关联正确，多个实例的选中和焦点互不干扰。
- [ ] 使用 Portal 时，挂载位置在调用处可见，已验证容器未就绪、切换目标、卸载和 SSR 水合。检查真实 DOM 中的焦点、样式与交互范围。
- [ ] 动画在默认、`data-ui-motion="none"`、调用方覆盖和减少动态效果设置下均验证过。连续操作不丢失，动画中断或禁用后状态、焦点和可见内容仍然一致。
- [ ] 提取公共抽象前，已列出多个真实用例，说明它们共享的行为和生命周期，以及在调用处直接组合的局限。性能优化有测试、基准或 Profiler 观测支持。
- [ ] 大集合检查了逐项渲染中是否嵌套线性查找，索引能否跟随增删、重排、禁用与筛选变化。修改订阅、列表或导航逻辑时，用 `bun run bench` 在相同环境对比修改前后，分别观察订阅变动、稳定通知、导航查找和完整组件渲染。
- [ ] 用行为测试验证关键顺序，类型反例放入 [tests/contracts.ts](tests/contracts.ts)。按改动运行 [项目验证命令](README.md#验证)，键盘、焦点或表单行为还需在真实浏览器中检查。
