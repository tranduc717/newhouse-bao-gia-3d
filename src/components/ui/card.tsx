// shadcn/ui · card (MIT) — theme NEW HOUSE
import * as React from 'react';
import { cn } from '@/lib/utils';

export const Card = ({ className, ...props }: React.ComponentProps<'section'>) => <section data-slot="card" className={cn('border border-primary/70 bg-card text-card-foreground', className)} {...props} />;
export const CardHeader = ({ className, ...props }: React.ComponentProps<'div'>) => <div data-slot="card-header" className={cn('flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 pt-4 sm:px-5', className)} {...props} />;
export const CardTitle = ({ className, ...props }: React.ComponentProps<'h2'>) => <h2 data-slot="card-title" className={cn('text-base font-bold text-primary', className)} {...props} />;
export const CardDescription = ({ className, ...props }: React.ComponentProps<'p'>) => <p data-slot="card-description" className={cn('w-full text-[13px] leading-snug text-muted-foreground', className)} {...props} />;
export const CardContent = ({ className, ...props }: React.ComponentProps<'div'>) => <div data-slot="card-content" className={cn('px-4 pt-3 pb-4 sm:px-5 sm:pb-5', className)} {...props} />;
