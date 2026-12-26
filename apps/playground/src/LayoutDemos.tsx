import {
  AspectRatio,
  Avatar,
  Badge,
  ButtonGroup,
  Checkbox,
  Flex,
  Grid,
  InputGroup,
  InputGroupAddon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Kbd,
  KbdGroup,
  Label,
  NativeSelect,
  ScrollArea,
  Switch,
  TextInput,
  Toggle,
  Typography,
} from '@kingne/ui-engine-react/ui';
import type { ComponentType } from 'react';

export const layoutDemos: Record<string, ComponentType> = {
  AspectRatio: () => (
    <AspectRatio ratio={16 / 9} style={{ maxWidth: 224, borderRadius: 10 }}>
      <svg viewBox="0 0 224 126" width="100%" height="100%">
        <title>暮色山谷</title>
        <rect width="224" height="126" fill="#f9ceb8" />
        <circle cx="158" cy="43" r="21" fill="#fff3d7" />
        <path d="M0 55 40 33 99 82 156 57 224 89V126H0Z" fill="#c58dad" />
        <path d="M0 92 70 68 116 87 184 53 224 67V126H0Z" fill="#7b62a7" />
        <path d="M0 75 65 92 113 108 205 79 224 85V126H0Z" fill="#413c7e" />
      </svg>
    </AspectRatio>
  ),
  Flex: () => (
    <Flex gap={8} wrap="wrap" align="center">
      <Badge tone="accent">设计</Badge>
      <Badge tone="success">工程</Badge>
      <Badge tone="warning">产品</Badge>
    </Flex>
  ),
  Grid: () => (
    <Grid columns={3} gap={6} style={{ width: '100%', maxWidth: 224 }}>
      {['一', '二', '三', '四', '五', '六'].map((day) => (
        <div
          key={day}
          style={{
            padding: 8,
            borderRadius: 6,
            textAlign: 'center',
            background: 'var(--muted)',
            color: 'var(--foreground)',
          }}
        >
          {day}
        </div>
      ))}
    </Grid>
  ),
  ScrollArea: () => (
    <ScrollArea aria-label="项目目录" style={{ width: 208, height: 104, fontSize: 14 }}>
      {['设计系统', '组件开发', '可用性测试', '使用文档', '版本记录'].map((name) => (
        <div key={name} style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
          {name}
        </div>
      ))}
    </ScrollArea>
  ),
  Typography: () => (
    <Typography>
      <h3>设计指南</h3>
      <p>
        使用 <code>gap</code> 设置间距。
      </p>
      <blockquote>让相关的内容靠近。</blockquote>
    </Typography>
  ),
  Kbd: () => (
    <KbdGroup aria-label="Command Shift P">
      <Kbd>⌘</Kbd>
      <Kbd>Shift</Kbd>
      <Kbd>P</Kbd>
    </KbdGroup>
  ),
  Item: () => (
    <Item variant="outline">
      <ItemMedia>
        <Avatar alt="林夏" fallback="林" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>林夏</ItemTitle>
        <ItemDescription>编辑权限</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Switch aria-label="允许林夏编辑" defaultChecked />
      </ItemActions>
    </Item>
  ),
  ButtonGroup: () => (
    <ButtonGroup aria-label="文字格式">
      <Toggle aria-label="加粗" defaultPressed>
        <b>B</b>
      </Toggle>
      <Toggle aria-label="斜体">
        <i>I</i>
      </Toggle>
      <Toggle aria-label="下划线">
        <u>U</u>
      </Toggle>
    </ButtonGroup>
  ),
  InputGroup: () => (
    <InputGroup aria-label="项目地址" style={{ maxWidth: 224 }}>
      <InputGroupAddon>https://</InputGroupAddon>
      <TextInput aria-label="项目域名" defaultValue="studio" name="domain" />
      <InputGroupAddon>.app</InputGroupAddon>
    </InputGroup>
  ),
  Label: () => (
    <Label required>
      <Checkbox name="terms" required />
      我同意服务条款
    </Label>
  ),
  NativeSelect: () => (
    <NativeSelect name="role" aria-label="成员权限" defaultValue="editor">
      <optgroup label="团队成员">
        <option value="editor">可编辑</option>
        <option value="reader">仅查看</option>
      </optgroup>
      <option value="owner" disabled>
        所有者
      </option>
    </NativeSelect>
  ),
};
