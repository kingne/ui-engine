import { useField } from '@kingne/ui-engine-react';
import { Toggle } from '../../../registry/ui/toggle';
import { bindMuteButton } from './bind-mute-button';
import { muted } from './mute';

function ReactMuteButton() {
  const pressed = useField(muted);
  return (
    <Toggle pressed={pressed} onPressedChange={(next) => muted.set(next)}>
      React 静音
    </Toggle>
  );
}

export function SharedField() {
  return (
    <section className="panel mt-5 flex flex-wrap items-center justify-between gap-5 p-6">
      <div>
        <h2 className="font-semibold">
          组件外共享状态 <code>Field</code>
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          两个按钮共用同一个静音状态。点击任一按钮，另一边同步更新。
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ReactMuteButton />
        <button
          ref={bindMuteButton}
          type="button"
          className="h-10 cursor-pointer rounded-lg border border-border px-3 text-sm font-medium
            shadow-xs hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary
            aria-pressed:text-primary-foreground"
        >
          原生 DOM 静音
        </button>
      </div>
    </section>
  );
}
