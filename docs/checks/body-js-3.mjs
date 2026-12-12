// src/components.mjs（三套样式同构：只换填充/文字/描边，几何一致）
export const BADGE_STYLES = {
  public: { label: '公开', fill: '#E8DCC8', text: '#1F2A44', stroke: 'none' },
  member: { label: '会员专享', fill: '#1F2A44', text: '#E8DCC8', stroke: '#E8DCC8' },
  closed: { label: '闭门会', fill: 'none', text: '#E4572E', stroke: '#E4572E' },
};
