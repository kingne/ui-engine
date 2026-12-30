import { Button, CascadeSelect } from '@kingne/ui-engine-react/ui';
import { useState } from 'react';

const regions = [
  {
    value: 'zj',
    label: '浙江',
    children: [
      {
        value: 'hz',
        label: '杭州',
        children: [
          { value: 'xh', label: '西湖区' },
          { value: 'bj', label: '滨江区' },
        ],
      },
      {
        value: 'nb',
        label: '宁波',
        children: [
          { value: 'yz', label: '鄞州区' },
          { value: 'hs', label: '海曙区', disabled: true },
        ],
      },
    ],
  },
  {
    value: 'js',
    label: '江苏',
    children: [
      {
        value: 'nj',
        label: '南京',
        children: [
          { value: 'xw', label: '玄武区' },
          { value: 'gl', label: '鼓楼区' },
        ],
      },
      {
        value: 'sz',
        label: '苏州',
        children: [
          { value: 'gs', label: '姑苏区' },
          { value: 'wz', label: '吴中区' },
        ],
      },
    ],
  },
];

function DeliveryForm() {
  const [submitted, setSubmitted] = useState('');
  return (
    <form
      className="panel min-w-0 p-4 sm:p-6"
      aria-labelledby="cascade-delivery"
      onReset={() => setSubmitted('')}
      onSubmit={(event) => {
        event.preventDefault();
        const paths = new FormData(event.currentTarget).getAll('region');
        setSubmitted(
          paths.map((path) => JSON.parse(String(path)).join(' / ')).join('、') || '未选择地区',
        );
      }}
    >
      <h3 id="cascade-delivery" className="font-semibold">
        多级菜单 · 批量配送
      </h3>
      <p className="mt-2 mb-5 text-sm text-muted-foreground">
        点击名称进入下一级，勾选省市可批量选择配送区县。灰色选项不参与联动。
      </p>
      <CascadeSelect
        aria-label="配送地区"
        items={regions}
        mode="menu"
        multiple
        triggerClassName="w-full"
        name="region"
        defaultValue={[['zj', 'hz', 'xh']]}
        onValueChange={() => setSubmitted('')}
      />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button type="submit" size="sm">
          提交
        </Button>
        <Button type="reset" size="sm" variant="outline">
          重置
        </Button>
        <output className="text-sm text-muted-foreground">{submitted}</output>
      </div>
    </form>
  );
}

function RegionFilter() {
  const [paths, setPaths] = useState<string[][]>([['zj', 'hz', 'bj']]);

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="cascade-filter">
      <h3 id="cascade-filter" className="font-semibold">
        树形选择 · 服务范围
      </h3>
      <p className="mt-2 mb-5 text-sm text-muted-foreground">
        展开杭州，试着勾选西湖区，观察市和省的勾选状态。点击右侧 × 可清空全部选择。
      </p>
      <CascadeSelect
        aria-label="服务地区"
        mode="tree"
        multiple
        placeholder="选择服务地区"
        items={regions}
        value={paths}
        onValueChange={setPaths}
        triggerClassName="w-full"
      />
      <output className="mt-5 block text-sm text-muted-foreground">
        {paths.length
          ? `已选 ${paths.length} 个区县 · ${paths.map((path) => path.join(' / ')).join('、')}`
          : '未选择地区'}
      </output>
    </section>
  );
}

export function CascadeSelectExamples() {
  return (
    <section aria-labelledby="cascade-select-title" className="mt-9">
      <h2 id="cascade-select-title" className="mb-5 text-3xl font-semibold tracking-tight">
        CascadeSelect
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <RegionFilter />
        <DeliveryForm />
      </div>
    </section>
  );
}
