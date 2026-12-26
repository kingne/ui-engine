import { Portal, useCombobox } from '@kingne/ui-engine-react';
import { useState } from 'react';
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxOption,
} from '../../../registry/ui/combobox';

const destinations = [
  { value: 'shanghai', label: '上海' },
  { value: 'beijing', label: '北京' },
  { value: 'nanjing', label: '南京（暂停配送）', disabled: true },
  { value: 'hangzhou', label: '杭州' },
  { value: 'suzhou', label: '苏州' },
  { value: 'guangzhou', label: '广州' },
];

function DestinationForm() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <form
      className="panel p-4 sm:p-6"
      aria-labelledby="destination-title"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('city')));
      }}
      onReset={() => setSubmitted(undefined)}
    >
      <h3 id="destination-title" className="font-semibold">
        非受控 · 配送城市
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        输入“州”筛选城市，按 Enter 确认，Esc 取消。
      </p>
      <label
        className="mt-5 mb-2 block text-sm font-medium"
        htmlFor="destination"
        id="destination-label"
      >
        收货城市
      </label>
      <Combobox
        id="destination"
        aria-labelledby="destination-label"
        items={destinations}
        name="city"
        defaultValue="shanghai"
        placeholder="输入城市名"
        emptyText="没有匹配的城市"
      />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          查看提交值
        </button>
        <button type="reset" className="text-action">
          重置
        </button>
        <output className="font-mono text-xs text-muted-foreground">
          {submitted && `city=${submitted}`}
        </output>
      </div>
    </form>
  );
}

const people = [
  { value: 'lin', label: '林悦', english: 'Lin Yue' },
  { value: 'chen', label: '陈晨', english: 'Chen Chen', disabled: true },
  { value: 'li', label: '李然', english: 'Li Ran' },
  { value: 'wang', label: '王宁', english: 'Wang Ning' },
];

function AssigneePicker() {
  const [value, setValue] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const combobox = useCombobox({
    items: people,
    value,
    onValueChange: setValue,
    open,
    onOpenChange: setOpen,
    filter(item, query) {
      return item.label.includes(query) || item.english.toLowerCase().includes(query.toLowerCase());
    },
  });
  return (
    <section className="panel p-4 sm:p-6" aria-labelledby="assignee-title">
      <h3 id="assignee-title" className="font-semibold">
        受控 · 任务负责人
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        输入中文或拼音搜索，列表通过 Portal 挂载。
      </p>
      <label
        htmlFor={combobox.inputAttributes.id}
        id="assignee-label"
        className="mt-5 mb-2 block text-sm font-medium"
      >
        负责人
      </label>
      <ComboboxInput
        combobox={combobox}
        aria-labelledby="assignee-label"
        placeholder="试试输入 li"
      />
      <Portal>
        <ComboboxContent combobox={combobox}>
          {combobox.filteredItems.map((item) => (
            <ComboboxOption key={item.value} combobox={combobox} value={item.value}>
              {item.label}
              <span className="text-xs text-muted-foreground">
                {item.disabled ? '休假中' : item.english}
              </span>
            </ComboboxOption>
          ))}
          {!combobox.filteredItems.length && <div role="status">没有匹配的成员</div>}
        </ComboboxContent>
      </Portal>
      <div className="mt-5 flex items-center gap-4 text-sm">
        <output className="text-muted-foreground">{combobox.selected?.label ?? '暂未指派'}</output>
        <button
          type="button"
          className="text-action"
          disabled={value === null}
          onClick={() => setValue(null)}
        >
          清除
        </button>
      </div>
    </section>
  );
}

export function ComboboxExamples() {
  return (
    <section aria-labelledby="combobox-title" className="mt-9">
      <h2 id="combobox-title" className="mb-5 text-3xl font-semibold tracking-tight">
        Combobox
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <DestinationForm />
        <AssigneePicker />
      </div>
    </section>
  );
}
