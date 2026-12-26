import { RadioGroupRoot, useRating } from '@kingne/ui-engine-react';
import {
  Badge,
  Button,
  FileInput,
  FormField,
  Rating,
  RatingItem,
  SegmentedControl,
  TextInput,
  TimeInput,
} from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

export function FormFieldExamples() {
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);
  const invalid = name.trim().length < 3;
  return (
    <form
      className="panel grid max-w-lg gap-5 p-6"
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
      }}
      onReset={() => {
        setName('');
        setTouched(false);
      }}
    >
      <FormField
        label="项目名称"
        description="至少输入 3 个字符，可使用中文。"
        required
        error={touched && invalid ? '请填写完整的项目名称。' : ''}
      >
        {(control) => (
          <TextInput
            {...control}
            name="project"
            placeholder="示例项目"
            value={name}
            onValueChange={setName}
            onInvalid={() => setTouched(true)}
            onBlur={() => setTouched(true)}
          />
        )}
      </FormField>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">检查名称</Button>
        <Button type="reset" variant="outline">
          重置
        </Button>
        {touched && !invalid && <Badge tone="success">格式正确</Badge>}
      </div>
    </form>
  );
}

export function TimeInputExamples() {
  const [submitted, setSubmitted] = useState('');
  const [night, setNight] = useState('23:30');
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <form
        className="panel grid content-start gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(String(new FormData(event.currentTarget).get('start')));
        }}
        onReset={() => setSubmitted('')}
      >
        <FormField label="会议开始时间" description="09:00 至 18:00，每 15 分钟一个时段。" required>
          {(control) => (
            <TimeInput
              {...control}
              name="start"
              min="09:00"
              max="18:00"
              step={900}
              defaultValue="09:30"
              onValueChange={() => setSubmitted('')}
            />
          )}
        </FormField>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">查看提交值</Button>
          <Button type="reset" variant="outline">
            重置
          </Button>
          <output className="font-mono text-sm">{submitted}</output>
        </div>
      </form>
      <section className="panel grid content-start gap-4 p-6">
        <FormField label="夜班签到" description="允许从 22:00 到次日 06:00 的时间。">
          {(control) => (
            <TimeInput
              {...control}
              min="22:00"
              max="06:00"
              value={night}
              onValueChange={setNight}
            />
          )}
        </FormField>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={() => setNight('01:30')}>
            设为凌晨 1:30
          </Button>
          <Button variant="ghost" disabled={!night} onClick={() => setNight('')}>
            清空
          </Button>
        </div>
      </section>
    </div>
  );
}

export function FileInputExamples() {
  const [files, setFiles] = useState<readonly File[]>([]);
  const [submitted, setSubmitted] = useState(0);
  return (
    <form
      className="panel grid max-w-xl min-w-0 gap-5 p-6"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).getAll('files').length);
      }}
      onReset={() => {
        setFiles([]);
        setSubmitted(0);
      }}
    >
      <FormField
        label="添加附件"
        description="可多选图片或 PDF。示例只在本地读取文件名和大小。"
        required
      >
        {(control) => (
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <FileInput
              {...control}
              className="flex-1 basis-52"
              name="files"
              accept="image/*,.pdf"
              multiple
              clearable
              onFilesChange={(next) => {
                setFiles(next);
                setSubmitted(0);
              }}
            />
          </div>
        )}
      </FormField>
      {files.length > 0 && (
        <ul className="grid gap-2 text-sm">
          {files.map((file) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="flex items-center justify-between gap-3"
            >
              <span className="truncate">{file.name}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {file.size} B
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">确认选择</Button>
        <Button type="reset" variant="outline">
          重置
        </Button>
        <output className="text-sm">{submitted ? `已确认 ${submitted} 个附件` : ''}</output>
      </div>
    </form>
  );
}

const periods = [
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'year', label: '全年' },
  { value: 'custom', label: '自定义', disabled: true },
];

export function SegmentedControlExamples() {
  const [period, setPeriod] = useState('week');
  const current = periods.find((item) => item.value === period);
  return (
    <div className="panel grid justify-items-start gap-5 p-6">
      <SegmentedControl
        legend="统计周期"
        items={periods}
        value={period}
        onValueChange={setPeriod}
      />
      <output className="flex flex-wrap items-baseline gap-3 text-sm text-muted-foreground">
        {current?.label}完成的任务
        <strong className="text-2xl font-semibold tabular-nums text-foreground">
          {period === 'week' ? 16 : period === 'month' ? 57 : 382}
        </strong>
        项
      </output>
    </div>
  );
}

export function RatingExamples() {
  const [submitted, setSubmitted] = useState('');
  const [value, setValue] = useState<number | null>(2);
  const rating = useRating({ max: 3, value, onValueChange: setValue });
  const labels = ['不满意', '一般', '满意'];
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <form
        className="panel grid gap-5 p-6"
        onReset={() => setSubmitted('')}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(`${new FormData(event.currentTarget).get('score')} 星`);
        }}
      >
        <Rating
          name="score"
          legend="本次服务体验"
          required
          defaultValue={4}
          onValueChange={() => setSubmitted('')}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">提交评分</Button>
          <Button type="reset" variant="outline">
            重置
          </Button>
          <output className="text-sm">{submitted}</output>
        </div>
      </form>
      <div className="panel grid gap-5 p-6">
        <RadioGroupRoot
          group={rating.group}
          legend="自定义评分"
          className="flex gap-1 text-sm [&>legend]:mb-2 [&>legend]:font-medium"
        >
          {rating.scores.map((score) => (
            <RatingItem rating={rating} key={score} score={score} label={labels[score - 1]}>
              ♥
            </RatingItem>
          ))}
        </RadioGroupRoot>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <output>{value === null ? '未评分' : labels[value - 1]}</output>
          <Button variant="outline" disabled={value === null} onClick={() => setValue(null)}>
            清空
          </Button>
        </div>
      </div>
    </div>
  );
}
