import { Checkbox } from '@kingne/ui-engine-react';
import { renderToString } from 'react-dom/server';
import { Checkbox as StyledCheckbox } from '../../registry/ui/checkbox';

export function ServerCheckbox() {
  return (
    <form>
      <Checkbox name="all" aria-label="All" defaultChecked="indeterminate" />
      <StyledCheckbox
        name="copy"
        aria-label="Copy"
        checked="indeterminate"
        onCheckedChange={() => {}}
      />
      <StyledCheckbox name="mail" aria-label="Mail" defaultChecked data-ui-motion="none" />
      <StyledCheckbox name="sms" aria-label="SMS" data-ui-motion="custom" />
    </form>
  );
}

if (import.meta.main) process.stdout.write(renderToString(<ServerCheckbox />));
