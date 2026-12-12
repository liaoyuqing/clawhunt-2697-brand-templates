// src/components.mjs（页码：两种画幅共用）
export function pageNumber({ w, h, index, total, dark }) {
  const x = w - PAGE_NUMBER.right, y = h - PAGE_NUMBER.bottom;
  const fill = dark ? PAGE_NUMBER.dark : PAGE_NUMBER.light;
  const op = dark ? PAGE_NUMBER.opacity.dark : PAGE_NUMBER.opacity.light;
  const n = String(index).padStart(2, '0'), t = String(total).padStart(2, '0');
  return `<g data-role="page-number-block" data-anchor-x="${x}" data-anchor-y="${y}">`
    + `<rect x="${x - 64}" y="${y - 44}" width="64" height="2" fill="${fill}" opacity="${op}"/>`
    + `<text data-role="page-number" x="${x}" y="${y}" font-size="${PAGE_NUMBER.size}"`
    + ` letter-spacing="${PAGE_NUMBER.spacing}" fill="${fill}" text-anchor="end">${n} / ${t}</text></g>`;
}
