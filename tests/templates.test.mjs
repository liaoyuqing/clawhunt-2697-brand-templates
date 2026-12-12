// tests/templates.test.mjs —— node --test 入口：把 AC 逐条固化，任一失败即中断。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readJson, readFile, pngSize, checkSizes, checkPngInventory, checkPageTypes, checkAgendaFlow, checkBadges, checkGuests, checkHygiene, checkOverflow, texts } from '../scripts/verify-core.mjs';

const man = readJson('manifest.json');

test('AC1 方图与 3:4 竖图各有 5 种页型', () => {
  for (const fmt of ['square', 'portrait']) {
    assert.equal(man.carousels[fmt].pages.length, 5, fmt + ' 页数');
    assert.deepEqual(man.carousels[fmt].pages.map((p) => p.type), ['cover', 'content', 'data', 'quote', 'ending']);
  }
});

test('AC1 页码样式统一（同一字级、右下同一锚点、NN / MM）', () => {
  const rows = checkPageTypes();
  for (const r of rows) {
    assert.ok(r.ok, r.fmt + ' 页码 ' + r.pageNumbers.join(','));
    assert.equal(r.right, 72);
    assert.equal(r.bottom, 56);
  }
});

test('AC1 PNG 成品尺寸与画幅一致', () => {
  for (const r of checkSizes()) assert.ok(r[2], r[0] + ' 实际 ' + r[1]);
});

test('AC1 竖图画布为 1242×1656（字面量，不依赖 manifest）', () => {
  for (const p of man.carousels.portrait.pages) {
    const s = pngSize(p.png);
    assert.equal(s.w, 1242, p.png + ' 宽');
    assert.equal(s.h, 1656, p.png + ' 高');
  }
  const svg = readFile(man.carousels.portrait.pages[0].svg);
  assert.ok(/width="1242" height="1656"/.test(svg), '竖图 SVG 根节点画布');
});

test('AC2 长图议程 3–8 项增减后自动排布', () => {
  const rows = checkAgendaFlow();
  assert.equal(rows.length, 6);
  for (const r of rows) {
    assert.equal(r.rows, r.n, r.n + ' 项导出后行数');
    assert.ok(r.inRange, r.n + ' 项整图 ' + r.height + ' px 超出 3000–5000');
    assert.ok(r.gapOk, r.n + ' 项行位置重叠');
    assert.ok(r.noOverlap, r.n + ' 项议程压到报名须知');
  }
  // 3 项与 8 项导出示例都在仓库里
  const pngs = man.longs.map((l) => l.png);
  assert.ok(pngs.includes('exports/long-3items-public.png'));
  assert.ok(pngs.includes('exports/long-8items-members.png'));
});

test('AC3 活动类型标签 3 种样式互不相同', () => {
  const b = checkBadges();
  assert.deepEqual(b.map((x) => x.label), ['公开', '会员专享', '闭门会']);
  assert.equal(new Set(b.map((x) => x.fill)).size, 3);
  assert.equal(new Set(b.map((x) => x.stroke)).size, 3);
});

test('AC4 嘉宾全部为剪影占位与虚构称呼', () => {
  for (const g of checkGuests()) {
    assert.ok(g.silhouettes >= 3, g.slug + ' 剪影数量');
    assert.ok(g.allPlaceholder, g.slug + ' 称呼 ' + g.names.join(','));
    assert.ok(g.photo, g.slug + ' 缺少 data-photo="none"');
  }
});

test('全仓 SVG 不含位图与 HTML 实体', () => {
  assert.deepEqual(checkHygiene(), []);
});

test('文本不溢出画幅栏宽', () => {
  const o = checkOverflow();
  assert.deepEqual(o.bad, [], JSON.stringify(o.bad.slice(0, 3)));
  assert.ok(o.checked > 200, '核对行数 ' + o.checked);
});

test('长图高度落在 3000–5000 px', () => {
  for (const l of man.longs) {
    const s = pngSize(l.png);
    assert.equal(s.w, 1080);
    assert.ok(s.h >= 3000 && s.h <= 5000, l.slug + ' ' + s.h);
    assert.equal(s.h, l.height, l.slug + ' manifest 与 PNG 实测不一致');
  }
  // 正文引用的两个导出示例高度，直接钉在 PNG 实测值上
  assert.equal(pngSize('exports/long-3items-public.png').h, 3311);
  assert.equal(pngSize('exports/long-8items-members.png').h, 4131);
});

test('docs/checks/sizes.txt 与实际 PNG 头部逐张一致', () => {
  const txt = readFile('docs/checks/sizes.txt');
  for (const p of checkPngInventory()) {
    assert.ok(txt.includes(p.file + '\t' + p.w + '×' + p.h), '缺少 ' + p.file);
  }
});

test('占位格式唯一：无英文变体', () => {
  const en = ['G' + 'uest [A-Z]', 'Fic' + 'tional', 'Member Space ' + 'Platform'];
  const bad = new RegExp(en.join('|') + '|示' + '例站点');
  const files = ['README.md', 'docs/usage.md', 'src/tokens.mjs', 'src/long.mjs',
    ...man.longs.map((l) => l.svg), ...man.carousels.portrait.pages.map((p) => p.svg)];
  for (const f of files) {
    if (!fs.existsSync(path.join(ROOT, f))) continue;
    assert.ok(!bad.test(readFile(f)), f + ' 含英文占位变体或旧画布尺寸');
  }
});

test('每张轮播图都有页码元素与页型标记', () => {
  for (const p of [...man.carousels.square.pages, ...man.carousels.portrait.pages]) {
    const svg = readFile(p.svg);
    assert.ok(/data-role="page-number"/.test(svg), p.svg + ' 缺页码');
    assert.ok(new RegExp('data-page-type="' + p.type + '"').test(svg), p.svg + ' 页型标记');
    assert.ok(texts(svg).length > 0);
  }
});

test('字体子集随仓库附带且体积可控', () => {
  for (const f of ['NotoSansSC-Regular.otf', 'NotoSansSC-Medium.otf', 'NotoSansSC-Bold.otf']) {
    const st = fs.statSync(path.join(ROOT, 'assets/fonts', f));
    assert.ok(st.size > 50 * 1024 && st.size < 400 * 1024, f + ' 体积 ' + st.size);
  }
});