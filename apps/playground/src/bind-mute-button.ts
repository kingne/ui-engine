import { muted, toggleMute } from './mute';

export function bindMuteButton(button: HTMLButtonElement) {
  function sync(): undefined {
    button.setAttribute('aria-pressed', String(muted.get()));
  }

  sync();
  const unsubscribe = muted.subscribe(sync);
  button.addEventListener('click', toggleMute);

  return () => {
    button.removeEventListener('click', toggleMute);
    unsubscribe();
  };
}
