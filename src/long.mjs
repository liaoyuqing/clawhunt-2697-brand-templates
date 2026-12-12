// long.mjs —— 组件化活动报名长图：模块按内容自适应高度，议程 3–8 项自动排布，整图高度在 3000–5000 px 之间。
import { BRAND, FORMATS } from './tokens.mjs';
import { text, wrap, measure } from './text.mjs';
import { svgOpen, svgClose, rect, badge, qrPlaceholder, guestCard } from './components.mjs';

const C = BRAND;
const W = FORMATS.long.w;
const M = FORMATS.long.margin;
const CW = W - M * 2;
const TOP = 96, BOTTOM = 84, GAP = 56, MIN_GAP = 24;
const AGENDA = { rowH: 132, gap: 12, headerH: 132 };
const QUIET = { opacity: 0.6 };

function fits(s, maxw, size, role) {
  for (const ln of wrap(s, maxw)) if (measure(ln, size) > maxw + 0.5) throw new Error(role + ' 溢出: ' + ln);
}

// 每个模块返回局部坐标（模块左上角为 0,0）与自身高度，由 composeLong 统一竖向堆叠。
function heroModule(act) {
  const nameLines = wrap(act.name, CW, 76);
  const metas = [act.time, act.place].map((s) => wrap(s, CW - 120, 34));
  const badgeH = Math.round(26 * 2.1);
  const nameTop = 210;
  const nameBlockH = (nameLines.length - 1) * 100;
  const badgeY = nameTop + nameBlockH + 56;
  const metaY = badgeY + badgeH + 76;
  const height = metaY + (metas[0].length + metas[1].length) * 56 + 24;
  const draw = () => `<g data-role="module-hero">`
    + text({ x: M, y: 36, s: '活动报名', size: 26, fill: C.secondary, ...QUIET, spacing: 3, role: 'long-kicker', maxw: CW })
    + text({ x: M, y: 150, s: act.name, size: 76, fill: C.paper, weight: 700, lh: 100, role: 'long-title', maxw: CW, lines: nameLines })
    + badge({ x: M, y: badgeY, type: act.badge, size: 26 })
    + text({ x: M, y: metaY, s: act.time, size: 34, fill: C.secondary, opacity: 0.82, lh: 56, role: 'long-time', maxw: CW - 120, lines: metas[0] })
    + text({ x: M, y: metaY + metas[0].length * 56, s: act.place, size: 34, fill: C.secondary, opacity: 0.82, lh: 56, role: 'long-place', maxw: CW - 120, lines: metas[1] })
    + `<rect data-role="hero-rule" x="${M}" y="${height - 8}" width="${CW}" height="2" fill="${C.accent}" opacity="0.5"/></g>`;
  return { key: 'hero', height, draw };
}

function agendaModule(items) {
  const n = items.length;
  if (n < 3 || n > 8) throw new Error('议程必须在 3–8 项之间，当前 ' + n);
  for (const it of items) {
    fits(it.title, CW - 210, 34, 'agenda-title');
    fits(it.speaker, CW - 210, 26, 'agenda-speaker');
  }
  const rowsTop = AGENDA.headerH - 8;
  const height = rowsTop + n * AGENDA.rowH + (n - 1) * AGENDA.gap + 32;
  const draw = () => `<g data-role="module-agenda">`
    + text({ x: M, y: 52, s: '议程', size: 40, fill: C.paper, weight: 700, role: 'agenda-header', maxw: CW })
    + text({ x: M + CW, y: 52, s: `共 ${n} 项 · 按项数自动排布`, size: 24, fill: C.secondary, ...QUIET, anchor: 'end', role: 'agenda-count', maxw: CW / 2 })
    + `<rect x="${M}" y="70" width="96" height="3" fill="${C.accent}"/>`
    + items.map((it, i) => {
      const ry = rowsTop + i * (AGENDA.rowH + AGENDA.gap);
      return `<g data-role="agenda-row" data-index="${i}" data-y="${ry}" data-rowh="${AGENDA.rowH}">`
        + text({ x: M, y: ry + 52, s: it.time, size: 32, fill: C.accent, weight: 500, role: 'agenda-time', maxw: 190 })
        + text({ x: M + 210, y: ry + 52, s: it.title, size: 34, fill: C.paper, weight: 500, role: 'agenda-title', maxw: CW - 210 })
        + text({ x: M + 210, y: ry + 96, s: it.speaker, size: 26, fill: C.secondary, opacity: 0.62, role: 'agenda-speaker', maxw: CW - 210 })
        + `<rect data-role="agenda-divider" x="${M}" y="${ry + AGENDA.rowH - 12}" width="${CW}" height="1" fill="${C.secondary}" opacity="0.18"/>`
        + '</g>';
    }).join('')
    + '</g>';
  return { key: 'agenda', height, draw, rowsTop };
}

