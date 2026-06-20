import type { ComponentProps } from 'react';
import { Input, Label } from '@app/ui';

// App-level composition of the shared primitives (label + input).
export function Field({
  label,
  ...props
}: { label: string } & ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={props.name}>{label}</Label>
      <Input id={props.name} {...props} />
    </div>
  );
}
