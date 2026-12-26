import { calendarDay, calendarGrid } from './calendar';

export const rangeGrid = `${calendarGrid} [&_tbody_td]:p-0`;
export const rangeDay = `${calendarDay} data-in-range:data-selected:rounded-none
  data-in-range:data-selected:bg-primary/10 data-in-range:data-selected:text-foreground
  data-in-range:data-selected:aria-[disabled=false]:hover:bg-primary/20`;
