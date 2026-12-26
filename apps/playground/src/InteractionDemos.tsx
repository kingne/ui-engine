import { Carousel, ColorPicker, Resizable, ToggleGroup } from '@kingne/ui-engine-react/ui';
import { type ComponentType, useId, useState } from 'react';

export const interactionDemos: Record<string, ComponentType> = {
  Carousel: function CarouselDemo() {
    const scenes = [
      { name: '晨光', sky: 'from-orange-300 to-rose-100', hill: '#bf5b43' },
      { name: '晴空', sky: 'from-sky-400 to-cyan-100', hill: '#006c87' },
      { name: '月色', sky: 'from-indigo-800 to-violet-300', hill: '#302370' },
    ];
    return (
      <div className="w-full max-w-sm">
        <Carousel
          label="山间掠影"
          slideClassName="relative overflow-hidden"
          slides={scenes.map((scene) => (
            <div key={scene.name} className="h-16">
              <div className={`absolute inset-0 bg-linear-to-b ${scene.sky}`} aria-hidden="true">
                <div className="absolute top-4 right-1/4 size-8 rounded-full bg-white/90" />
                <div
                  className="absolute top-1/2 -right-16 h-28 w-full -rotate-12 rounded-[50%] opacity-60"
                  style={{ backgroundColor: scene.hill }}
                />
                <div
                  className="absolute top-1/2 -left-16 h-28 w-full rotate-12 rounded-[50%]"
                  style={{ backgroundColor: scene.hill }}
                />
              </div>
              <span className="absolute bottom-3 left-4 font-medium tracking-widest text-white">
                {scene.name}
              </span>
            </div>
          ))}
        />
      </div>
    );
  },

  ToggleGroup: function ToggleGroupDemo() {
    const [styles, setStyles] = useState<readonly string[]>(['bold']);
    return (
      <div className="grid justify-items-center gap-3">
        <ToggleGroup
          label="文字样式"
          type="multiple"
          value={styles}
          onValueChange={setStyles}
          items={[
            { value: 'bold', label: <b>加粗</b> },
            { value: 'italic', label: <i>斜体</i> },
            { value: 'underline', label: <u>下划线</u> },
          ]}
        />
        <span
          className="text-base"
          style={{
            fontWeight: styles.includes('bold') ? 700 : 400,
            fontStyle: styles.includes('italic') ? 'italic' : 'normal',
            textDecoration: styles.includes('underline') ? 'underline' : 'none',
          }}
        >
          UI Engine
        </span>
      </div>
    );
  },

  Resizable: function ResizableDemo() {
    const [share, setShare] = useState(40);
    return (
      <div className="w-full max-w-sm">
        <Resizable
          label="列表宽度"
          value={share}
          onValueChange={setShare}
          min={20}
          max={80}
          first={
            <div className="grid h-full place-content-center bg-primary/5 text-center text-primary">
              列表<small className="tabular-nums">{share}%</small>
            </div>
          }
          second={
            <div className="grid h-full place-content-center text-center">
              预览<small className="tabular-nums text-muted-foreground">{100 - share}%</small>
            </div>
          }
        />
      </div>
    );
  },

  ColorPicker: function ColorPickerDemo() {
    const id = useId();
    const [color, setColor] = useState('#4f46e5');
    return (
      <label
        htmlFor={id}
        className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 shadow-xs"
      >
        <ColorPicker id={id} value={color} onValueChange={setColor} />
        <span className="grid gap-1 text-xs text-muted-foreground">
          品牌色<code className="text-sm text-foreground">{color}</code>
        </span>
      </label>
    );
  },
};
