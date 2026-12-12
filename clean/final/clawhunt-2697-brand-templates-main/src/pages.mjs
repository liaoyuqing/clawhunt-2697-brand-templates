// pages.mjs —— 方图 / 3:4 竖图共用的 5 种页型：封面、内容、数据、引用、结尾。
import { FORMATS, BRAND } from './tokens.mjs';
import { text, wrap, measure } from './text.mjs';
import { svgOpen, svgClose, rect, pageNumber, brandLockup } from './components.mjs';

const C = BRAND;
const LAYOUT = {
  square: { labelY: 150, titleY: 268, bulletStart: 470, bulletGap: 168, dataStart: 440, dataGap: 185,
    quoteY: 430, attrY: 790, endTitleY: 470, kickerY: 300, coverTitleY: 400, coverRuleY: 720, coverSubY: 780 },
  portrait: { labelY: 232, titleY: 352, bulletStart: 680, bulletGap: 240, dataStart: 640, dataGap: 300,
    quoteY: 690, attrY: 1250, endTitleY: 720, kickerY: 460, coverTitleY: 620, coverRuleY: 1170, coverSubY: 1260 },
};

function checkFits(s, maxw, size, spacing, role) {
  for (const ln of wrap(s, maxw, size, spacing)) {
    if (measure(ln, size, spacing) > maxw + 0.5) throw new Error(role + ' 溢出: ' + ln);
  }
}

function contentPage(page, fmt, index, total) {
  const T = fmt.type, L = LAYOUT[fmt.id], m = fmt.margin, cw = fmt.w - m * 2;
  checkFits(page.title, cw, T.title2, 0, 'content-title');
  page.bullets.forEach((b, i) => checkFits(b, cw - 92, T.bullet, 0, 'bullet' + i));
  const bullets = page.bullets.map((b, i) => {
    const y = L.bulletStart + i * L.bulletGap;
    return `<g data-role="bullet" data-index="${i + 1}">`
      + text({ x: m, y, s: String(i + 1).padStart(2, '0'), size: T.bulletNum, fill: C.accent, weight: 700, role: 'bullet-num', maxw: 80 })
      + text({ x: m + 92, y, s: b, size: T.bullet, fill: C.primary, opacity: 0.9, lh: T.bulletLh, role: 'bullet-text', maxw: cw - 92 })
      + '</g>';
  }).join('');
  return rect({ x: 0, y: 0, w: fmt.w, h: fmt.h, fill: C.paper, role: 'page-bg' })
    + text({ x: m, y: L.labelY, s: page.label, size: T.label, fill: C.accent, weight: 500, spacing: 4, role: 'page-label', maxw: cw })
    + rect({ x: m, y: L.labelY + 24, w: cw, h: 1, fill: C.primary, opacity: 0.18 })
    + text({ x: m, y: L.titleY, s: page.title, size: T.title2, fill: C.primary, weight: 700, lh: T.title2Lh, role: 'content-title', maxw: cw })
    + bullets
    + pageNumber({ w: fmt.w, h: fmt.h, index, total, dark: false });
}

function coverPage(page, fmt, index, total) {
  const T = fmt.type, L = LAYOUT[fmt.id], m = fmt.margin, cw = fmt.w - m * 2;
  checkFits(page.title, cw, T.title, 0, 'cover-title');
  checkFits(page.subtitle, cw, T.sub, 0, 'cover-subtitle');
  const kicker = page.kicker ? text({ x: m, y: L.kickerY, s: page.kicker, size: T.kicker, fill: C.accent, weight: 500, spacing: 4, role: 'kicker', maxw: cw }) : '';
  return rect({ x: 0, y: 0, w: fmt.w, h: fmt.h, fill: C.primary, role: 'page-bg' })
    + brandLockup({ x: m, y: m + T.brand, size: T.brand })
    + kicker
    + text({ x: m, y: L.coverTitleY, s: page.title, size: T.title, fill: C.paper, weight: 700, lh: T.titleLh, role: 'cover-title', maxw: cw })
    + rect({ x: m, y: L.coverRuleY, w: 72, h: 4, fill: C.accent })
    + text({ x: m, y: L.coverSubY, s: page.subtitle, size: T.sub, fill: C.secondary, opacity: 0.72, lh: T.sub * 1.5, role: 'cover-subtitle', maxw: cw })
    + pageNumber({ w: fmt.w, h: fmt.h, index, total, dark: true });
}

