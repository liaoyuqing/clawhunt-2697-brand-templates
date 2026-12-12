// components.mjs —— 可复用组件：品牌标识、页码、活动类型标签、嘉宾卡、议程行、二维码占位、剪影头像。
import { BRAND, PAGE_NUMBER } from './tokens.mjs';
import { text, escapeXml } from './text.mjs';

export function svgOpen({ w, h, format, pageType, index, total, extra = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" `
    + `data-format="${format}" data-page-type="${pageType}" data-page-index="${index}" data-page-total="${total}"${extra}>`;
}
export const svgClose = '</svg>';

export function rect({ x, y, w, h, fill, opacity = 1, rx = 0, role = 'shape' }) {
  return `<rect data-role="${role}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${opacity}"/>`;
}
// 页码：同一组件、同一字级、同一锚点（右 72 / 基线 56），深浅底只换色。
export function pageNumber({ w, h, index, total, dark }) {
  const n = String(index).padStart(2, '0');
  const t = String(total).padStart(2, '0');
  const x = w - PAGE_NUMBER.right;
  const y = h - PAGE_NUMBER.bottom;
  const fill = dark ? PAGE_NUMBER.dark : PAGE_NUMBER.light;
  const op = dark ? PAGE_NUMBER.opacity.dark : PAGE_NUMBER.opacity.light;
  return `<g data-role="page-number-block" data-anchor-x="${x}" data-anchor-y="${y}">`
    + `<rect data-role="page-number-rule" x="${x - 64}" y="${y - 44}" width="64" height="2" fill="${fill}" opacity="${op}"/>`
    + `<text data-role="page-number" data-pattern="NN / MM" x="${x}" y="${y}" font-family="Noto Sans SC" font-size="${PAGE_NUMBER.size}" `
    + `font-weight="400" letter-spacing="${PAGE_NUMBER.spacing}" fill="${fill}" opacity="${op}" text-anchor="end">${n} / ${t}</text></g>`;
}
export function brandLockup({ x, y, color = BRAND.secondary, size = 30, mark = true }) {
  const markSvg = mark ? `<rect data-role="brand-mark" x="${x}" y="${y - size * 0.78}" width="${size * 0.66}" height="${size * 0.66}" fill="${BRAND.accent}"/>` : '';
  return `<g data-role="brand-lockup">${markSvg}`
    + text({ x: x + (mark ? size * 1.1 : 0), y, s: BRAND.name, size, fill: color, weight: 500, spacing: size * 0.16, role: 'brand-name', maxw: 700 })
    + '</g>';
}

// 活动类型标签 3 种样式：公开 / 会员专享 / 闭门会。
export const BADGE_STYLES = {
  public: { label: '公开', fill: BRAND.secondary, text: BRAND.primary, stroke: 'none', radius: 28 },
  member: { label: '会员专享', fill: BRAND.primary, text: BRAND.secondary, stroke: BRAND.secondary, radius: 28 },
  closed: { label: '闭门会', fill: 'none', text: BRAND.accent, stroke: BRAND.accent, radius: 28 },
};
export function badge({ x, y, type, size = 26 }) {
  const st = BADGE_STYLES[type];
  if (!st) throw new Error('未知活动类型标签: ' + type);
  const pad = size * 0.86;
  const bw = Math.round(measureLabel(st.label, size) + pad * 2);
  const bh = Math.round(size * 2.1);
  return `<g data-role="badge" data-badge-type="${type}" data-badge-label="${escapeXml(st.label)}">`
    + `<rect data-role="badge-frame" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="${st.radius}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="2"/>`
    + text({ x: x + bw / 2, y: y + bh * 0.66, s: st.label, size, fill: st.text, weight: 500, anchor: 'middle', role: 'badge-label', maxw: bw - pad })
    + '</g>';
}
function measureLabel(s, size) { return Array.from(s).reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 1 : 0.6), 0) * size; }
// 二维码占位：never 真码，只画定位角与说明文字。
export function qrPlaceholder({ x, y, size = 220, label = '报名二维码占位', dark = true }) {
  const ink = dark ? BRAND.secondary : BRAND.primary;
  const finder = (fx, fy) => `<rect x="${fx}" y="${fy}" width="${size * 0.2}" height="${size * 0.2}" fill="none" stroke="${ink}" stroke-width="4"/>`
    + `<rect x="${fx + size * 0.055}" y="${fy + size * 0.055}" width="${size * 0.09}" height="${size * 0.09}" fill="${ink}"/>`;
  return `<g data-role="qr-placeholder" data-qr-label="${escapeXml(label)}">`
    + `<rect data-role="qr-frame" x="${x}" y="${y}" width="${size}" height="${size}" rx="12" fill="none" stroke="${ink}" stroke-width="2"/>`
    + finder(x + size * 0.09, y + size * 0.09) + finder(x + size * 0.71, y + size * 0.09) + finder(x + size * 0.09, y + size * 0.71)
    + `<rect x="${x + size * 0.44}" y="${y + size * 0.72}" width="${size * 0.14}" height="${size * 0.14}" fill="${ink}" opacity="0.35"/>`
    + text({ x: x + size / 2, y: y + size + 40, s: label, size: 26, fill: ink, opacity: 0.8, anchor: 'middle', role: 'qr-label', maxw: size + 120 })
    + '</g>';
}

