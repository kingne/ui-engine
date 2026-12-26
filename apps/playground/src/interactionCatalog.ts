import type { Entry } from './catalog';

export const interactionEntries: Entry[] = [
  {
    name: 'Carousel',
    title: '轮播',
    description:
      '用前后按钮或左右键切换幻灯片，Home 和 End 跳到首尾。索引从 0 开始，设置 loop={false} 可关闭循环。',
    jsx: `<Carousel
    label="入门步骤"
    slides={['创建工作区', '邀请成员', '发布第一个项目']}
  />`,
  },
  {
    name: 'ToggleGroup',
    title: '切换按钮组',
    description:
      '默认单选，再次点击取消选择。传入 type="multiple" 可多选。方向键移动焦点并跳过禁用项，空格切换。',
    jsx: `<ToggleGroup
    label="文字样式"
    type="multiple"
    defaultValue={['bold']}
    items={[
      { value: 'bold', label: '加粗' },
      { value: 'italic', label: '斜体' },
      { value: 'underline', label: '下划线' },
    ]}
  />`,
  },
  {
    name: 'Resizable',
    title: '可调分栏',
    description:
      '拖动分隔条或用方向键调整首个面板的百分比。Home 和 End 跳到边界。传入 orientation="vertical" 可改为上下分栏。',
    jsx: `<Resizable
    label="文件列表"
    defaultValue={35}
    min={20}
    max={80}
    first={<div style={{ padding: 12 }}>文件</div>}
    second={<div style={{ padding: 12 }}>预览</div>}
  />`,
  },
  {
    name: 'ColorPicker',
    title: '颜色选择器',
    description:
      '打开系统取色面板，按 #rrggbb 格式读取颜色。可使用 name 和 form 关联原生表单，支持提交和重置。',
    jsx: `<label>
    品牌色 <ColorPicker name="brand" defaultValue="#4f46e5" />
  </label>`,
  },
];
