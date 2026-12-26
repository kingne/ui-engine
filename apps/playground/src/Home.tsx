import {
  DialogClose,
  DialogContent,
  DialogTrigger,
  TabsList,
  TabsPanel,
  TabsTrigger,
  useDialog,
  useTabs,
} from '@kingne/ui-engine-react';
import {
  Button,
  Calendar,
  Checkbox,
  LineChart,
  NativeSelect,
  Progress,
  Statistic,
  Switch,
  TextInput,
} from '@kingne/ui-engine-react/ui';
import { useState } from 'react';
import { entries, slug } from './catalog';
import { Demo } from './examples';
import { palettes } from './palettes';

const tabs = [
  { value: 'gallery', label: '精选示例' },
  { value: 'Table', label: '数据表格' },
  { value: 'FormField', label: '表单' },
  { value: 'DateTimeRangePicker', label: '日期与时间' },
];

export type Accent = { accent: number; setAccent: (n: number) => void };
export function AccentPicker({ accent, setAccent }: Accent) {
  return (
    <fieldset className="accent-picker" aria-label="主题色">
      {palettes.map(([name, light, dark], index) => (
        <button
          key={name}
          type="button"
          title={name}
          aria-label={name}
          aria-pressed={accent === index}
          onClick={() => {
            setAccent(index);
            document.documentElement.style.setProperty('--brand-light', light);
            document.documentElement.style.setProperty('--brand-dark', dark);
          }}
          style={{ color: light }}
        >
          <span />
        </button>
      ))}
    </fieldset>
  );
}

function Waves() {
  return (
    <svg
      className="hero-wave"
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 32 }, (_, i) => i).map((i) => (
        <path
          key={i}
          stroke="currentColor"
          strokeWidth=".85"
          d={`M-10 ${65 + i * 6.6}C140 ${42 + i * 9.3} 239 ${390 - i * 8.3} 492 ${205 + i * 2.4} M960 ${179 + i * 2.7}C1150 ${260 - i * 8.2} 1250 ${-76 + i * 12} 1450 ${114 + i * 5.9}`}
        />
      ))}
    </svg>
  );
}

function ChartCard() {
  const [month, setMonth] = useState('31');
  const current = month === '31';
  const values = current
    ? [
        38, 46, 43, 52, 42, 58, 63, 54, 56, 67, 61, 71, 79, 74, 80, 66, 70, 60, 68, 74, 71, 87, 93,
        79, 82, 97, 89, 92, 91, 105, 113,
      ]
    : [53, 59, 66, 50, 76, 85, 95];
  const data = values.map((value, i) => ({
    label: current ? `5/${i + 1}` : `5/${25 + i}`,
    value: value * 21,
  }));
  return (
    <section className="sample-card">
      <div className="flex items-start justify-between gap-2">
        <Statistic label="总访问量" value={data.reduce((total, day) => total + day.value, 0)} />
        <NativeSelect
          className="mini-select"
          aria-label="访问统计时段"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          <option value="31">近 31 天</option>
          <option value="7">近 7 天</option>
        </NativeSelect>
      </div>
      <p className="mt-2 mb-5 flex items-center gap-2 text-xs text-muted-foreground">
        <strong className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-600">
          <span aria-hidden="true">↗ </span>
          {current ? '18.6' : '12.5'}%
        </strong>
        较上一周期
      </p>
      <LineChart label="访问趋势" data={data} />
    </section>
  );
}

const initialMembers = [
  { id: 0, name: '林夏', email: 'linxia@example.com', role: '管理员' },
  { id: 1, name: '陈沐', email: 'chenmu@example.com', role: '编辑者' },
  { id: 2, name: 'Alex Kim', email: 'alex@example.com', role: '查看者' },
];
const portraits = ['#f6c495', '#afc5fb', '#a2dccc', '#dbbbed'];

