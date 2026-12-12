// src/long.mjs（高度夹取：不足撑间距，超高先压间距，仍超就报错）
const sumH = modules.reduce((a, m) => a + m.height, 0);
const n = modules.length;
let gap = GAP;                                                      // 默认 56
if (TOP + BOTTOM + sumH + gap * (n - 1) < minH)                      // < 3000 撑开
  gap = Math.floor((minH - (TOP + BOTTOM + sumH)) / (n - 1));
if (TOP + BOTTOM + sumH + gap * (n - 1) > maxH) gap = MIN_GAP;       // > 5000 先压到 24
const total = TOP + BOTTOM + sumH + gap * (n - 1);
if (total > maxH) throw new Error('长图超高 5000 px：' + total + '，请缩减模块内容');
