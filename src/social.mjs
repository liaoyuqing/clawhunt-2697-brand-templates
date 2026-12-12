// social.mjs —— 社群转发小图 800×800：活动预告与报名截止提醒两款。
import { BRAND, FORMATS } from './tokens.mjs';
import { text, wrap } from './text.mjs';
import { svgOpen, svgClose, rect, badge, qrPlaceholder } from './components.mjs';

const C = BRAND;
const S = FORMATS.social;
const M = S.margin;
const CW = S.w - M * 2;

export function renderSocial(content) {
  const head = svgOpen({ w: S.w, h: S.h, format: 'social', pageType: 'social-' + content.variant, index: 1, total: 1 });
  const titleLines = content.titleLines || wrap(content.title, CW, 56);
  let body;
  if (content.variant === 'preview') {
    body = rect({ x: 0, y: 0, w: S.w, h: S.h, fill: C.primary, role: 'page-bg' })
      + `<rect data-role="accent-block" x="${M}" y="${M}" width="56" height="56" fill="${C.accent}"/>`
      + text({ x: M + 76, y: M + 40, s: '活动预告', size: 30, fill: C.secondary, opacity: 0.8, spacing: 3, role: 'social-kicker', maxw: CW - 80 })
      + text({ x: M, y: 232, s: content.title, size: 56, fill: C.paper, weight: 700, lh: 74, role: 'social-title', maxw: CW, lines: titleLines })
      + badge({ x: M, y: 232 + (titleLines.length - 1) * 74 + 52, type: content.badge, size: 24 })
      + text({ x: M, y: 592, s: content.line1, size: 30, fill: C.secondary, opacity: 0.78, role: 'social-line1', maxw: CW })
      + text({ x: M, y: 644, s: content.line2, size: 30, fill: C.accent, weight: 500, role: 'social-line2', maxw: CW })
      + `<rect data-role="social-rule" x="${M}" y="700" width="${CW}" height="1" fill="${C.secondary}" opacity="0.25"/>`
      + text({ x: M, y: 744, s: '会员空间平台 · 扫码报名', size: 24, fill: C.secondary, opacity: 0.55, role: 'social-footer', maxw: CW });
  } else {
    body = rect({ x: 0, y: 0, w: S.w, h: S.h, fill: C.secondary, role: 'page-bg' })
      + `<rect data-role="accent-band" x="0" y="0" width="${S.w}" height="168" fill="${C.accent}"/>`
      + text({ x: M, y: 118, s: '报名截止提醒', size: 44, fill: C.paper, weight: 700, spacing: 2, role: 'social-kicker', maxw: CW })
      + text({ x: M, y: 300, s: content.title, size: 56, fill: C.primary, weight: 700, lh: 74, role: 'social-title', maxw: CW, lines: titleLines })
      + text({ x: M, y: 300 + (titleLines.length - 1) * 74 + 96, s: content.deadline, size: 36, fill: C.primary, opacity: 0.9, weight: 500, role: 'social-deadline', maxw: CW })
      + badge({ x: M, y: 300 + (titleLines.length - 1) * 74 + 146, type: content.badge, size: 24 })
      + text({ x: M, y: 300 + (titleLines.length - 1) * 74 + 218, s: content.cta, size: 30, fill: C.primary, opacity: 0.75, role: 'social-cta', maxw: CW - 190 })
      + qrPlaceholder({ x: S.w - M - 160, y: 528, size: 160, label: '报名二维码占位', dark: false })
      + text({ x: M, y: 744, s: '会员空间平台 · 席位有限', size: 24, fill: C.primary, opacity: 0.55, role: 'social-footer', maxw: CW - 190 });
  }
  return head + body + svgClose;
}