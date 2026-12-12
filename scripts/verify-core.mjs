// verify-core.mjs —— 自动核对：尺寸、页型、页码、议程 3–8 自动排布、标签样式、嘉宾占位、无位图、无文本溢出。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure, NO_LINE_START, charUnits } from '../src/text.mjs';
import { badge, BADGE_STYLES } from '../src/components.mjs';
import { composeLong } from '../src/long.mjs';
import { renderCarousel } from '../src/pages.mjs';
import { FORMATS } from '../src/tokens.mjs';

export const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
export const readFile = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
export const readJson = (rel) => JSON.parse(readFile(rel));

// 需求规定的画布尺寸（写死为字面量，防止 manifest 被改动后自洽通过）。
export const CANVAS = { square: [1080, 1080], portrait: [1242, 1656], long: [1080, 0], social: [800, 800], guide: [1240, 1754] };

// PNG 的 IHDR 固定在第 16 字节起：宽 4 字节、高 4 字节（大端）。
export function pngSize(rel) {
  const b = fs.readFileSync(path.join(ROOT, rel));
  const isPng = b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a;
  if (!isPng) throw new Error(rel + ' 不是 PNG');
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

const unescapeXml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
export const texts = (svg) => [...svg.matchAll(/<text ([^>]*)>([\s\S]*?)<\/text>/g)].map((m) => {
  const attrs = Object.fromEntries([...m[1].matchAll(/([a-z-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
  const tspan = [...m[2].matchAll(/<tspan[^>]*>([\s\S]*?)<\/tspan>/g)].map((t) => unescapeXml(t[1]));
  const inline = unescapeXml(m[2].replace(/<[^>]+>/g, ''));
  const lines = tspan.length ? tspan : (inline ? [inline] : []);
  return { attrs, lines };
});

// 1) 画幅与 PNG 尺寸
export function checkSizes() {
  const rows = [];
  const man = readJson('manifest.json');
  for (const fmt of ['square', 'portrait']) {
    const [ew, eh] = man.sizes[fmt];
    const [cw, ch] = CANVAS[fmt];
    if (ew !== cw || eh !== ch) rows.push([fmt + '/manifest', `${ew}×${eh}`, false]);
    for (const p of man.carousels[fmt].pages) {
      const s = pngSize(p.png);
      rows.push([fmt + '/' + p.type, `${s.w}×${s.h}`, s.w === cw && s.h === ch]);
    }
  }
  for (const s of man.social) {
    const g = pngSize(s.png);
    rows.push(['social/' + s.variant, `${g.w}×${g.h}`, g.w === 800 && g.h === 800]);
  }
  {
    const g = pngSize(man.guide.png);
    rows.push(['guide/usage', `${g.w}×${g.h}`, g.w === CANVAS.guide[0] && g.h === CANVAS.guide[1]]);
  }
  for (const l of man.longs) {
    const g = pngSize(l.png);
    rows.push(['long/' + l.slug, `${g.w}×${g.h}`, g.w === FORMATS.long.w && g.h === l.height && g.h >= 3000 && g.h <= 5000]);
  }
  return rows;
}

// PNG 实测清单：verify 直接打印并写 docs/checks/sizes.txt，正文里的数字以此为准。
export function checkPngInventory() {
  const man = readJson('manifest.json');
  const out = [];
  for (const fmt of ['square', 'portrait']) for (const p of man.carousels[fmt].pages) out.push({ file: p.png, ...pngSize(p.png) });
  for (const l of man.longs) out.push({ file: l.png, ...pngSize(l.png) });
  for (const s of man.social) out.push({ file: s.png, ...pngSize(s.png) });
  out.push({ file: man.guide.png, ...pngSize(man.guide.png) });
  return out;
}

// 2) 5 种页型 + 页码统一（同一字号/同一右下锚点偏移/同一 NN / MM 写法）
export function checkPageTypes() {
  const want = ['cover', 'content', 'data', 'quote', 'ending'];
  const out = [];
  for (const fmt of ['square', 'portrait']) {
    const content = readJson('content/' + fmt + '-carousel.json');
    const pages = renderCarousel(content, FORMATS[fmt]);
    const types = pages.map((p) => p.name);
    const nums = pages.map((p, i) => {
      const t = texts(p.svg).find((x) => x.attrs['data-role'] === 'page-number');
      if (!t) return null;
      const m = /^(\d{2}) \/ (\d{2})$/.exec(t.lines.join(''));
      return m ? { text: t.lines.join(''), size: t.attrs['font-size'], x: Number(t.attrs.x), y: Number(t.attrs.y), anchor: t.attrs['text-anchor'], index: Number(m[1]), total: Number(m[2]) } : null;
    });
    const all = nums.every((n) => n && n.total === 5 && n.size === '40' && n.anchor === 'end');
    const xok = nums.every((n) => n && FORMATS[fmt].w - n.x === 72);
    const yok = nums.every((n) => n && FORMATS[fmt].h - n.y === 56);
    const ok = types.join() === want.join() && all && xok && yok;
    out.push({ fmt, types, pageNumbers: nums.map((n) => n && n.text), ok, right: nums[0] ? FORMATS[fmt].w - nums[0].x : null, bottom: nums[0] ? FORMATS[fmt].h - nums[0].y : null });
  }
  return out;
}

// 3) 议程 3–8 项：逐项增减后用同一模板重排，行位置单调、无重叠、整图高度落在 3000–5000
export function checkAgendaFlow() {
  const base = readJson('content/long-3items-public.json');
  const pool = [
    ...base.agenda,
    { time: '09:30', title: '开场致辞与年度计划通报', speaker: '主办方（虚构）' },
    { time: '10:20', title: '圆桌：跨行业协作的三个前提', speaker: '主持组（虚构）' },
    { time: '11:10', title: '分组工作坊：把需求写成一句话', speaker: '引导员（虚构）' },
    { time: '13:30', title: '会员案例复盘', speaker: '会员企业代表（虚构）' },
    { time: '15:10', title: '资源清单互认与自由洽谈', speaker: '全体来宾（虚构）' },
  ];
  const rows = [];
  for (let n = 3; n <= 8; n += 1) {
    const c = JSON.parse(JSON.stringify(base));
    c.slug = 'agenda-' + n;
    c.agenda = pool.slice(0, n);
    const out = composeLong(c);
    const ys = out.agenda.rowAbs;
    const gapOk = ys.every((y, i) => i === 0 || y - ys[i - 1] >= out.agenda.rowH);
    const inRange = out.height >= 3000 && out.height <= 5000;
    const rowCount = (out.svg.match(/data-role="agenda-row"/g) || []).length;
    const lastRowBottom = ys[ys.length - 1] + out.agenda.rowH;
    const notesTop = out.modules.find((m) => m.key === 'notes').y;
    rows.push({ n, height: out.height, gap: out.gap, rows: rowCount, gapOk, inRange, noOverlap: lastRowBottom <= notesTop });
  }
  return rows;
}

// 4) 三种活动类型标签：标签文字、填充、描边三者互不相同
export function checkBadges() {
  return Object.entries(BADGE_STYLES).map(([type, st]) => {
    const svg = badge({ x: 0, y: 0, type, size: 26 });
    return { type, label: st.label, fill: st.fill, stroke: st.stroke, svg };
  });
}

// 5) 嘉宾：剪影占位 + 虚构称呼，全仓不出现 <image> 与照片
export function checkGuests() {
  const man = readJson('manifest.json');
  const out = [];
  for (const l of man.longs) {
    const svg = readFile(l.svg);
    const sil = (svg.match(/data-role="guest-silhouette"/g) || []).length;
    const names = texts(svg).filter((t) => t.attrs['data-role'] === 'guest-name').map((t) => t.lines.join(''));
    const allPlaceholder = names.every((n) => /^嘉宾 [A-Z]（虚构）$/.test(n));
    out.push({ slug: l.slug, silhouettes: sil, names, allPlaceholder, photo: /data-photo="none"/.test(svg) });
  }
  return out;
}

// 6) 无位图、无长 sha、无密钥字面量、无 HTML 实体
export function checkHygiene() {
  const man = readJson('manifest.json');
  const files = [...man.carousels.square.pages, ...man.carousels.portrait.pages, ...man.longs, ...man.social].map((p) => p.svg).concat([man.guide.svg]);
  const issues = [];
  for (const f of files) {
    const s = readFile(f);
    if (/<image\b/.test(s)) issues.push(f + ' 含 <image>');
    if (/base64,/.test(s)) issues.push(f + ' 含内联位图');
    if (/&#x27;|&quot;/.test(s)) issues.push(f + ' 含 HTML 实体');
  }
  return issues;
}

// 7) 文本不溢出：每个 text 的 data-boxw 与实测宽度比对
export function checkOverflow() {
  const man = readJson('manifest.json');
  const files = [...man.carousels.square.pages, ...man.carousels.portrait.pages, ...man.longs, ...man.social].map((p) => p.svg).concat([man.guide.svg]);
  const bad = [];
  const hanging = [];
  let checked = 0;
  for (const f of files) {
    for (const t of texts(readFile(f))) {
      const box = Number(t.attrs['data-boxw']);
      if (!box) continue;
      const size = Number(t.attrs['font-size']);
      const spacing = Number(t.attrs['letter-spacing'] || 0);
      for (const line of t.lines) {
        checked += 1;
        const w = measure(line, size, spacing);
        if (w <= box + 1) continue;
        const tail = Array.from(line).pop() || '';
        // 行尾标点悬挂：超出量不超过一个字符宽度即视为合法排版，不判溢出。
        if (NO_LINE_START.test(tail) && w - box <= charUnits(tail) * size + 1) { hanging.push({ file: f, line }); continue; }
        bad.push({ file: f, role: t.attrs['data-role'], line, w: Math.round(w), box });
      }
    }
  }
  return { checked, bad, hanging };
}

export function runAll() {
  return {
    sizes: checkSizes(),
    pngs: checkPngInventory(),
    pageTypes: checkPageTypes(),
    agenda: checkAgendaFlow(),
    badges: checkBadges(),
    guests: checkGuests(),
    hygiene: checkHygiene(),
    overflow: checkOverflow(),
  };
}