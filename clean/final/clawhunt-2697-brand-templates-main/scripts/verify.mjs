// verify.mjs —— 跑全部核对项，逐条打印 AC 结论，同时写 docs/checks/ac-states.log。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, runAll } from './verify-core.mjs';

const r = runAll();
const lines = [];
const t = (s) => { lines.push(s); console.log(s); };
let fail = 0;
const verdict = (ok, label, detail) => { if (!ok) fail += 1; t(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  ' + detail : ''}`); };

t('== AC1 方图与 3:4 竖图各 5 种页型，页码样式统一 ==');
for (const p of r.pageTypes) {
  verdict(p.types.join(',') === 'cover,content,data,quote,ending', '5 种页型 ' + p.fmt, p.types.join(','));
  verdict(p.ok, '页码统一 ' + p.fmt, `${p.pageNumbers.join(' ')} · 右下偏移 ${p.right}/${p.bottom}`);
}
for (const s of r.sizes) verdict(s[2], 'PNG 尺寸 ' + s[0], s[1]);
for (const p of r.pngs) t(`MEASURE  ${p.file}  ${p.w}×${p.h}`);

t('== AC2 长图议程 3–8 项自动排布 ==');
for (const a of r.agenda) {
  verdict(a.inRange && a.gapOk && a.noOverlap && a.rows === a.n, `议程 ${a.n} 项`,
    `行距 ${a.gap} px · 行数 ${a.rows} · 行位置不重叠 ${a.noOverlap} · 整图在 3000–5000 px 内 ${a.inRange}`);
}
for (const l of r.pngs.filter((p) => p.file.includes('long-'))) verdict(l.h >= 3000 && l.h <= 5000, '长图 PNG 实测高 ' + l.file.split('/').pop(), `${l.w}×${l.h}`);

t('== AC3 活动类型标签 3 种样式 ==');
const labels = r.badges.map((b) => b.label).join(',');
verdict(labels === '公开,会员专享,闭门会', '标签文字', labels);
verdict(new Set(r.badges.map((b) => b.fill)).size === 3, '填充色互不相同', r.badges.map((b) => `${b.type}:${b.fill}`).join(' '));
verdict(new Set(r.badges.map((b) => b.stroke)).size === 3, '描边样式互不相同', r.badges.map((b) => `${b.type}:${b.stroke}`).join(' '));

t('== AC4 嘉宾剪影占位与虚构称呼 ==');
for (const g of r.guests) {
  verdict(g.silhouettes > 0 && g.allPlaceholder && g.photo, '嘉宾占位 ' + g.slug, `剪影 ${g.silhouettes} 个 · ${g.names.join(' / ')}`);
}

t('== 附加：无位图/实体/密钥，文本不溢出 ==');
verdict(r.hygiene.length === 0, 'SVG 卫生检查', r.hygiene.length ? r.hygiene.join(' ; ') : '无 <image>、无 base64、无 HTML 实体');
verdict(r.overflow.bad.length === 0, '文本不溢出', `核对 ${r.overflow.checked} 行文本` + (r.overflow.bad.length ? ' 溢出 ' + JSON.stringify(r.overflow.bad.slice(0, 3)) : ''));

t(fail === 0 ? '总计：全部通过' : `总计：${fail} 项失败`);
fs.mkdirSync(path.join(ROOT, 'docs/checks'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/checks/ac-states.log'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(ROOT, 'docs/checks/sizes.txt'), ['# PNG 实测尺寸（verify.mjs 从 PNG 头部读取，非手写）', ...r.pngs.map((p) => `${p.file}\t${p.w}×${p.h}`)].join('\n') + '\n');
process.exit(fail === 0 ? 0 : 1);