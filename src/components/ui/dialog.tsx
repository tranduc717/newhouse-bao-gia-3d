// shadcn/ui · dialog + sheet (MIT, Radix Dialog) — theme NEW HOUSE: bẫy tiêu điểm, Esc, khóa cuộn do Radix lo
import * as React from 'react';
import { Dialog as P } from 'radix-ui';
import { cn } from '@/lib/utils';

export const Dialog = P.Root;
export const DialogClose = P.Close;
export const DialogTitle = ({ className, ...props }: React.ComponentProps<typeof P.Title>) => <P.Title data-slot="dialog-title" className={cn('font-bold text-primary', className)} {...props} />;

const Overlay = ({ className }: { className?: string }) =>
  <P.Overlay className={cn('fixed inset-0 z-50 bg-[#14263F]/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0', className)} />;

export function DialogContent({ className, ...props }: React.ComponentProps<typeof P.Content>) {
  return <P.Portal><Overlay />
    <P.Content data-slot="dialog-content" aria-describedby={undefined} className={cn('fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col border-2 border-primary bg-card outline-none duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0', className)} {...props} />
  </P.Portal>;
}
/** Sheet trượt từ đáy (menu "Thêm" trên điện thoại) */
export function SheetContent({ className, ...props }: React.ComponentProps<typeof P.Content>) {
  return <P.Portal><Overlay />
    <P.Content data-slot="sheet-content" aria-describedby={undefined} className={cn('fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto border-t-2 border-primary bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] outline-none duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom', className)} {...props} />
  </P.Portal>;
}
