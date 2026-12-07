// Ghi JSON gọn: nút con ngắn (≤ 180 ký tự) viết trên 1 dòng
import fs from 'node:fs';
const f = process.argv[2]; const v = JSON.parse(fs.readFileSync(f, 'utf8'));
const S = x => JSON.stringify(x).replace(/","/g, '", "').replace(/":/g, '": ').replace(/,\{/g, ', {').replace(/\},\{/g, '}, {');
function fmt(x, ind) {
  const one = S(x);
  if (x === null || typeof x !== 'object' || one.length <= 180) return one;
  const pad = ' '.repeat(ind + 1);
  if (Array.isArray(x)) return '[\n' + x.map(e => pad + fmt(e, ind + 1)).join(',\n') + '\n' + ' '.repeat(ind) + ']';
  return '{\n' + Object.entries(x).map(([k, e]) => pad + JSON.stringify(k) + ': ' + fmt(e, ind + 1)).join(',\n') + '\n' + ' '.repeat(ind) + '}';
}
fs.writeFileSync(f, fmt(v, 0) + '\n');
