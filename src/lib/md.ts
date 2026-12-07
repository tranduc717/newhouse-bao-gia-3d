/**
 * Markdown tối giản cho bản mẫu hợp đồng (public/hop-dong/*.md):
 * # tiêu đề · ## điều/phụ lục · ### mục · - gạch đầu dòng · + ý con · > căn cứ · | bảng | · ::c giữa · ::r phải · ::sign A|…||B|…
 * Nội dung luôn được escape HTML trước khi thêm thẻ.
 */
export interface Heading { id: string; text: string }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const cells = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const plain = (s: string) => s.replace(/\*/g, '');

export function mdToHtml(md: string): { html: string; headings: Heading[] } {
  const out: string[] = []; const headings: Heading[] = [];
  const lines = md.split('\n');
  let list: string[] | null = null, quote: string[] | null = null;
  const flush = () => {
    if (list) { out.push(`<ul class="my-1.5 space-y-1">${list.join('')}</ul>`); list = null; }
    if (quote) { out.push(`<blockquote class="italic text-navy/70">${quote.map(q => `<div>${q}</div>`).join('')}</blockquote>`); quote = null; }
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim()) { flush(); continue; }
    if (l.startsWith('> ')) { if (list) flush(); (quote ??= []).push(inline(l.slice(2))); continue; }
    if (l.startsWith('- ')) { if (quote) flush(); (list ??= []).push(`<li class="flex gap-2"><span class="text-navy/40">–</span><span>${inline(l.slice(2))}</span></li>`); continue; }
    if (l.startsWith('+ ')) { if (quote) flush(); (list ??= []).push(`<li class="flex gap-2 pl-5"><span class="text-navy/40">+</span><span>${inline(l.slice(2))}</span></li>`); continue; }
    flush();
    if (l.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) { if (!/^\|\s*-/.test(lines[i])) rows.push(cells(lines[i])); i++; }
      i--;
      const [h, ...b] = rows;
      out.push(`<div class="overflow-x-auto"><table><thead><tr>${h.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (l.startsWith('::sign ')) {
      const [a, bb] = l.slice(7).split('||').map(x => x.split('|'));
      const col = (x: string[]) => `<div class="text-center"><div class="font-semibold">${esc(x[0])}</div><div class="text-[11px] italic text-navy/60">${esc(x[1])}</div><div class="h-10"></div><div class="font-semibold">${esc(x[2])}</div></div>`;
      out.push(`<div class="my-4 grid grid-cols-2 gap-4">${col(a)}${col(bb)}</div>`);
    } else if (l.startsWith('::c ')) out.push(`<p class="text-center">${inline(l.slice(4))}</p>`);
    else if (l.startsWith('::r ')) out.push(`<p class="text-right">${inline(l.slice(4))}</p>`);
    else if (l.startsWith('### ')) out.push(`<h4 class="mt-3 font-semibold text-navy">${inline(l.slice(4))}</h4>`);
    else if (l.startsWith('## ')) { const id = `d${headings.length + 1}`; headings.push({ id, text: plain(l.slice(3)) }); out.push(`<h3 id="${id}" class="mt-5 scroll-mt-16 border-b border-navy/10 pb-1 text-[15px] font-bold text-navy">${inline(l.slice(3))}</h3>`); }
    else if (l.startsWith('# ')) out.push(`<h2 class="mt-3 text-center text-lg font-bold text-navy">${inline(l.slice(2))}</h2>`);
    else out.push(`<p>${inline(l)}</p>`);
  }
  flush();
  return { html: out.join('\n'), headings };
}
