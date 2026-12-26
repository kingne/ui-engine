import { Field } from '@kingne/ui-engine-core';

export const muted = new Field(false);

export function toggleMute() {
  muted.update((value) => !value);
}
