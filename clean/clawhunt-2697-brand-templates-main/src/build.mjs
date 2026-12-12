// build.mjs —— 一次构建三件事：写 SVG 可编辑源文件 → 按用字裁剪字体子集 → 渲染 PNG 成品，并写 manifest 供核对。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { FORMATS, FONTS } from './tokens.mjs';
import { renderCarousel } from './pages.mjs';
import { composeLong } from './long.mjs';
import { renderSocial } from './social.mjs';
import { renderGuide } from './guide.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const writeSvg = (rel, svg) => { fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true }); fs.writeFileSync(path.join(ROOT, rel), svg); };
const writePng = (rel, buf) => { fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true }); fs.writeFileSync(path.join(ROOT, rel), buf); };

const pairs = [];
const record = (relSvg, relPng) => { pairs.push([relSvg, relPng]); };

// 1) 轮播：方图与 3:4 竖图，各 5 种页型
const carousels = {};
for (const [fmtName, contentPath] of [['square', 'content/square-carousel.json'], ['portrait', 'content/portrait-carousel.json']]) {
  const fmt = FORMATS[fmtName];
  const content = read(contentPath);
  if (content.pages.length !== 5) throw new Error(fmtName + ' 示例应为 5 页，当前 ' + content.pages.length);
  const pages = renderCarousel(content, fmt);
  carousels[fmtName] = { total: pages.length, pages: [] };
  pages.forEach((p, i) => {
    const no = String(i + 1).padStart(2, '0');
    const relSvg = `templates/${fmtName}/${no}-${p.name}.svg`;
    const relPng = `exports/${fmtName}-${no}-${p.name}.png`;
    writeSvg(relSvg, p.svg);
    carousels[fmtName].pages.push({ index: i + 1, type: p.name, svg: relSvg, png: relPng });
    record(relSvg, relPng);
  });
}

// 2) 活动报名长图：议程 3 / 8 / 4 项，三种活动类型标签各出一张
const longs = [];
for (const contentPath of ['content/long-3items-public.json', 'content/long-8items-members.json', 'content/long-4items-closed.json']) {
  const content = read(contentPath);
  const out = composeLong(content);
  const relSvg = `templates/long/${content.slug}.svg`;
  const relPng = `exports/${content.slug}.png`;
  writeSvg(relSvg, out.svg);
  longs.push({ slug: content.slug, badge: content.act.badge, svg: relSvg, png: relPng, height: out.height, gap: out.gap, modules: out.modules, agenda: out.agenda });
  record(relSvg, relPng);
}

// 3) 社群转发小图 800×800 两款
const social = [];
for (const contentPath of ['content/social-preview.json', 'content/social-deadline.json']) {
  const content = read(contentPath);
  const svg = renderSocial(content);
  const relSvg = `templates/social/${content.slug}.svg`;
  const relPng = `exports/${content.slug}.png`;
  writeSvg(relSvg, svg);
  social.push({ slug: content.slug, variant: content.variant, svg: relSvg, png: relPng });
  record(relSvg, relPng);
}

// 4) 1 页套用说明
const guideSvg = renderGuide();
writeSvg('templates/guide-1p.svg', guideSvg);
record('templates/guide-1p.svg', 'exports/usage-guide.png');

// 5) 字体子集：只保留模板实际用到的字，仓库体积从 25 MB 降到几百 KB
const charset = [...new Set(Array.from(
  [...carousels.square.pages, ...carousels.portrait.pages].map((p) => fs.readFileSync(path.join(ROOT, p.svg), 'utf8')).join('')
  + longs.map((l) => fs.readFileSync(path.join(ROOT, l.svg), 'utf8')).join('')
  + social.map((s) => fs.readFileSync(path.join(ROOT, s.svg), 'utf8')).join('')
  + guideSvg
  .replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  + '0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:;!?()[]{}%/+-=·—「」『』（）·…'
))];
fs.mkdirSync(path.join(ROOT, 'assets/fonts'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets/fonts/charset.txt'), charset.join(''));
const fontPaths = Object.values(FONTS);
if (!fontPaths.every((p) => fs.existsSync(path.join(ROOT, p)))) {
  execFileSync('python', [path.join(ROOT, 'scripts/subset_fonts.py'), path.join(ROOT, 'assets/fonts/charset.txt'), path.join(ROOT, 'assets/fonts')], { stdio: 'inherit' });
}

// 6) 渲染 PNG（resvg 只读字体文件，不联网、不加载系统字体）
function render(svgRel, pngRel) {
  const svg = fs.readFileSync(path.join(ROOT, svgRel), 'utf8');
  const resvg = new Resvg(svg, {
    font: { fontFiles: fontPaths.map((p) => path.join(ROOT, p)), loadSystemFonts: false, defaultFontFamily: 'Noto Sans SC' },
  });
  writePng(pngRel, resvg.render().asPng());
}
for (const [relSvg, relPng] of pairs) render(relSvg, relPng);

const manifest = {
  generator: 'src/build.mjs',
  sizes: { square: [FORMATS.square.w, FORMATS.square.h], portrait: [FORMATS.portrait.w, FORMATS.portrait.h], social: [FORMATS.social.w, FORMATS.social.h], guide: [1240, 1754] },
  carousels, longs, social,
  guide: { svg: 'templates/guide-1p.svg', png: 'exports/usage-guide.png' },
  counts: { svg: pairs.length, png: pairs.length },
};
fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`构建完成：SVG ${pairs.length} 个，PNG ${pairs.length} 个，长图高度 ${longs.map((l) => l.height).join(' / ')} px`);
for (const l of longs) console.log(`  ${l.slug}: 议程 ${l.agenda.rows} 项，整图 ${l.height} px，模块间距 ${l.gap} px`);
