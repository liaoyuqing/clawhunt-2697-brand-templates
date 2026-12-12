// src/components.mjs（剪影：只有路径与圆，没有位图）
export function silhouette({ x, y, w, h }) {
  const cx = x + w / 2;
  return `<g data-role="guest-silhouette" data-photo="none">`
    + `<circle cx="${cx}" cy="${y + h * 0.42}" r="${w * 0.17}" fill="#E8DCC8" opacity="0.55"/>`
    + `<path d="M ${cx - w * 0.26} ${y + h * 0.86} Q ${cx - w * 0.26} ${y + h * 0.6} ${cx} ${y + h * 0.6}`
    + ` Q ${cx + w * 0.26} ${y + h * 0.6} ${cx + w * 0.26} ${y + h * 0.86}" fill="#E8DCC8" opacity="0.55"/></g>`;
}
