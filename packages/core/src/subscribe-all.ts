import type { ReadableField } from './field';

/** Pass the latest values in input order once every distinct source has notified. */
export function subscribeAll<Values extends readonly unknown[]>(
  fields: { readonly [K in keyof Values]: ReadableField<Values[K]> },
  // Infer Values from fields alone so listeners can omit arguments.
  listener: NoInfer<(this: void, ...values: Values) => undefined>,
): () => void {
  // Preserve argument positions, but subscribe only once per source.
  const inputs = [...fields];
  const sources = new Set(inputs);
  const changed = new Set<ReadableField<unknown>>();
  const unsubscribers: (() => void)[] = [];

  function unsubscribe() {
    for (const off of unsubscribers) off();
    unsubscribers.length = 0;
  }

  try {
    for (const field of sources) {
      const off = field.subscribe(() => {
        changed.add(field);
        if (changed.size !== sources.size) return;

        // Start the next round before user code runs, including custom getters.
        changed.clear();
        const values = inputs.map((input) => input.get()) as [...Values];

        // Preserve Field's runtime check for async listeners.
        return listener(...values);
      });
      unsubscribers.push(off);
    }
  } catch (error) {
    unsubscribe();
    throw error;
  }

  return unsubscribe;
}