function guestsModule(guests) {
  const cols = 2, cardH = 340, cardW = Math.round((CW - 32) / 2);
  const rows = Math.ceil(guests.length / cols);
  const height = AGENDA.headerH + rows * cardH + (rows - 1) * 32 + 32;
  const draw = () => `<g data-role="module-guests">`
    + text({ x: M, y: 52, s: '嘉宾', size: 40, fill: C.paper, weight: 700, role: 'guest-header', maxw: CW })
    + `<rect x="${M}" y="70" width="96" height="3" fill="${C.accent}"/>`
    + guests.map((g, i) => {
      const cx = M + (i % cols) * (cardW + 32);
      const gy = AGENDA.headerH - 8 + Math.floor(i / cols) * (cardH + 32);
      return `<g data-role="guest-slot" data-index="${i}" data-x="${cx}" data-y="${gy}">` + guestCard({ x: cx, y: gy, w: cardW, h: cardH, name: g.name, note: g.note }) + '</g>';
    }).join('')
    + '</g>';
  return { key: 'guests', height, draw };
}

function notesModule(notes) {
  const blocks = notes.map((s) => ({ s, lines: wrap(s, CW - 44, 30) }));
  const height = AGENDA.headerH + blocks.reduce((a, b) => a + b.lines.length * 44 + 22, 0) + 8;
  let acc = 0;
  const draw = () => `<g data-role="module-notes">`
    + text({ x: M, y: 52, s: '报名须知', size: 40, fill: C.paper, weight: 700, role: 'notes-header', maxw: CW })
    + `<rect x="${M}" y="70" width="96" height="3" fill="${C.accent}"/>`
    + blocks.map((b, i) => {
      const yy = AGENDA.headerH + acc;
      acc += b.lines.length * 44 + 22;
      return `<g data-role="note-item" data-index="${i}">`
        + `<rect x="${M}" y="${yy - 12}" width="8" height="8" fill="${C.accent}"/>`
        + text({ x: M + 32, y: yy, s: b.s, size: 30, fill: C.secondary, opacity: 0.85, lh: 44, role: 'note-text', maxw: CW - 44, lines: b.lines })
        + '</g>';
    }).join('')
    + '</g>';
  return { key: 'notes', height, draw };
}

function qrModule() {
  const height = 330;
  const draw = () => `<g data-role="module-qr">`
    + `<rect x="${M}" y="10" width="${CW}" height="2" fill="${C.secondary}" opacity="0.18"/>`
    + qrPlaceholder({ x: M, y: 46, size: 220, label: '报名二维码占位' })
    + text({ x: M + 300, y: 120, s: '扫码报名', size: 40, fill: C.paper, weight: 700, role: 'qr-title', maxw: CW - 320 })
    + text({ x: M + 300, y: 180, s: '席位需审核，通过后短信通知', size: 30, fill: C.secondary, opacity: 0.78, role: 'qr-desc', maxw: CW - 320 })
    + '</g>';
  return { key: 'qr', height, draw };
}

function footerModule() {
  const height = 132;
  const draw = () => `<g data-role="module-footer">`
    + `<rect x="${M}" y="10" width="${CW}" height="1" fill="${C.secondary}" opacity="0.2"/>`
    + text({ x: M, y: 76, s: '会员空间平台 · 本图为虚构示例，仅用于版式演示', size: 24, fill: C.secondary, opacity: 0.5, role: 'footer-note', maxw: CW })
    + '</g>';
  return { key: 'footer', height, draw };
}

export function composeLong(content) {
  const modules = [
    heroModule(content.act),
    agendaModule(content.agenda),
    guestsModule(content.guests),
    notesModule(content.notes),
    qrModule(),
    footerModule(),
  ];
  const sumH = modules.reduce((a, m) => a + m.height, 0);
  let gap = GAP;
  let total = TOP + BOTTOM + sumH + gap * (modules.length - 1);
  if (total < FORMATS.long.minH) gap = Math.floor((FORMATS.long.minH - (TOP + BOTTOM + sumH)) / (modules.length - 1));
  if (total > FORMATS.long.maxH) gap = MIN_GAP;
  total = TOP + BOTTOM + sumH + gap * (modules.length - 1);
  if (total > FORMATS.long.maxH) throw new Error('长图超高 5000 px：' + total + '，请缩减模块内容');
  const placements = [];
  let y = TOP;
  for (const m of modules) { placements.push({ key: m.key, y, height: m.height, prevGap: 0 }); y += m.height + gap; }
  const height = y - gap + BOTTOM;
  const body = placements.map((p, i) => `<g data-role="module" data-module="${modules[i].key}" data-y="${p.y}" transform="translate(0 ${p.y})">` + modules[i].draw() + '</g>').join('');
  const agendaRowAbs = content.agenda.map((_, i) => placements[1].y + (AGENDA.headerH - 8) + i * (AGENDA.rowH + AGENDA.gap));
  const svg = svgOpen({ w: W, h: height, format: 'long', pageType: 'long-image', index: 1, total: 1 })
    + rect({ x: 0, y: 0, w: W, h: height, fill: C.primary, role: 'page-bg' })
    + body + svgClose;
  return { svg, height, gap, modules: placements, agenda: { rows: content.agenda.length, rowH: AGENDA.rowH, gap: AGENDA.gap, headerH: AGENDA.headerH, rowAbs: agendaRowAbs } };
}