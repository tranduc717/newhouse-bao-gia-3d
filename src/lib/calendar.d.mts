export interface TetDate { name: string; date: string }
export interface TetBreak { name: string; from: string; to: string; days: number }
export function addDays(iso: string, n: number): string;
export function diffDays(a: string, b: string): number;
export function tetBreaks(tetDates: TetDate[], days: number): TetBreak[];
export function inBreak(iso: string, breaks: TetBreak[]): TetBreak | null;
export function dateOfWorkDay(start: string, n: number, breaks: TetBreak[]): string;
