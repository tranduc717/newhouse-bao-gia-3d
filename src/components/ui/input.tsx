// shadcn/ui · input (MIT) — theme NEW HOUSE
import * as React from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return <input type={type} data-slot="input" className={cn('h-11 w-full min-w-0 border border-input bg-card px-3 text-base text-primary outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 aria-invalid:border-destructive md:text-sm', className)} {...props} />;
}
