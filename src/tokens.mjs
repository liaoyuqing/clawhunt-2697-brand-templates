// tokens.mjs —— 设计令牌：颜色、字体、画幅与各画幅的排版刻度集中在此，改一处即可换肤。
export const BRAND = {
  name: '会员空间平台',
  primary: '#1F2A44',   // 主色 深海军蓝
  secondary: '#E8DCC8', // 辅色 暖砂
  accent: '#E4572E',    // 强调色 砖橙
  paper: '#F7F3EC',     // 浅底
  deep: '#141B2E',      // 深底
  ink: '#1F2A44',
};

// 可商用开源中文黑体：Noto Sans SC（SIL OFL 1.1），随仓库附带按用字裁剪的子集。
export const FONTS = {
  regular: 'assets/fonts/NotoSansSC-Regular.otf',
  medium: 'assets/fonts/NotoSansSC-Medium.otf',
  bold: 'assets/fonts/NotoSansSC-Bold.otf',
};

// 页码样式：两种画幅共用同一组锚点与字级，深浅底只换颜色，不改版式。
export const PAGE_NUMBER = { right: 72, bottom: 56, size: 40, spacing: 3, dark: '#E8DCC8', light: '#1F2A44', opacity: { dark: 0.7, light: 0.55 } };

export const FORMATS = {
  square: {
    id: 'square', label: '方图', w: 1080, h: 1080, margin: 72,
    type: { brand: 30, kicker: 30, title: 92, titleLh: 116, sub: 34, label: 26, title2: 62,
      title2Lh: 80, bullet: 38, bulletLh: 54, bulletNum: 30, value: 116, unit: 40, name: 30,
      note: 26, quoteMark: 148, quote: 50, quoteLh: 74, attr: 30, endBrand: 58, endLine: 38, endCta: 30 },
  },
  portrait: {
    id: 'portrait', label: '3:4 竖图', w: 1242, h: 1656, margin: 96,
    type: { brand: 34, kicker: 34, title: 104, titleLh: 132, sub: 38, label: 30, title2: 72,
      title2Lh: 92, bullet: 44, bulletLh: 62, bulletNum: 34, value: 140, unit: 46, name: 34,
      note: 30, quoteMark: 164, quote: 58, quoteLh: 86, attr: 34, endBrand: 68, endLine: 44, endCta: 34 },
  },
  long: { id: 'long', label: '长图', w: 1080, minH: 3000, maxH: 5000, margin: 72 },
  social: { id: 'social', label: '社群小图', w: 800, h: 800, margin: 64 },
};
