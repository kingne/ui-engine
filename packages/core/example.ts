import { Field } from './src/field';

const pressed = new Field(false);

const unsubscribe = pressed.subscribe(() => {
  console.log('pressed:', pressed.get());
});

pressed.set(true);

pressed.set(true);

pressed.set(false);

unsubscribe();

pressed.set(true);

console.log('final:', pressed.get());
