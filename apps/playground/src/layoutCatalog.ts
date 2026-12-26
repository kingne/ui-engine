import type { Entry } from './catalog';

export const layoutEntries: Entry[] = [
  {
    name: 'AspectRatio',
    title: '宽高比',
    description: '按宽度与高度的比值预留空间，默认正方形。图片和视频作为直接子元素时自动裁剪填充。',
    jsx: `<AspectRatio ratio={16 / 9} style={{ maxWidth: 224, borderRadius: 10 }}>
    <svg viewBox="0 0 224 126" width="100%" height="100%">
      <title>暮色山谷</title>
      <rect width="224" height="126" fill="#f9ceb8" />
      <circle cx="158" cy="43" r="21" fill="#fff3d7" />
      <path d="M0 55 40 33 99 82 156 57 224 89V126H0Z" fill="#c58dad" />
      <path d="M0 92 70 68 116 87 184 53 224 67V126H0Z" fill="#7b62a7" />
      <path d="M0 75 65 92 113 108 205 79 224 85V126H0Z" fill="#413c7e" />
    </svg>
  </AspectRatio>`,
  },
  {
    name: 'Flex',
    title: '弹性布局',
    description: '控制主轴方向、对齐、换行和间距。gap 接受像素数值或 CSS 长度。',
    parts: 'Flex, Badge',
    jsx: `<Flex gap={8} wrap="wrap" align="center">
    <Badge tone="accent">设计</Badge>
    <Badge tone="success">工程</Badge>
    <Badge tone="warning">产品</Badge>
  </Flex>`,
  },
  {
    name: 'Grid',
    title: '网格布局',
    description: '默认两列。传入正整数可等分列宽，也能直接传入 CSS 网格轨道定义来实现自适应布局。',
    jsx: `<Grid columns={3} gap={6} style={{ width: '100%', maxWidth: 224 }}>
    {['一', '二', '三', '四', '五', '六'].map(day => (
      <div key={day} style={{
        padding: 8, borderRadius: 6, textAlign: 'center',
        background: 'var(--muted)', color: 'var(--foreground)',
      }}>{day}</div>
    ))}
  </Grid>`,
  },
  {
    name: 'ScrollArea',
    title: '滚动区域',
    description:
      '为原生滚动区域指定可访问名称，按 Tab 聚焦后可用方向键滚动。支持纵向、横向和双向滚动。',
    jsx: `<ScrollArea aria-label="项目目录" style={{ width: 208, height: 104, fontSize: 14 }}>
    {['设计系统', '组件开发', '可用性测试', '使用文档', '版本记录'].map(name => (
      <div key={name} style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
        {name}
      </div>
    ))}
  </ScrollArea>`,
  },
  {
    name: 'Typography',
    title: '排版',
    description: '为语义化标题、段落、行内代码、列表和引用添加统一排版。将内容直接放在容器中。',
    jsx: `<Typography>
    <h3>设计指南</h3>
    <p>使用 <code>gap</code> 设置间距。</p>
    <blockquote>让相关的内容靠近。</blockquote>
  </Typography>`,
  },
  {
    name: 'Kbd',
    title: '键盘快捷键',
    description: '用 kbd 元素表示按键，KbdGroup 组合多个键帽。键盘事件由对应的操作入口负责。',
    parts: 'Kbd, KbdGroup',
    jsx: `<KbdGroup aria-label="Command Shift P">
    <Kbd>⌘</Kbd>
    <Kbd>Shift</Kbd>
    <Kbd>P</Kbd>
  </KbdGroup>`,
  },
  {
    name: 'Item',
    title: '列表项',
    description: '自由组合图标、标题、说明和操作。支持无边框、描边和浅色背景三种外观。',
    parts: 'Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, Avatar, Switch',
    jsx: `<Item variant="outline">
    <ItemMedia><Avatar alt="林夏" fallback="林" /></ItemMedia>
    <ItemContent>
      <ItemTitle>林夏</ItemTitle>
      <ItemDescription>编辑权限</ItemDescription>
    </ItemContent>
    <ItemActions><Switch aria-label="允许林夏编辑" defaultChecked /></ItemActions>
  </Item>`,
  },
  {
    name: 'ButtonGroup',
    title: '按钮组',
    description:
      '用原生 fieldset 连接一组按钮。支持横向、纵向布局与整组禁用，按钮各自保留原有操作。',
    parts: 'ButtonGroup, Toggle',
    jsx: `<ButtonGroup aria-label="文字格式">
    <Toggle aria-label="加粗" defaultPressed><b>B</b></Toggle>
    <Toggle aria-label="斜体"><i>I</i></Toggle>
    <Toggle aria-label="下划线"><u>U</u></Toggle>
  </ButtonGroup>`,
  },
  {
    name: 'InputGroup',
    title: '输入框组',
    description:
      '将前后缀与输入框放在同一个边框内。输入框单独设置可访问名称，禁用 fieldset 时所有内置控件都会禁用。',
    parts: 'InputGroup, InputGroupAddon, TextInput',
    jsx: `<InputGroup aria-label="项目地址" style={{ maxWidth: 224 }}>
    <InputGroupAddon>https://</InputGroupAddon>
    <TextInput aria-label="项目域名" defaultValue="studio" name="domain" />
    <InputGroupAddon>.app</InputGroupAddon>
  </InputGroup>`,
  },
  {
    name: 'Label',
    title: '表单标签',
    description:
      '用 htmlFor 关联控件，也可以直接包裹控件。标签的 required 仅显示星号，原生校验需在控件上设置 required。',
    parts: 'Label, Checkbox',
    jsx: `<Label required>
    <Checkbox name="terms" required />
    我同意服务条款
  </Label>`,
  },
  {
    name: 'NativeSelect',
    title: '原生选择框',
    description:
      '保留系统选项界面、键盘导航和表单校验。通过 value 与 onChange 受控，或传入 defaultValue 设置初值。',
    jsx: `<NativeSelect name="role" aria-label="成员权限" defaultValue="editor">
    <optgroup label="团队成员">
      <option value="editor">可编辑</option>
      <option value="reader">仅查看</option>
    </optgroup>
    <option value="owner" disabled>所有者</option>
  </NativeSelect>`,
  },
];