function Portrait({ index }: { index: number }) {
  const hair = ['#312328', '#293145', '#572f25', '#693651'][index % 4];
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="size-10 shrink-0 rounded-full">
      <rect width="40" height="40" fill={portraits[index % 4]} />
      <path d="M4 43Q5 30 19 30Q33 30 36 43" fill={index === 1 ? '#4351a4' : '#f8f6ef'} />
      {index % 3 === 0 && <path d="M7 31Q4 8 18 6Q35 3 33 33L27 31L12 32Z" fill={hair} />}
      <rect x="16" y="23" width="8" height="11" rx="4" fill="#e39e7c" />
      <rect x="10" y="8" width="20" height="21" rx="9" fill="#ffd1a7" />
      <path
        d={
          index % 3 === 0
            ? 'M9 20Q6 3 21 5Q33 4 31 21L26 12L25 17L18 13L9 18'
            : 'M10 22L8 15Q5 11 10 9Q9 4 14 6Q20 0 25 5Q33 3 31 11Q34 16 30 21L27 13Q17 17 12 13Z'
        }
        fill={hair}
      />
      <g fill="#352331">
        <circle cx="16" cy="19" r="1.05" />
        <circle cx="24" cy="19" r="1.05" />
      </g>
      {index % 3 === 2 && (
        <g stroke={hair} fill="none">
          <circle cx="16" cy="19" r="3.3" />
          <circle cx="24" cy="19" r="3.3" />
          <path d="M19 19H21" />
        </g>
      )}
      <path d="M18 24Q20 26 22 24" stroke="#94482f" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Team() {
  const [members, setMembers] = useState(initialMembers);
  const dialog = useDialog();
  return (
    <section className="sample-card">
      <div className="mb-5 flex items-center gap-2">
        <h2>团队成员</h2>
        <span className="rounded-md bg-muted px-1.5 text-xs leading-5 text-muted-foreground">
          {members.length}
        </span>
        <DialogTrigger
          dialog={dialog}
          className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
        >
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="9" cy="7" r="4" />
            <path d="M2 21v-2a7 5 0 0 1 14 0v2m3-14v6m-3-3h6" />
          </svg>
          添加成员
        </DialogTrigger>
      </div>
      <DialogContent
        dialog={dialog}
        aria-label="添加成员"
        className="m-auto w-[min(90vw,370px)] rounded-2xl bg-background p-6 text-foreground shadow-xl backdrop:bg-black/40"
      >
        <form
          className="grid gap-4 text-sm"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            setMembers([
              ...members,
              {
                id: members.length,
                name: String(data.get('name')),
                email: String(data.get('email')),
                role: '查看者',
              },
            ]);
            form.reset();
            dialog.close();
          }}
        >
          <h2>添加成员</h2>
          <p className="text-muted-foreground">仅更新当前示例，不发送邮件。</p>
          <label htmlFor="gallery-team-name" className="grid gap-1">
            姓名
            <TextInput id="gallery-team-name" name="name" required maxLength={24} />
          </label>
          <label className="grid gap-1">
            邮箱
            <input
              type="email"
              className="rounded-lg border border-border px-3 py-2"
              name="email"
              required
            />
          </label>
          <div className="flex justify-end gap-3">
            <DialogClose dialog={dialog} className="cursor-pointer">
              取消
            </DialogClose>
            <Button type="submit">添加</Button>
          </div>
        </form>
      </DialogContent>
      <ul className="grid gap-5">
        {members.map(({ id, name, email, role }, i) => (
          <li key={id} className="flex items-center gap-3">
            <Portrait index={i} />
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-medium">{name}</strong>
              <span className="block truncate text-[13px] text-muted-foreground">{email}</span>
            </div>
            <NativeSelect
              className="mini-select"
              aria-label={`${name}的权限`}
              value={role}
              onChange={(e) =>
                setMembers(
                  members.map((member, j) =>
                    i === j ? { ...member, role: e.target.value } : member,
                  ),
                )
              }
            >
              {['管理员', '编辑者', '查看者'].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </NativeSelect>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Todo() {
  const tasks = ['整理设计规范', '检查移动端布局', '发布组件更新'];
  const [checked, setChecked] = useState([true, false, false]);
  const count = checked.filter(Boolean).length;
  return (
    <section className="sample-card">
      <h2 className="flex items-center justify-between">
        今日任务<span className="text-sm font-normal text-muted-foreground">{count} / 3</span>
      </h2>
      <Progress aria-label="任务进度" value={count} max={3} className="my-4 w-full" />
      {tasks.map((task, i) => (
        <label
          className="mb-2.5 flex cursor-pointer items-center gap-2.5 text-sm last:mb-0"
          htmlFor={`task-${i}`}
          key={task}
        >
          <Checkbox
            id={`task-${i}`}
            checked={!!checked[i]}
            onCheckedChange={(next) =>
              setChecked(checked.map((old, j) => (i === j ? next === true : old)))
            }
          />
          <span className={checked[i] ? 'text-muted-foreground line-through' : ''}>{task}</span>
        </label>
      ))}
    </section>
  );
}

function Gallery() {
  return (
    <div className="gallery">
      <div>
        <ChartCard />
        <section className="sample-card">
          <h2>通知设置</h2>
          {['邮件通知', '桌面提醒'].map((name, i) => (
            <label
              htmlFor={`notice-${i}`}
              key={name}
              className="mt-4 flex cursor-pointer items-center justify-between text-sm"
            >
              {name}
              <Switch id={`notice-${i}`} defaultChecked={!i} />
            </label>
          ))}
        </section>
      </div>
      <div>
        <Team />
        <Todo />
      </div>
      <div>
        <Calendar
          className="sample-calendar"
          defaultValue="2026-05-18"
          today="2026-05-12"
          aria-label="计划日期"
        />
        <section className="sample-card">
          <div className="mb-4 flex justify-between text-sm font-medium">
            存储空间<span className="text-muted-foreground">64 GB / 100 GB</span>
          </div>
          <Progress aria-label="存储用量" value={64} className="w-full" />
        </section>
      </div>
    </div>
  );
}

export function Home(theme: Accent) {
  const demo = useTabs({ items: tabs });
  return (
    <>
      <section className="hero">
        <Waves />
        <div className="relative">
          <a href="#overview" className="announce">
            <span />
            {entries.length} 个组件与 Hook <span aria-hidden="true">→</span>
          </a>
          <h1>
            可组合的 <em>React</em> 组件库
          </h1>
          <p>内置精心设计的样式，也可从无样式组件和 Hook 开始，自由搭建你的界面。</p>
          <div className="hero-actions">
            <a href="#guide">
              快速开始{' '}
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3 12H21M14 5l7 7-7 7" />
              </svg>
            </a>
            <a href="#overview">浏览组件</a>
          </div>
        </div>
      </section>
      <section className="home-width">
        <div className="gallery-tools">
          <TabsList tabs={demo} aria-label="示例分类">
            {tabs.map((item) => (
              <TabsTrigger key={item.value} value={item.value} tabs={demo}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <AccentPicker {...theme} />
        </div>
        {tabs.map((item) => (
          <TabsPanel tabs={demo} key={item.value} value={item.value}>
            {item.value === demo.value &&
              (item.value === 'gallery' ? (
                <Gallery />
              ) : (
                <div className="single-example mt-6">
                  <Demo name={item.value} />
                  <a
                    className="mt-5 inline-block text-sm text-primary"
                    href={`#${slug(item.value)}`}
                  >
                    查看 {item.value} 文档 →
                  </a>
                </div>
              ))}
          </TabsPanel>
        ))}
      </section>
    </>
  );
}
