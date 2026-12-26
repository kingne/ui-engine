'use client';

import { type ComponentPropsWithRef, useEffect, useState } from 'react';

export type CodeBlockProps = Omit<ComponentPropsWithRef<'figure'>, 'children'> & {
  code: string;
  language?: string;
  copyable?: boolean;
  copyLabel?: string | undefined;
  buttonClassName?: string | undefined;
};

function CopyButton({
  code,
  copyLabel = '复制',
  buttonClassName,
}: Pick<CodeBlockProps, 'code' | 'copyLabel' | 'buttonClassName'>) {
  const [status, setStatus] = useState<'idle' | 'pending' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status !== 'copied' && status !== 'failed') return;
    const timer = setTimeout(() => setStatus('idle'), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <button
      type="button"
      className={buttonClassName}
      aria-live="polite"
      aria-disabled={status === 'pending'}
      onClick={async (event) => {
        if (status === 'pending') return;
        const view = event.currentTarget.ownerDocument.defaultView;
        setStatus('pending');
        try {
          if (!view?.navigator.clipboard) throw new Error('Clipboard unavailable');
          await view.navigator.clipboard.writeText(code);
          setStatus('copied');
        } catch {
          setStatus('failed');
        }
      }}
    >
      {status === 'copied' ? '已复制' : status === 'failed' ? '复制失败，请手动复制' : copyLabel}
    </button>
  );
}

export function CodeBlock({
  code,
  language,
  copyable = true,
  copyLabel,
  buttonClassName,
  ...figure
}: CodeBlockProps) {
  return (
    <figure {...figure}>
      {(language || copyable) && (
        <figcaption>
          {language}
          {/* Keep late clipboard responses local to the code they copied. */}
          {copyable && (
            <CopyButton
              key={code}
              code={code}
              copyLabel={copyLabel}
              buttonClassName={buttonClassName}
            />
          )}
        </figcaption>
      )}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: Long lines need keyboard scrolling. */}
      <pre tabIndex={0}>
        <code data-language={language}>{code}</code>
      </pre>
    </figure>
  );
}
