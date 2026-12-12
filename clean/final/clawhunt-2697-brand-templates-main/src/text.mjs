// text.mjs —— 无排版引擎时的文本度量与换行：中文按 1 em、西文按比例估算，宁可保守不收字。
const WIDE = /[\u1100-\u115F\u2E80-\uA4CF\uA960-\uA97F\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE19\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/;
const NARROW = /[iIl1.,:;'|!\[\]()]/;
export const NO_LINE_START = /[，。、；：？！）】」』》%‰]/;

export function charUnits(ch) {
  if (WIDE.test(ch)) return 1;
  if (ch === ' ') return 0.3;
  if (NARROW.test(ch)) return 0.3;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[0-9]/.test(ch)) return 0.62;
  return 0.56;
}

export function measure(s, size, spacing = 0) {
  const chars = Array.from(s);
  const units = chars.reduce((a, ch) => a + charUnits(ch), 0);
  return units * size + spacing * Math.max(0, chars.length - 1);
}

export function wrap(s, maxw, size, spacing = 0) {
  const lines = [];
  let line = '';
  for (const ch of Array.from(s)) {
    const next = line + ch;
    if (!line || measure(next, size, spacing) <= maxw) { line = next; continue; }
    // 行尾若正好落在西文单词中间，回退到最近的空格断行，不把 Noto 拆成 N + oto。
    if (/[A-Za-z0-9]/.test(ch)) {
      const cut = line.lastIndexOf(' ');
      if (cut > 0 && measure(line.slice(0, cut), size, spacing) <= maxw) {
        lines.push(line.slice(0, cut));
        line = line.slice(cut + 1) + ch;
        continue;
      }
    }
    // 避头标点允许悬挂在上一行行尾（不超过一个字宽），其余字符另起一行。
    if (NO_LINE_START.test(ch)) { lines.push(next); line = ''; continue; }
    lines.push(line);
    line = ch;
  }
  if (line) lines.push(line);
  // 末行只剩 1–2 字时，从上一行末尾借字，避免孤字（借完仍须放得下）。
  if (lines.length > 1) {
    let last = Array.from(lines[lines.length - 1]);
    while (last.length < 3) {
      const prev = Array.from(lines[lines.length - 2]);
      if (prev.length <= 2) break;
      const ch = prev[prev.length - 1];
      if (NO_LINE_START.test(ch)) break;
      if (measure([ch, ...last].join(''), size, spacing) > maxw) break;
      prev.pop();
      lines[lines.length - 2] = prev.join('');
      last.unshift(ch);
    }
    lines[lines.length - 1] = last.join('');
  }
  return lines;
}

export function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 一段文本 → 一个 text 元素（多行用 tspan 定位），带 data-role 便于自动核对。
export function text({ x, y, s, size, fill, weight = 400, anchor = 'start', spacing = 0,
  opacity = 1, role = 'text', maxw = 0, box = '', lines = null, lh = 0 }) {
  const ls = lines || wrap(s, maxw || 100000, size, spacing);
  const tspans = ls.map((ln, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : (lh || size * 1.4)}">${escapeXml(ln)}</tspan>`).join('');
  const boxAttr = maxw ? ` data-boxw="${maxw}"` : '';
  return `<text data-role="${role}"${box}${boxAttr} data-anchor="${anchor}" x="${x}" y="${y}" font-family="Noto Sans SC" font-size="${size}" `
    + `font-weight="${weight}" letter-spacing="${spacing}" fill="${fill}" opacity="${opacity}" text-anchor="${anchor}">${tspans}</text>`;
}