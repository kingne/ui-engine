'use client';

import {
  type ComponentPropsWithRef,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  type CarouselSelection,
  type CarouselTarget,
  type UseCarouselReturn,
  useCarousel,
} from './use-carousel';

export type CarouselSlideProps = Omit<ComponentPropsWithRef<'div'>, 'role' | 'hidden'> & {
  carousel: UseCarouselReturn;
  index: number;
};

export function CarouselSlide({ carousel, index, ...props }: CarouselSlideProps) {
  return <div {...carousel.getSlideAttributes(index)} {...props} />;
}

export type CarouselButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'disabled' | 'aria-disabled' | 'aria-current'
> & {
  carousel: UseCarouselReturn;
  target: CarouselTarget;
};

function navigate(event: KeyboardEvent<HTMLElement>, carousel: UseCarouselReturn) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const node = event.currentTarget;
  const dir =
    node.closest('[dir]')?.getAttribute('dir') ??
    node.ownerDocument.defaultView?.getComputedStyle(node).direction;
  if (carousel.move(event.key, dir === 'rtl')) event.preventDefault();
}

export function CarouselButton({
  carousel,
  target,
  onClick,
  onKeyDown,
  children,
  ...props
}: CarouselButtonProps) {
  const label =
    target === 'previous' ? '上一张' : target === 'next' ? '下一张' : `第 ${target + 1} 张`;
  return (
    <button
      aria-label={label}
      {...props}
      type="button"
      disabled={carousel.disabled || !carousel.count}
      aria-current={target === carousel.index ? 'true' : undefined}
      aria-disabled={!carousel.canGoTo(target)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) carousel.goTo(target);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        navigate(event, carousel);
      }}
    >
      {children ?? label}
    </button>
  );
}

export type CarouselProps = CarouselSelection &
  Omit<ComponentPropsWithRef<'section'>, 'children' | 'role' | 'aria-label'> & {
    label: string;
    slides: readonly ReactNode[];
    slideClassName?: string;
    buttonClassName?: string;
  };

export function Carousel(props: CarouselProps) {
  const {
    slides,
    label,
    loop,
    disabled,
    index,
    defaultIndex,
    onIndexChange,
    slideClassName,
    buttonClassName,
    onKeyDown,
    ...region
  } = props;
  const carousel = useCarousel({ ...props, count: slides.length });
  return (
    <section
      tabIndex={disabled || slides.length < 2 ? undefined : 0}
      {...region}
      aria-roledescription="轮播"
      aria-label={label}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Arrow keys inside slide content belong to the nested controls.
        if (event.target === event.currentTarget) navigate(event, carousel);
      }}
    >
      <div aria-live="polite" aria-atomic="true">
        {slides.map((slide, i) => (
          <CarouselSlide
            key={isValidElement(slide) ? (slide.key ?? i) : i}
            carousel={carousel}
            index={i}
            className={slideClassName}
          >
            {slide}
          </CarouselSlide>
        ))}
      </div>
      {slides.length > 1 && (
        <div data-carousel-controls="">
          <CarouselButton carousel={carousel} className={buttonClassName} target="previous">
            ←
          </CarouselButton>
          <span aria-hidden="true">
            {carousel.index + 1} / {slides.length}
          </span>
          <CarouselButton carousel={carousel} className={buttonClassName} target="next">
            →
          </CarouselButton>
        </div>
      )}
    </section>
  );
}
