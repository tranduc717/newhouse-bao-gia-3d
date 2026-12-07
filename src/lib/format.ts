const nf = new Intl.NumberFormat('vi-VN');
export const vnd = (n: number) => nf.format(Math.round(n));
export const vndd = (n: number) => `${vnd(n)} đ`;
export const num = (n: number, d = 2) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: d }).format(n);
export const ty = (n: number) => `${new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n / 1e9)} tỷ`;
export const trieu = (n: number) => `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(n / 1e6)} tr`;
export const ddmmyyyy = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
export const unitLabel = (u: string) => ({ m2: 'm²', md: 'md', '%': '%' } as Record<string, string>)[u] ?? u;
/** Số có dấu: +1.234 / −1.234 / 0 */
export const signed = (n: number) => (Math.round(n) === 0 ? '0' : `${n > 0 ? '+' : '−'}${vnd(Math.abs(n))}`);
export const signedTr = (n: number) => (Math.round(n) === 0 ? '0' : `${n > 0 ? '+' : '−'}${trieu(Math.abs(n))}`);
