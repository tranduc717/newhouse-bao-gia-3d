import type { QuickQuote } from '../data/types';
export interface QuickInput { width: number; length: number; floors: number; tum: boolean; tumPercent: number; foundation: string; roof: string; pack: string }
export interface QuickRow { id: string; name: string; base: number; percent: number; area: number }
export interface QuickResult { footprint: number; rows: QuickRow[]; area: number; price: number; mid: number; low: number; high: number }
export function quickQuote(q: QuickQuote, v: QuickInput): QuickResult;
