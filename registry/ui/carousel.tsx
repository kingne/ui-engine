'use client';

import './animations.css';

import {
  type CarouselButtonProps,
  type CarouselProps,
  type CarouselSlideProps,
  CarouselButton as HeadlessButton,
  Carousel as HeadlessCarousel,
  CarouselSlide as HeadlessSlide,
} from '@kingne/ui-engine-react';

const slide = 'rounded-lg bg-muted p-4 text-center text-sm text-foreground';
const button =
  'inline-flex size-8 items-center justify-center rounded-full border border-border bg-background text-base text-foreground aria-disabled:opacity-40 aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground [&:not([aria-disabled=true])]:cursor-pointer [&:not([aria-disabled=true]):hover]:bg-muted focus-visible:outline-2 focus-visible:outline-primary';

export function CarouselSlide({ className = '', ...props }: CarouselSlideProps) {
  return <HeadlessSlide {...props} className={`${slide} ${className}`} />;
}
export function CarouselButton({ className = '', ...props }: CarouselButtonProps) {
  return <HeadlessButton data-ui-motion="colors" {...props} className={`${button} ${className}`} />;
}
export function Carousel({
  className = '',
  slideClassName = '',
  buttonClassName = '',
  ...props
}: CarouselProps) {
  return (
    <HeadlessCarousel
      {...props}
      className={`w-full min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&>[data-carousel-controls]]:mt-3 [&>[data-carousel-controls]]:flex [&>[data-carousel-controls]]:items-center [&>[data-carousel-controls]]:justify-center [&>[data-carousel-controls]]:gap-4 [&>[data-carousel-controls]]:text-xs [&>[data-carousel-controls]]:text-muted-foreground [&>[data-carousel-controls]]:tabular-nums rtl:[&>[data-carousel-controls]>button]:rotate-180 ${className}`}
      slideClassName={`${slide} ${slideClassName}`}
      buttonClassName={`${button} ${buttonClassName}`}
    />
  );
}
