// guide.mjs —— 1 页套用说明（A4 竖版 1240×1754），给设计与运营照着改模板用。
import { BRAND } from './tokens.mjs';
import { text, wrap } from './text.mjs';
import { svgOpen, svgClose, rect } from './components.mjs';

const C = BRAND;
const W = 1240, H = 1754, M = 96, CW = W - M * 2;

const BLOCKS = [
  { no: '01', title: '颜色与字体', body: '主色 #1F2A44、辅色 #E8DCC8、强调色 #E4572E；浅底 #F7F3EC。字体统一 Noto Sans SC（SIL OFL 1.1，可商用），Regular 400 / Medium 500 / Bold 700 三档，不混用其他字体。' },
  { no: '02', title: '页型与张数', body: '方图 1080×1080 与竖图 1242×1656 各有封面、内容、数据、引用、结尾 5 种页型；轮播 3–9 张，页码格式统一为「02 / 05」，右下角同一锚点。' },
  { no: '03', title: '长图增减模块', body: '改 content/long-*.json 的 agenda 数组（3–8 项），或删减 guests、notes 条目；模块高度随内容重算，整图高度自动保持在 3000–5000 px。超出上限时构建会报错并提示精简。' },
  { no: '04', title: '导出与命名', body: 'npm run build 同时产出 templates/（SVG 可编辑源文件）与 exports/（PNG 成品）。命名格式 {画幅}-{序号}-{页型}.png，长图为 long-{议程项数}items-{标签}.png。' },
  { no: '05', title: '合规底线', body: '只用虚构内容：活动名、时间、地点均为占位；嘉宾只用剪影与「嘉宾 A（虚构）」这类称呼；二维码只画占位框，不出现真实人名、企业名与联系方式。' },
];

export function renderGuide() {
  const head = svgOpen({ w: W, h: H, format: 'guide', pageType: 'usage-guide', index: 1, total: 1 });
  let y = 330;
  const blocks = BLOCKS.map((b) => {
    const lines = wrap(b.body, CW - 90, 26);
    const h = lines.length * 40 + 78;
    const svg = `<g data-role="guide-block" data-index="${b.no}">`
      + text({ x: M, y, s: b.no, size: 40, fill: C.accent, weight: 700, role: 'guide-no', maxw: 80 })
      + text({ x: M + 90, y, s: b.title, size: 40, fill: C.primary, weight: 700, role: 'guide-title', maxw: CW - 90 })
      + text({ x: M + 90, y: y + 46, s: b.body, size: 26, fill: C.primary, opacity: 0.72, lh: 40, role: 'guide-body', maxw: CW - 90, lines })
      + `<rect data-role="guide-rule" x="${M}" y="${y + h - 26}" width="${CW}" height="1" fill="${C.primary}" opacity="0.12"/>`
      + '</g>';
    y += h;
    return svg;
  }).join('');
  return head
    + rect({ x: 0, y: 0, w: W, h: H, fill: C.paper, role: 'page-bg' })
    + `<rect x="${M}" y="${M}" width="48" height="48" fill="${C.accent}"/>`
    + text({ x: M + 68, y: M + 34, s: '会员空间平台 · 上线物料', size: 26, fill: C.primary, opacity: 0.7, spacing: 2, role: 'guide-brand', maxw: CW - 80 })
    + text({ x: M, y: 198, s: '多图轮播与活动报名长图模板 · 套用说明', size: 46, fill: C.primary, weight: 700, role: 'guide-h1', maxw: CW })
    + text({ x: M, y: 246, s: '一套模板覆盖 5 种页型 × 2 种画幅、组件化长图与 2 款社群小图；本页即全部改动规则。', size: 24, fill: C.primary, opacity: 0.6, role: 'guide-sub', maxw: CW })
    + blocks
    + text({ x: W - M, y: H - M, s: 'v1.0 · 虚构示例', size: 22, fill: C.primary, opacity: 0.45, anchor: 'end', role: 'guide-foot', maxw: CW })
    + svgClose;
}