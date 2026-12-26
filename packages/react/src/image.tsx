'use client';

import { type ComponentPropsWithRef, type ReactNode, useState } from 'react';
import { DialogClose, DialogContent, DialogTrigger, useDialog } from './dialog';

export type ImageProps = Omit<ComponentPropsWithRef<'img'>, 'src' | 'alt' | 'children'> & {
  src: string;
  alt: string;
  fallback?: string;
  preview?: boolean;
  previewLabel?: string;
  closeLabel?: string;
  triggerClassName?: string;
  dialogClassName?: string;
  previewClassName?: string;
  closeClassName?: string;
  'data-ui-motion'?: string;
};

export function Image(props: ImageProps) {
  // A changed request starts with the original source even after a previous error.
  return <Picture key={JSON.stringify([props.src, props.srcSet, props.fallback])} {...props} />;
}

function Picture(options: ImageProps) {
  const {
    src,
    alt,
    fallback,
    preview,
    previewLabel,
    closeLabel,
    triggerClassName,
    dialogClassName,
    previewClassName,
    closeClassName,
    onError,
    srcSet,
    'data-ui-motion': motion,
    ...props
  } = options;
  const [failed, setFailed] = useState(false);
  const source = failed && fallback ? fallback : src;
  const thumbnail = (
    <img
      {...props}
      alt={alt}
      srcSet={failed ? undefined : srcSet}
      src={source}
      onError={(event) => {
        onError?.(event);
        if (!event.defaultPrevented && fallback && !failed) setFailed(true);
      }}
    />
  );
  if (!preview) return thumbnail;
  return (
    <Preview options={options} source={source}>
      {thumbnail}
    </Preview>
  );
}

function Preview({
  options,
  source,
  children,
}: {
  options: ImageProps;
  source: string;
  children: ReactNode;
}) {
  const {
    alt,
    previewLabel = alt ? `预览${alt}` : '预览图片',
    closeLabel = '关闭预览',
    triggerClassName,
    dialogClassName,
    previewClassName,
    closeClassName,
    'data-ui-motion': motion,
  } = options;
  const dialog = useDialog();
  return (
    <>
      <DialogTrigger dialog={dialog} className={triggerClassName} aria-label={previewLabel}>
        {children}
      </DialogTrigger>
      <DialogContent
        dialog={dialog}
        className={dialogClassName}
        aria-label={previewLabel}
        data-ui-motion={motion}
      >
        <DialogClose dialog={dialog} className={closeClassName}>
          {closeLabel}
        </DialogClose>
        {dialog.open && <img className={previewClassName} src={source} alt={alt} />}
      </DialogContent>
    </>
  );
}