function dataPage(page, fmt, index, total) {
  const T = fmt.type, L = LAYOUT[fmt.id], m = fmt.margin, cw = fmt.w - m * 2;
  page.stats.forEach((s) => checkFits(s.value + (s.unit || ''), cw, T.value, 0, 'stat'));
  const stats = page.stats.map((s, i) => {
    const y = L.dataStart + i * L.dataGap;
    return `<g data-role="stat" data-index="${i + 1}">`
      + text({ x: m, y, s: s.value, size: T.value, fill: C.paper, weight: 700, role: 'stat-value', maxw: cw - 120 })
      + (s.unit ? text({ x: m + measure(s.value, T.value, 0) + 28, y, s: s.unit, size: T.unit, fill: C.accent, weight: 500, role: 'stat-unit', maxw: 120 }) : '')
      + text({ x: m, y: y + T.name * 1.6, s: s.name, size: T.name, fill: C.secondary, opacity: 0.66, role: 'stat-name', maxw: cw })
      + (i < page.stats.length - 1 ? `<rect data-role="stat-divider" x="${m}" y="${y + L.dataGap / 2}" width="${cw}" height="1" fill="${C.secondary}" opacity="0.16"/>` : '')
      + '</g>';
  }).join('');
  return rect({ x: 0, y: 0, w: fmt.w, h: fmt.h, fill: C.deep, role: 'page-bg' })
    + text({ x: m, y: L.labelY, s: page.label, size: T.label, fill: C.accent, weight: 500, spacing: 4, role: 'page-label', maxw: cw })
    + text({ x: m, y: L.titleY, s: page.title, size: T.title2, fill: C.paper, weight: 700, lh: T.title2Lh, role: 'content-title', maxw: cw })
    + stats
    + text({ x: m, y: fmt.h - 150, s: page.note, size: T.note, fill: C.secondary, opacity: 0.45, role: 'data-note', maxw: cw })
    + pageNumber({ w: fmt.w, h: fmt.h, index, total, dark: true });
}

function quotePage(page, fmt, index, total) {
  const T = fmt.type, L = LAYOUT[fmt.id], m = fmt.margin, cw = fmt.w - m * 2;
  checkFits(page.quote, cw - 96, T.quote, 0, 'quote');
  checkFits(page.attribution, cw, T.attr, 0, 'attr');
  return rect({ x: 0, y: 0, w: fmt.w, h: fmt.h, fill: C.secondary, role: 'page-bg' })
    + `<rect data-role="quote-bar" x="${m}" y="${L.quoteY - 160}" width="6" height="${fmt.h * 0.34}" fill="${C.accent}"/>`
    + text({ x: m + 56, y: L.quoteY, s: page.quote, size: T.quote, fill: C.primary, weight: 400, lh: T.quoteLh, role: 'quote-text', maxw: cw - 96 })
    + text({ x: m + 56, y: L.attrY, s: page.attribution, size: T.attr, fill: C.primary, opacity: 0.62, role: 'quote-attr', maxw: cw - 56 })
    + pageNumber({ w: fmt.w, h: fmt.h, index, total, dark: false });
}

function endingPage(page, fmt, index, total) {
  const T = fmt.type, L = LAYOUT[fmt.id], m = fmt.margin, cw = fmt.w - m * 2;
  checkFits(page.line, cw, T.endLine, 0, 'end-line');
  const cx = fmt.w / 2;
  return rect({ x: 0, y: 0, w: fmt.w, h: fmt.h, fill: C.primary, role: 'page-bg' })
    + `<rect data-role="end-mark" x="${cx - 26}" y="${L.endTitleY - 130}" width="52" height="52" fill="${C.accent}"/>`
    + text({ x: cx, y: L.endTitleY, s: page.title, size: T.endBrand, fill: C.paper, weight: 700, anchor: 'middle', spacing: 2, role: 'end-brand', maxw: cw })
    + text({ x: cx, y: L.endTitleY + T.endLine * 2.2, s: page.line, size: T.endLine, fill: C.secondary, opacity: 0.8, anchor: 'middle', role: 'end-line', maxw: cw })
    + text({ x: cx, y: L.endTitleY + T.endLine * 2.2 + T.endCta * 2, s: page.cta, size: T.endCta, fill: C.accent, anchor: 'middle', role: 'end-cta', maxw: cw })
    + pageNumber({ w: fmt.w, h: fmt.h, index, total, dark: true });
}

export function renderPage(page, fmt, index, total) {
  const head = svgOpen({ w: fmt.w, h: fmt.h, format: fmt.id, pageType: page.type, index, total });
  let body;
  switch (page.type) {
    case 'cover': body = coverPage(page, fmt, index, total); break;
    case 'content': body = contentPage(page, fmt, index, total); break;
    case 'data': body = dataPage(page, fmt, index, total); break;
    case 'quote': body = quotePage(page, fmt, index, total); break;
    case 'ending': body = endingPage(page, fmt, index, total); break;
    default: throw new Error('未知页型: ' + page.type);
  }
  return head + body + svgClose;
}

export function renderCarousel(content, fmt) {
  const total = content.pages.length;
  if (total < 3 || total > 9) throw new Error('轮播张数必须在 3–9 之间，当前 ' + total);
  return content.pages.map((p, i) => ({ name: p.type, svg: renderPage(p, fmt, i + 1, total) }));
}
