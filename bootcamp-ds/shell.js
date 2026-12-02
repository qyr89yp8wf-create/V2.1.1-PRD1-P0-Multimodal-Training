// 外壳：图标表、侧边栏、自查探针。和 tokens.css / components.css / blocks.js 放在同一个目录里。
// 生产代码里请换成各自框架的图标组件与导航组件。
const BC_BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');   // 设计系统所在目录，logo 等资源从这里取
const ICONS = {
  plus: '<path d="M5 12h14M12 5v14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>', 'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', 'arrow-left': '<path d="m12 19-7-7 7-7M19 12H5"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7M12 19V5"/>', 'arrow-down': '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  'flask': '<path d="M10 2v7.5L4.7 18.6A2 2 0 0 0 6.4 21.6h11.2a2 2 0 0 0 1.7-3L14 9.5V2M8.5 2h7M7 16h10"/>', 'git': '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M6 8.5v7M8.5 6H12a3.5 3.5 0 0 1 3.5 3.5M8.5 18H12a3.5 3.5 0 0 0 3.5-3.5"/>', copy: '<rect width="13" height="13" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>', info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4M12 8h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/>',
  play: '<path d="M6 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L7.5 3.64A1 1 0 0 0 6 4.5Z"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  'panel-left': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>', file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  'trend-down': '<path d="M22 17l-8.5-8.5-5 5L2 7M16 17h6v-6"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM3.3 7l8.7 5 8.7-5M12 22V12"/>',
  braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83ZM22 17.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3"/>', rows: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M21 9H3M21 15H3"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', server: '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01"/>',
  plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>', key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  book: '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
};
const ic = (name, extra = '') => `<svg class="bc-icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

const NAV = [
  ['item', '首页', 'home'], ['group', '数据'], ['item', '我的数据集', 'database'],
  ['group', '任务环境'], ['item', '我的任务环境', 'box'], ['item', '函数管理', 'braces'],
  ['group', '模型'], ['item', '选型评估', 'grid'], ['item', '模型训练', 'cpu'], ['item', '我的模型', 'layers'], ['item', '模型评测', 'chart'],
  ['group', '推理'], ['item', '批量推理', 'rows'], ['item', '在线推理', 'message'],
  ['group', '镜像'], ['item', '我的镜像库', 'server'],
  ['group', '系统配置'], ['item', '接入模型管理', 'plug'], ['item', 'API Keys 管理', 'key'],
];

function renderSidebar(active, assistant = false) {
  // 二期新增入口：实验助手、实验。assistant 为 true 或当前页就是这两个入口时显示
  const phase2 = assistant || ['实验助手', '实验', '运行服务'].includes(active);
  const at = NAV.findIndex(n => n[1] === '镜像');   // 「交付」分组放在「推理」之后
  const items = phase2 ? [NAV[0], ['item', '实验助手', 'sparkles'], ['item', '实验', 'flask'], ...NAV.slice(1, at), ['group', '交付'], ['item', '运行服务', 'play'], ...NAV.slice(at)] : NAV;
  const nav = items.map(([t, label, icon]) => t === 'group'
    ? `<div class="bc-nav-group">${label}</div>`
    : `<a class="bc-nav-item" href="${({'我的模型':'models.html','模型训练':'training.html','我的数据集':'index.html'})[label]||'#'}"${label === active ? ' aria-current="page"' : ''}>${ic(icon)}<span>${label}</span></a>`).join('');
  return `<aside class="bc-sidebar">
    <div class="bc-sidebar__brand"><img src="${BC_BASE}assets/logo-full.png" alt="Sage Bootcamp"><button type="button" class="prd-nav-toggle" aria-label="收起导航" aria-expanded="true">${ic('panel-left')}</button></div>
    <nav class="bc-sidebar__nav">${nav}</nav>
    <a class="bc-nav-item" href="#">${ic('book')}<span>帮助文档</span></a>
    <div style="height:1px;background:var(--bc-color-border-default)"></div>
    <div class="bc-nav-item" style="height:40px"><span class="bc-avatar" tabindex="0" aria-label="账户">Z</span><span style="flex:1;font:var(--bc-text-label-13);color:var(--bc-color-text-primary)">Zhexian</span><button type="button" data-message-trigger aria-label="消息中心">${ic('bell')}</button></div>
  </aside>`;
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-sidebar-active]').forEach(el => { el.outerHTML = renderSidebar(el.dataset.sidebarActive); });
  document.querySelectorAll('i[data-ic]').forEach(el => { el.outerHTML = ic(el.dataset.ic, el.className); });
});

function setupPrototypeSidebar(){
  const sidebar=document.querySelector('.bc-sidebar'), toggle=sidebar?.querySelector('.prd-nav-toggle');
  if(toggle){
    sidebar.querySelectorAll('a.bc-nav-item').forEach(a=>{a.title=a.textContent.trim();a.setAttribute('aria-label',a.title);});
    const render=collapsed=>{
      sidebar.closest('.bc-app').dataset.sidebar=collapsed?'collapsed':'expanded';
      toggle.setAttribute('aria-expanded',String(!collapsed));
      toggle.title=collapsed?'展开导航':'收起导航'; toggle.setAttribute('aria-label',toggle.title);
    };
    render(sessionStorage.getItem('prd1-nav-collapsed')==='1');
    toggle.onclick=()=>{const collapsed=toggle.getAttribute('aria-expanded')==='true';sessionStorage.setItem('prd1-nav-collapsed',collapsed?'1':'0');render(collapsed);};
  }
}

if (location.hash === '#bc-probe') document.documentElement.setAttribute('data-bc-static', '');
// 自查探针：check.py 用 #bc-probe 打开页面时，标记「声明了宽度却渲染成 0」和「内容被裁掉」的元素
// 先等页面用到的每一种字体、每一个字都加载完（中文字体按字分片懒加载，不等就会一次有一次没有）
const bcFontsReady = () => { const t = document.body.innerText || 'a'; return Promise.all(['400 14px Geist', '500 14px Geist', '600 14px Geist', '400 13px "Geist Mono"', '500 13px "Geist Mono"', '400 14px "Noto Sans SC"', '500 14px "Noto Sans SC"', '700 14px "Noto Sans SC"'].map(f => document.fonts.load(f, t).catch(() => 0))).then(() => document.fonts.ready); };
if (location.hash === '#bc-probe') window.addEventListener('load', () => bcFontsReady().then(() => {
  document.querySelectorAll('[style*="width"]').forEach(el => { const w = parseFloat((el.style.width || '').replace('%', '')); if (w > 0 && el.offsetWidth === 0) el.setAttribute('data-bc-collapsed', ''); });
  document.querySelectorAll('.bc-btn, .bc-badge, .bc-page-header h1, .bc-detail-header h1, th').forEach(el => { if (el.scrollWidth > el.clientWidth + 1) el.setAttribute('data-bc-clipped', ''); });
  // 被省略号截掉的文字：允许，但要让人知道截掉了什么（两行内容几乎一样时就分不清了）
  document.querySelectorAll('.bc-table td, .bc-table td *, .bc-node__name span, .bc-trace__title, .bc-file-row__name').forEach(el => { if (el.children.length === 0 && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).textOverflow === 'ellipsis') el.setAttribute('data-bc-truncated', (el.textContent || '').trim().slice(0, 40)); });
  document.querySelectorAll('.bc-table td').forEach(td => { if (!td.children.length && td.scrollWidth > td.clientWidth + 1) td.setAttribute('data-bc-truncated', (td.textContent || '').trim().slice(0, 40)); });
  // 内容比截图高：页面本身，或固定布局里的滚动区
  { const over = [document.documentElement.scrollHeight - innerHeight, ...[...document.querySelectorAll('.bc-detail__main, .bc-detail__aside, .bc-agent__scroll, .bc-settings__main, .bc-drawer__body')].map(el => el.scrollHeight - el.clientHeight)].filter(n => n > 8);
    if (over.length && !document.querySelector('.bc-overlay')) document.documentElement.setAttribute('data-bc-overflow', innerHeight + Math.max(...over)); }
  // 条状元素（横幅、顶栏、状态栏、操作栏、页签）不该被拉成一大块
  document.querySelectorAll('.bc-banner, .bc-topbar, .bc-statusbar, .bc-footer-bar, .bc-diffbar, .bc-tabs, .bc-ide__top').forEach(el => { if (el.offsetHeight > 96) el.setAttribute('data-bc-stretched', el.offsetHeight); });
  document.querySelectorAll('.bc-table td').forEach(td => { const inner = td.firstElementChild; if (inner && inner.scrollWidth > td.clientWidth - 30) td.setAttribute('data-bc-clipped', ''); });
  // —— 参数快照：把浏览器算出来的位置、尺寸、颜色、字体、圆角、投影记下来，check.py 逐项对比 ——
  const rgb = c => { const m = (c || '').match(/[\d.]+/g) || [0, 0, 0, 0]; return { r: +m[0], g: +m[1], b: +m[2], a: m.length > 3 ? +m[3] : 1 }; };
  const lum = c => [c.r, c.g, c.b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.a > 0.5) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('').slice(0, 18);
  const off = el => el.closest('[disabled], [aria-disabled="true"], .is-disabled, [aria-hidden="true"]');
  const snap = [], seen = {};
  document.querySelectorAll('[class*="bc-"]').forEach(el => {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cls = [...el.classList].find(k => k.startsWith('bc-')), t = ownText(el), s = getComputedStyle(el);
    // 元素的名字：自己的文字 → 里面的文字 → 最近一个有文字的祖先。这样中间插入一项时，别的元素不会跟着改名
    const near = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const x = (p.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 18); if (x) return x; } return ''; };
    const name = t || near(el);
    const id = cls + (t ? '「' + t + '」' : name ? '@' + name : ''); seen[id] = (seen[id] || 0) + 1;
    const o = { k: id + (seen[id] > 1 ? ' #' + seen[id] : ''), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), 文字色: s.color, 背景: s.backgroundColor, 字体: s.fontWeight + ' ' + s.fontSize + '/' + s.lineHeight, 圆角: s.borderTopLeftRadius, 投影: s.boxShadow, 边框: parseFloat(s.borderTopWidth) ? s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor : 'none' };
    if (t && !off(el) && +s.opacity === 1 && !el.classList.contains('bc-result__code')) { const f = lum(rgb(s.color)), b = lum(bgOf(el)); o.cr = Math.round((Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05) * 100) / 100; }
    snap.push(o);
  });
  const holder = document.createElement('script'); holder.type = 'application/json'; holder.id = 'bc-snapshot'; holder.textContent = JSON.stringify(snap); document.body.appendChild(holder);
  // 同一列的数据：取每格第一段可用文字，算出来的颜色 / 字重 / 字号必须一致（状态标签按状态上色，不参与）
  document.querySelectorAll('.bc-table').forEach(tb => { const cols = {};
    tb.querySelectorAll('tbody tr').forEach(tr => { if (tr.querySelector('td[colspan]')) return; [...tr.children].forEach((td, i) => {
      const el = [td, ...td.querySelectorAll('*')].find(e => ownText(e) && !off(e) && !e.classList.contains('bc-delta') && !e.classList.contains('bc-badge')); if (!el) return;
      const s = getComputedStyle(el); (cols[i] = cols[i] || new Set()).add(s.color + ' ' + s.fontWeight + ' ' + s.fontSize); }); });
    const bad = Object.keys(cols).filter(i => cols[i].size > 1).map(i => (+i + 1) + '：' + [...cols[i]].join(' ≠ ')); if (bad.length) tb.setAttribute('data-bc-col-mismatch', bad.join('；')); });
  // 浮在界面之上的层必须有投影（层级靠投影表达）
  document.querySelectorAll('.bc-agent-panel, .bc-agent-launcher, .bc-drawer, .bc-dialog, .bc-popover, .bc-menu, .bc-toast').forEach(el => { if (getComputedStyle(el).boxShadow === 'none') el.setAttribute('data-bc-flat', ''); });
  // 字体是否真的用上了：量字宽。指定字体和兜底字体一样宽，说明没加载上
  const wide = ff => { const e = document.createElement('span'); e.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:500 40px ' + ff; e.textContent = 'Sage Bootcamp 0123 模型训练'; document.body.appendChild(e); const w = e.offsetWidth; e.remove(); return w; };
  const fontsOk = ['Geist', '"Geist Mono"', '"Noto Sans SC"'].every(f => wide(f + ', serif') !== wide('serif'));
  document.documentElement.setAttribute('data-bc-fonts', fontsOk ? 'ok' : 'missing');
  document.documentElement.setAttribute('data-bc-probed', '');
}));