// 剪影头像：只有几何剪影，不含任何照片。
export function silhouette({ x, y, w, h, dark = true }) {
  const ink = dark ? BRAND.secondary : BRAND.primary;
  const cx = x + w / 2;
  return `<g data-role="guest-silhouette" data-photo="none">`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${BRAND.deep}" opacity="${dark ? 1 : 0.08}"/>`
    + `<circle cx="${cx}" cy="${y + h * 0.42}" r="${w * 0.17}" fill="${ink}" opacity="0.55"/>`
    + `<path d="M ${cx - w * 0.26} ${y + h * 0.86} Q ${cx - w * 0.26} ${y + h * 0.6} ${cx} ${y + h * 0.6} Q ${cx + w * 0.26} ${y + h * 0.6} ${cx + w * 0.26} ${y + h * 0.86}" fill="${ink}" opacity="0.55"/>`
    + '</g>';
}
export function guestCard({ x, y, w, h, name, note, dark = true }) {
  return `<g data-role="guest-card">`
    + silhouette({ x, y, w, h: h * 0.72, dark })
    + text({ x, y: y + h * 0.72 + 46, s: name, size: 32, fill: dark ? BRAND.secondary : BRAND.primary, weight: 500, role: 'guest-name', maxw: w })
    + text({ x, y: y + h * 0.72 + 86, s: note, size: 24, fill: dark ? BRAND.secondary : BRAND.primary, opacity: 0.62, role: 'guest-note', maxw: w })
    + '</g>';
}

export function agendaRow({ x, y, w, index, item, rowH, dark }) {
  const ink = dark ? BRAND.secondary : BRAND.primary;
  return `<g data-role="agenda-row" data-index="${index}" data-y="${Math.round(y)}" data-rowh="${rowH}">`
    + text({ x, y: y + 44, s: item.time, size: 32, fill: BRAND.accent, weight: 500, role: 'agenda-time', maxw: 190 })
    + text({ x: x + 210, y: y + 44, s: item.title, size: 34, fill: ink, weight: 500, role: 'agenda-title', maxw: w - 210 })
    + text({ x: x + 210, y: y + 88, s: item.speaker, size: 26, fill: ink, opacity: 0.6, role: 'agenda-speaker', maxw: w - 210 })
    + `<rect data-role="agenda-divider" x="${x}" y="${y + rowH - 12}" width="${w}" height="1" fill="${ink}" opacity="0.18"/>`
    + '</g>';
}

export function sectionHeader({ x, y, w, title, kicker, dark, size = 40 }) {
  const ink = dark ? BRAND.secondary : BRAND.primary;
  return `<g data-role="section-header">`
    + text({ x, y, s: title, size, fill: ink, weight: 700, role: 'section-title', maxw: w })
    + text({ x: x + w, y, s: kicker, size: 24, fill: ink, opacity: 0.55, weight: 400, anchor: 'end', role: 'section-kicker', maxw: w / 2 })
    + `<rect x="${x}" y="${y + 18}" width="96" height="3" fill="${BRAND.accent}"/></g>`;
}
