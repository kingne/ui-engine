# @kingne/ui-engine-core

Framework-independent TypeScript state primitives for [UI Engine](https://www.npmjs.com/package/@kingne/ui-engine-react). ESM with bundled declarations.

```sh
npm install @kingne/ui-engine-core
```

```ts
import { Field, subscribeAll } from '@kingne/ui-engine-core';

const day = new Field('2028-02-28');
const time = new Field('10:00');
const stop = subscribeAll([day, time], (date, clock) => {
  console.log(date, clock);
});

day.set('2028-02-29');
time.set('11:00');
stop();
```

A Field publishes each changed value synchronously. The combined listener receives the latest values in input order after each distinct source has changed. Individual subscriptions continue to run independently. AsyncField supports abortable tasks with explicit completion and cancellation.
