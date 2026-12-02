/* Bootcamp Design System 2.0 · blocks
 * 模块层：每个页面模块只有这一份实现。页面不手写 HTML，而是写一份规格交给 BC.page()。
 * 依赖：tokens.css、components.css、examples/shell.js（图标表与侧边栏）。
 *
 *   BC.page({ template: 'list', active: '模型训练', breadcrumb: ['模型', '模型训练'], title: '模型训练', ... })
 *
 * 规格里出现未知字段、未知状态、未知单元格类型时直接报错并显示在页面上，不会静默渲染出一个「差不多」的页面。
 */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (name, cls = '') => ic(name, cls);
  const LOGO = (typeof BC_BASE === 'string' ? BC_BASE : '../') + 'assets/logo-mark.png';
  const fail = msg => { throw new Error('[BC] ' + msg); };
  const only = (obj, allowed, where) => { for (const k of Object.keys(obj || {})) if (!allowed.includes(k)) fail(`${where} 不支持字段「${k}」。可用字段：${allowed.join('、')}`); };

  const need = (obj, keys, where) => { for (const k of keys) if (obj == null || obj[k] === undefined || obj[k] === null || obj[k] === '') fail(`${where} 缺少必填字段「${k}」`); };
  const oneOf = (v, list, what) => list.includes(v) ? v : fail(`${what}「${v}」不存在。可用：${list.filter(Boolean).join('、')}`);

  /* ---------- 任务状态机：状态决定徽标、进度条、可用操作 ---------- */
  const STATUS = {
    draft:   { label: '草稿',     badge: '',        progress: null,      actions: ['edit', 'submit', 'delete'] },
    queued:  { label: '排队中',   badge: '',        progress: '',        actions: ['detail', 'stop'] },
    running: { label: '进行中',   badge: 'running', progress: 'running', actions: ['detail', 'log', 'stop'] },
    success: { label: '已完成',   badge: 'success', progress: '',        actions: ['detail', 'log', 'copy', 'sync', 'download', 'delete'] },
    partial: { label: '部分失败', badge: 'warning', progress: '',        actions: ['detail', 'log', 'download', 'retry'] },
    failed:  { label: '异常',     badge: 'danger',  progress: 'danger',  actions: ['detail', 'log', 'edit', 'copy', 'delete'] },
    stopped: { label: '已终止',   badge: '',        progress: '',        actions: ['detail', 'log', 'copy', 'delete'] },
  };
  const ACTIONS = { edit: '编辑', submit: '提交', detail: '详情', log: '日志', copy: '复制', sync: '同步', download: '下载', retry: '重试', stop: '终止', delete: '删除' };
  const WHY = { edit: '只有草稿和异常任务可以编辑', stop: '只有排队中和进行中的任务可以终止', delete: '任务结束后才能删除', sync: '训练完成后才能同步', download: '任务完成后才能下载', submit: '只有草稿可以提交', retry: '只有部分失败的任务可以重试', copy: '任务结束后才能复制', log: '任务开始运行后才有日志', detail: '' };
  const status = key => STATUS[key] || fail(`未知状态「${key}」。可用状态：${Object.keys(STATUS).join('、')}`);

  /* ---------- 基础片段 ---------- */
  const badge = (key, label) => `<span class="bc-badge" data-status="${status(key).badge}">${esc(label || status(key).label)}</span>`;
  const progress = (key, pct) => status(key).progress === null ? '' :
    `<span class="bc-progress" data-status="${status(key).progress}"><span class="bc-progress__track"><span class="bc-progress__fill" style="width:${Math.max(0, Math.min(100, pct))}%"></span></span>${pct}%</span>`;
  const button = b => { only(b, ['label', 'kind', 'icon', 'size', 'disabled'], '按钮'); const kind = b.kind || 'secondary';
    if (!['primary', 'secondary', 'ghost', 'danger'].includes(kind)) fail(`按钮类型「${kind}」不存在`);
    return `<button class="bc-btn bc-btn--${kind}${b.size === 'lg' ? ' bc-btn--lg' : ''}"${b.disabled ? ' disabled' : ''}>${b.icon ? icon(b.icon) : ''}${esc(b.label)}</button>`; };
  const search = (placeholder, width = 280) => `<label class="bc-input bc-input--md" style="${width ? `width:${width}px` : 'flex:1'}">${icon('search')}<input placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></label>`;

  /* 行内标记：`等宽内容` 和证据编号 [1] */
  const rich = t => esc(t).replace(/`([^`]+)`/g, '<span class="bc-mono">$1</span>').replace(/\[(\d+)\]/g, '<span class="bc-cite">$1</span>').replace(/\n/g, '<br>');
  const TONES = ['', 'success', 'running', 'warning', 'danger'];
  const chip = c => { only(c, ['icon', 'type', 'name'], '上下文引用'); return `<span class="bc-context-chip">${icon(c.icon)}${esc(c.type)} <b>${esc(c.name)}</b></span>`; };

  /* ---------- 模块 ---------- */
  const B = {};
  B.pageHeader = o => { only(o, ['title', 'search', 'actions'], '页头');
    return `<header class="bc-page-header"><h1>${esc(o.title)}</h1><div class="bc-page-header__actions">${o.search ? search(o.search) : ''}${(o.actions || []).map(button).join('')}</div></header>`; };

  B.flowGuide = steps => `<section class="bc-steps">${steps.map((s, i) => `<div class="bc-step"><span class="bc-step__index">${String(i + 1).padStart(2, '0')}</span><div><div class="bc-step__title">${esc(s.title)}</div><div class="bc-step__desc">${esc(s.desc)}</div></div></div>`).join('')}</section>`;

  /* 数据表格。列类型决定单元格长相，同一列永远是同一种样式：
     title（名称 + 附属信息）、text、mono、status、progress、actions */
  const CELL = {
    title: (r, c) => `<div class="bc-cell-title"><b>${esc(r[c.key])}</b>${c.sub ? `<small>${esc(r[c.sub])}</small>` : ''}</div>`,
    text: (r, c) => esc(r[c.key]),
    mono: (r, c) => esc(r[c.key]),
    status: (r, c) => badge(r.status, r.statusLabel),
    /* 非任务对象的状态（授权、可用性）：值为 { tone, label }，tone 只能取徽标的五种 */
    badge: (r, c) => { const v = r[c.key] || {}; if (!TONES.includes(v.tone || '')) fail(`徽标色调「${v.tone}」不存在`); return `<span class="bc-badge" data-status="${v.tone || ''}">${esc(v.label)}</span>`; },
    /* 固定的行内操作（不随任务状态变化）：links 里的 danger: true 用于删除 */
    links: (r, c) => `<div class="bc-cell-actions">${(c.links || []).map(l => `<button class="bc-text-btn${l.danger ? ' bc-text-btn--danger' : ''}">${esc(l.label)}</button>`).join('')}${c.more ? `<button class="bc-icon-btn bc-icon-btn--sm" aria-label="更多操作">${icon('more')}</button>` : ''}</div>`,
    progress: (r, c) => progress(r.status, r[c.key]),
    /* 长文本：最多两行，其余省略。数据预览、样本内容用 */
    long: (r, c) => `<div class="bc-cell-long">${esc(r[c.key])}</div>`,
    tags: (r, c) => `<div class="bc-cell-tags">${(r[c.key] || []).map(t => `<span class="bc-tag bc-tag--outline">${esc(t)}</span>`).join('')}</div>`,
    /* 选择列：选择弹窗、批量操作用。列上写 radio: true 表示单选 */
    check: (r, c) => `<label class="${c.radio ? 'bc-radio' : 'bc-check'}"><input type="${c.radio ? 'radio' : 'checkbox'}"${r.checked ? ' checked' : ''} aria-label="选择 ${esc(r[c.key] ?? '')}"></label>`,
    switch: (r, c) => `<input type="checkbox" class="bc-switch"${r[c.key] ? ' checked' : ''} aria-label="${esc(c.title)}">`,
    actions: (r, c) => { const allowed = status(r.status).actions; const list = c.actions || []; const n = c.inline ?? 3; const inline = list.slice(0, n), rest = list.slice(n);   // inline：直接露出的操作数，其余收进「更多」
      const one = a => { if (!ACTIONS[a]) fail(`未知操作「${a}」`); const ok = allowed.includes(a);
        return `<button class="bc-text-btn${a === 'delete' ? ' bc-text-btn--danger' : ''}"${ok ? '' : ` disabled title="${esc(WHY[a].replace(/任务/g, c.subject || '任务'))}"`}>${ACTIONS[a]}</button>`; };
      return `<div class="bc-cell-actions">${inline.map(one).join('')}${rest.length ? `<button class="bc-icon-btn bc-icon-btn--sm" aria-label="更多操作">${icon('more')}</button>` : ''}</div>`; },
  };
  B.dataTable = o => { only(o, ['columns', 'rows', 'total', 'unit', 'pages', 'page', 'empty', 'footer', 'state', 'error', 'subject'], '表格'); for (const r of o.rows || []) only(r, ['status', 'statusLabel', 'selected', 'focus', 'checked', ...(o.columns || []).flatMap(c => [c.key, c.sub]).filter(Boolean)], '表格行'); need(o, ['columns', 'rows'], '表格'); if (o.state) oneOf(o.state, ['loading', 'error'], '表格状态');
    for (const c of o.columns) { only(c, ['key', 'title', 'type', 'width', 'sub', 'actions', 'inline', 'links', 'more', 'radio'], '表格列'); need(c, ['type'], '表格列'); if (c.type !== 'check' && !c.title) fail(`表格列缺少表头 title（类型 ${c.type}）。每一列都要有表头`); if (!CELL[c.type]) fail(`列类型「${c.type}」不存在。可用类型：${Object.keys(CELL).join('、')}`); }
    const cols = o.columns.map(c => `<col${c.width ? ` style="width:${c.width}px"` : ''}>`).join('');
    const head = o.columns.map(c => `<th>${esc(c.title)}</th>`).join('');
    const TD = { mono: 'bc-cell-mono', long: 'bc-cell-wrap' };
    const whole = inner => `<tr><td colspan="${o.columns.length}" class="bc-cell-state">${inner}</td></tr>`;
    /* 三种非正常状态：加载中（骨架）、加载失败（原因 + 重试）、没有数据（说明 + 下一步） */
    const body = o.state === 'loading' ? Array.from({ length: 6 }, (_, i) => `<tr>${o.columns.map((c, j) => `<td><span class="bc-skeleton" data-w="${(i + j) % 4}"></span></td>`).join('')}</tr>`).join('')
      : o.state === 'error' ? whole(`<div class="bc-empty__title">${esc(o.error?.title || '加载失败')}</div><div class="bc-empty__desc">${esc(o.error?.desc || '请检查网络后重试')}</div>${button({ label: '重试', icon: 'refresh' })}`)
      : o.rows.length ? o.rows.map(r => `<tr${r.selected ? ' aria-selected="true"' : ''}${r.focus ? ' data-agent-focus' : ''}>${o.columns.map(c => `<td${TD[c.type] ? ` class="${TD[c.type]}"` : ''}${['title', 'text', 'mono'].includes(c.type) && r[c.key] ? ` title="${esc(r[c.key])}"` : ''}>${CELL[c.type](r, o.subject ? { ...c, subject: o.subject } : c)}</td>`).join('')}</tr>`).join('')
      : whole(`<div class="bc-empty__icon">${icon(o.empty?.icon || 'rows')}</div><div class="bc-empty__title">${esc(o.empty?.title || '暂无数据')}</div><div class="bc-empty__desc">${esc(o.empty?.desc || '')}</div>${o.empty?.action ? button(o.empty.action) : ''}`);
    const quiet = o.state || !o.rows.length;   // 非正常状态下不显示页脚
    const pages = o.pages ? `<nav class="bc-pagination"><button class="bc-icon-btn bc-icon-btn--sm" ${(o.page || 1) === 1 ? 'disabled ' : ''}aria-label="上一页">${icon('chevron-left')}</button>${Array.from({ length: o.pages }, (_, i) => `<button class="bc-page"${i + 1 === (o.page || 1) ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('')}<button class="bc-icon-btn bc-icon-btn--sm" aria-label="下一页">${icon('chevron-right')}</button></nav>` : '';
    return `<div class="bc-table-wrap"><table class="bc-table"><colgroup>${cols}</colgroup><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
      ${o.footer === false || quiet ? '' : `<div class="bc-table-footer"><span>共 <span class="bc-mono">${o.total ?? o.rows.length}</span> ${esc(o.unit || '条')}</span>${pages}</div>`}</div>`; };

  /* 表单字段。类型：input、textarea、options、picker、grid、more */
  const FIELD = {
    input: f => `<div class="bc-input${f.error ? ' is-error' : ''}${f.suggest ? ' is-suggested' : ''}"${f.width ? ` style="width:${f.width}px"` : ''}><input value="${esc(f.value || '')}" placeholder="${esc(f.placeholder || '')}" aria-label="${esc(f.label)}">${f.suffix ? `<span class="bc-input__suffix">${esc(f.suffix)}</span>` : ''}</div>`,
    textarea: f => `<div class="bc-textarea${f.error ? ' is-error' : ''}"><textarea placeholder="${esc(f.placeholder || '')}" aria-label="${esc(f.label)}">${esc(f.value || '')}</textarea>${f.count ? `<span class="bc-textarea__count">${esc(f.count)}</span>` : ''}</div>`,
    options: f => `<div class="bc-option-group" role="radiogroup" aria-label="${esc(f.label)}">${f.items.map(i => `<button type="button" class="bc-option" role="radio" aria-checked="${i.checked ? 'true' : 'false'}"><span class="bc-option__text"><span class="bc-option__title">${esc(i.title)}</span><span class="bc-option__desc">${esc(i.desc)}</span></span><span class="bc-option__dot"></span></button>`).join('')}</div>`,
    picker: f => `<div>${button({ label: f.button, icon: 'plus' })}</div>`,
    select: f => `<label class="bc-input"${f.width ? ` style="width:${f.width}px"` : ''}><select aria-label="${esc(f.label)}"><option>${esc(f.value || f.placeholder || '请选择')}</option></select></label>`,
    /* 已选对象：选择弹窗确认后的样子。items 是引用标签，后面跟「重新选择」 */
    picked: f => `<div class="bc-picked">${f.items.map(chip).join('')}${button({ label: f.button || '重新选择', kind: 'ghost' })}</div>`,
    upload: f => upload(f),
    /* 代码 / JSON 输入：errorLine 指出出错的行，error 说明原因 */
    code: f => `<div class="bc-codefield${f.error ? ' is-error' : ''}"><pre class="bc-code">${String(f.value || '').split('\n').map((l, i) => `<div${i + 1 === f.errorLine ? ' class="is-error"' : ''}>${esc(l) || ' '}</div>`).join('')}</pre></div>`,
    checks: f => `<div class="bc-checks">${f.items.map(i => `<label class="bc-check"><input type="checkbox"${i.checked ? ' checked' : ''}>${esc(i.label)}</label>`).join('')}</div>`,
    toggle: f => `<div class="bc-setting-row"><div><div class="bc-setting-row__title">${esc(f.title || f.label)}</div><div class="bc-setting-row__desc">${esc(f.desc || '')}</div></div><input type="checkbox" class="bc-switch"${f.checked ? ' checked' : ''} aria-label="${esc(f.title || f.label)}"></div>`,
  };
  /* 上传：拖拽区 + 文件行。文件状态 done / uploading / failed */
  const upload = u => { const files = (u.files || []).map(f => { oneOf(f.state, ['done', 'uploading', 'failed'], '文件状态');
      const mid = f.state === 'uploading' ? progress('running', f.pct ?? 0) : f.state === 'failed' ? `<span class="bc-field__error">${esc(f.error || '上传失败')}</span>` : `<span class="bc-file-row__size">已上传</span>`;
      return `<div class="bc-file-row${f.state === 'failed' ? ' is-error' : ''}">${icon('file')}<span class="bc-file-row__name">${esc(f.name)}</span>${mid}<span class="bc-file-row__size">${esc(f.size || '')}</span><button class="bc-icon-btn bc-icon-btn--sm" aria-label="${f.state === 'failed' ? '重试上传 ' : '移除 '}${esc(f.name)}">${icon(f.state === 'failed' ? 'refresh' : 'x')}</button></div>`; }).join('');
    return `<div class="bc-upload"><div class="bc-dropzone">${icon('upload')}<div class="bc-dropzone__title">${esc(u.title || '把文件拖到这里，或点击选择')}</div><div class="bc-dropzone__hint">${esc(u.hint || '')}</div></div>${files ? `<div class="bc-upload__files">${files}</div>` : ''}</div>`; };
  const field = f => { only(f, ['type', 'label', 'required', 'code', 'value', 'placeholder', 'suffix', 'count', 'help', 'error', 'errorLine', 'suggest', 'width', 'items', 'button', 'fields', 'title', 'hint', 'files', 'desc', 'checked'], '字段'); need(f, ['type'], '字段');
    if (f.type === 'grid') return `<div style="display:grid;grid-template-columns:repeat(${f.fields.length},1fr);gap:var(--bc-space-16)">${f.fields.map(field).join('')}</div>`;
    if (f.type === 'more') return `<div>${button({ label: f.label, kind: 'ghost', icon: 'chevron-down' })}</div>`;
    if (f.type === 'toggle') return FIELD.toggle(f);
    if (!FIELD[f.type]) fail(`字段类型「${f.type}」不存在。可用类型：${Object.keys(FIELD).concat(['grid', 'more']).join('、')}`);
    return `<div class="bc-field"><label class="bc-field__label"${f.required ? ' data-required' : ''}>${esc(f.label)}${f.code ? `<span class="bc-field__code">${esc(f.code)}</span>` : ''}</label>${FIELD[f.type](f)}${f.suggest ? `<div class="bc-field__suggest"><img src="${LOGO}" alt=""><span>${esc(f.suggest)}</span><button type="button" class="bc-text-btn">接受</button><button type="button" class="bc-text-btn bc-text-btn--neutral">忽略</button></div>` : ''}${f.error ? `<div class="bc-field__error">${esc(f.error)}</div>` : f.help ? `<div class="bc-field__help">${esc(f.help)}</div>` : ''}</div>`; };
  B.formSection = (s, i, numbered = true) => { only(s, ['title', 'fields'], '表单分节'); need(s, ['title', 'fields'], '表单分节');
    return `<section style="display:flex;flex-direction:column;gap:var(--bc-space-24)"><div class="bc-section-header">${numbered ? `<span class="bc-step__index">${String(i + 1).padStart(2, '0')}</span>` : ''}${esc(s.title)}</div>${s.fields.map(field).join('')}</section>`; };
  B.footerBar = actions => `<div class="bc-footer-bar">${actions.map(a => button({ ...a, size: 'lg' })).join('')}</div>`;

  const banner = b => { if (!b) return ''; only(b, ['text', 'tone', 'action'], '横幅'); need(b, ['text'], '横幅'); oneOf(b.tone || '', TONES, '横幅色调');
    return `<div class="bc-banner">${dot(b.tone || '')}<span>${esc(b.text)}</span>${b.action ? `<button class="bc-text-btn">${esc(b.action)}</button>` : '<span></span>'}</div>`; };
  const tabs = list => { if (!list) return ''; return `<div class="bc-tabs" role="tablist">${list.map(t => `<button class="bc-tab" role="tab" aria-selected="${t.active ? 'true' : 'false'}">${esc(t.label)}${t.count !== undefined ? ` <span class="bc-mono">${esc(t.count)}</span>` : ''}</button>`).join('')}</div>`; };
  B.shell = (o, body, footer = '', extra = '', cls = '') => `<div class="bc-app${cls}">${renderSidebar(o.active, !!o.assistant)}<main class="bc-main"><div class="bc-topbar"><nav class="bc-breadcrumb">${o.breadcrumb.map((b, i, a) => i < a.length - 1 ? `<span>${esc(b)}</span>${icon('chevron-right')}` : `<span aria-current="page">${esc(b)}</span>`).join('')}</nav></div>${banner(o.banner)}${body}${footer}</main>${extra}</div>`;

  /* 内容块：抽屉正文等容器里按顺序排列 */
  const ALERT_ICON = { info: 'info', success: 'check', warning: 'info', danger: 'x' };
  const CONTENT = {
    search: b => `<div style="display:flex;gap:var(--bc-space-12)">${search(b.placeholder, null)}${b.action ? button(b.action) : ''}</div>`,
    table: b => B.dataTable(b.table),
    alert: b => { if (!ALERT_ICON[b.kind || 'info']) fail(`提示类型「${b.kind}」不存在`); return `<div class="bc-alert" data-type="${b.kind || 'info'}">${icon(ALERT_ICON[b.kind || 'info'])}<span>${esc(b.text)}</span></div>`; },
    desc: b => `<div class="bc-desc" style="--bc-desc-cols:${b.cols || 3}">${b.items.map(i => `<div class="bc-desc__item"><span class="bc-desc__label">${esc(i.label)}</span><span class="bc-desc__value">${esc(i.value)}</span></div>`).join('')}</div>`,
    log: b => `<div class="bc-log"><div class="bc-log__bar">${esc(b.title)}<span><button class="bc-icon-btn bc-icon-btn--sm" aria-label="复制">${icon('copy')}</button><button class="bc-icon-btn bc-icon-btn--sm" aria-label="下载">${icon('download')}</button></span></div><pre class="bc-log__body">${b.lines.map(l => { if (l.kind) oneOf(l.kind, ['error', 'warning', 'dim'], '日志行类型'); return `<span${l.kind ? ` class="is-${l.kind}"` : ''}>${esc(l.text ?? l)}</span>`; }).join('')}</pre></div>`,
  };
  const dot = tone => { if (!TONES.includes(tone || '')) fail(`色点状态「${tone}」不存在`); return `<span class="bc-dot" data-status="${tone || ''}"></span>`; };
  Object.assign(CONTENT, {
    /* 血缘条 / 编排：stages 是阶段数组，每个阶段是节点数组（并行的节点上下排） */
    lineage: b => `<div class="bc-lineage">${b.stages.map((st, i) => { const nodes = Array.isArray(st) ? st : st.nodes; const types = [...new Set(nodes.map(n => n.type))];
      const label = Array.isArray(st) ? (types.length === 1 ? types[0] : '下游使用') : st.label; const mixed = types.length > 1;
      return `${i ? `<div class="bc-lineage__arrow">${icon('chevron-right')}</div>` : ''}<div class="bc-lineage__stage"><span class="bc-lineage__label">${esc(label)}${nodes.length > 1 ? ` · ${nodes.length}` : ''}</span>${nodes.map(n => { only(n, ['type', 'name', 'meta', 'status', 'current'], '血缘节点');
        return `<button class="bc-node"${n.current ? ' aria-current="true"' : ''}><span class="bc-node__name">${n.status !== undefined ? dot(n.status) : ''}<span>${esc(n.name)}</span></span><span class="bc-node__meta">${esc([mixed ? n.type : '', n.meta].filter(Boolean).join(' · '))}</span></button>`; }).join('')}</div>`; }).join('')}</div>`,
    /* 漏斗：有先后顺序的阶段产出。rate 是 0–100 */
    funnel: b => `<div class="bc-funnel">${b.steps.map(st => `<div class="bc-funnel__step"><span class="bc-funnel__label">${esc(st.label)}</span><span class="bc-funnel__count">${esc(st.count)}</span><span class="bc-funnel__meta"><span>${esc(st.display)}</span><span>${esc(st.drop || '')}</span></span><span class="bc-funnel__bar"><span style="width:${Math.max(0, Math.min(100, st.rate))}%"></span></span></div>`).join('')}</div>`,
    stats: b => `<div class="bc-stats">${b.items.map(i => `<div class="bc-card bc-stat"><span class="bc-stat__label">${esc(i.label)}</span><span class="bc-stat__value">${esc(i.value)}</span>${i.note ? `<span class="bc-stat__delta"><small>${esc(i.note)}</small></span>` : ''}</div>`).join('')}</div>`,
    /* 分布下钻：value 是 0–100 的条形长度 */
    breakdown: b => `<div class="bc-breakdown">${b.rows.map(r => `<button class="bc-breakdown__row"${r.selected ? ' aria-selected="true"' : ''}><span>${esc(r.label)}</span><span class="bc-breakdown__bar"><span style="width:${Math.max(0, Math.min(100, r.value))}%"></span></span><span class="bc-breakdown__num">${esc(r.display)}</span><span class="bc-breakdown__num">${esc(r.count)}</span>${icon('chevron-right')}</button>`).join('')}</div>`,
    /* 结论卡：evidence 是支撑记录的引用 */
    findings: b => `<div class="bc-findings">${b.items.map(f => `<div class="bc-finding"><div class="bc-finding__head">${dot(f.tone)}${esc(f.title)}</div><div class="bc-finding__body">${rich(f.body)}</div><div class="bc-finding__evidence">依据${f.evidence.map(chip).join('')}</div></div>`).join('')}</div>`,
    /* 对照表：columns 是对照组名称；delta 形如 { dir: 'up' | 'down', text } */
    scorecard: b => `<div class="bc-table-wrap"><table class="bc-table bc-table--dense"><colgroup><col style="width:200px">${b.columns.map(() => '<col>').join('')}</colgroup><thead><tr><th>${esc(b.label || '项目')}</th>${b.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.groups.map(g => `<tr class="bc-table__group"><td colspan="${b.columns.length + 1}">${esc(g.title)}</td></tr>${g.rows.map(r => `<tr><td>${esc(r.label)}</td>${r.values.map(v => { const o = typeof v === 'object' ? v : { text: v }; if (o.delta && !['up', 'down'].includes(o.delta.dir)) fail('差值方向只有 up / down'); return `<td class="bc-cell-mono">${esc(o.text)}${o.delta ? `<span class="bc-delta">${icon(o.delta.dir === 'up' ? 'arrow-up' : 'arrow-down')}${esc(o.delta.text)}</span>` : ''}</td>`; }).join('')}</tr>`).join('')}`).join('')}</tbody></table></div>`,
    excerpt: b => `<div class="bc-excerpt"><span>${esc(b.text)}</span><span class="bc-excerpt__source">${esc(b.source)}</span></div>`,
    run: b => MSG.run(b),
    text: b => `<div class="bc-block__desc">${rich(b.text)}</div>`,
    links: b => `<div class="bc-linklist">${b.items.map(taskcard).join('')}</div>`,
  });
  const KIND = { think: '思考', tool: '工具调用', observe: '工具结果', answer: '回答', error: '报错' };
  const STATE_TONE = { done: 'success', running: 'running', failed: 'danger', pending: '' };
  Object.assign(CONTENT, {
    tabs: b => tabs(b.items),
    empty: b => `<div class="bc-empty"><div class="bc-empty__icon">${icon(b.icon || 'rows')}</div><div><div class="bc-empty__title">${esc(b.heading)}</div><div class="bc-empty__desc">${esc(b.text || '')}</div></div>${b.action ? button(b.action) : ''}</div>`,
    upload: b => upload(b),
    /* 一次性密钥：只在创建成功时出现一次 */
    secret: b => `<div class="bc-field"><div class="bc-secret"><span>${esc(b.value)}</span><button class="bc-icon-btn bc-icon-btn--sm" aria-label="复制密钥">${icon('copy')}</button></div>${b.note ? `<div class="bc-field__help">${esc(b.note)}</div>` : ''}</div>`,
    /* 综合得分：一个大数字 + 分项。评测报告用 */
    score: b => `<div class="bc-scoreboard"><div class="bc-score"><span class="bc-stat__label">${esc(b.label)}</span><span class="bc-score__value">${esc(b.value)}</span>${b.note ? `<span class="bc-block__desc">${esc(b.note)}</span>` : ''}</div><div class="bc-scoreboard__items">${(b.items || []).map(i => `<div class="bc-scoreboard__item"><span>${esc(i.label)}</span><span class="bc-breakdown__bar"><span style="width:${Math.max(0, Math.min(100, i.rate))}%"></span></span><span class="bc-mono">${esc(i.value)}</span></div>`).join('')}</div></div>`,
    /* 设置行：左边说明，右边一个控件（开关 / 按钮 / 只读值） */
    rows: b => `<div class="bc-setting-list">${b.items.map(r => { const c = r.control || {}; oneOf(c.type || 'text', ['switch', 'button', 'text'], '设置行控件');
      const ctl = c.type === 'switch' ? `<input type="checkbox" class="bc-switch"${c.checked ? ' checked' : ''} aria-label="${esc(r.title)}">` : c.type === 'button' ? button({ label: c.label, kind: c.kind }) : `<span class="bc-setting-row__value">${esc(c.value || '')}</span>`;
      return `<div class="bc-setting-row"><div><div class="bc-setting-row__title">${esc(r.title)}</div><div class="bc-setting-row__desc">${esc(r.desc || '')}</div></div>${ctl}</div>`; }).join('')}</div>`,
    /* 执行轨迹：Agent 一步步做了什么。kind：think / tool / observe / answer / error */
    trace: b => `<div class="bc-trace">${b.steps.map((st, i) => { if (!KIND[st.kind]) fail(`轨迹步骤类型「${st.kind}」不存在。可用：${Object.keys(KIND).join('、')}`); oneOf(st.state || 'done', Object.keys(STATE_TONE), '轨迹步骤状态');
      return `<button class="bc-trace__step"${st.selected ? ' aria-selected="true"' : ''}><span class="bc-trace__index">${i + 1}</span>${dot(STATE_TONE[st.state || 'done'])}<span class="bc-trace__kind">${KIND[st.kind]}</span><span class="bc-trace__title">${esc(st.title)}</span><span class="bc-trace__meta">${esc(st.meta || '')}</span></button>`; }).join('')}</div>`,
    /* 样本列表：每条样本是「字段名 + 内容」，只读，用填充不描边 */
    samples: b => `<div class="bc-samples">${b.items.map(x => `<div class="bc-sample"${x.selected ? ' aria-selected="true"' : ''}><div class="bc-sample__head"><span class="bc-mono">${esc(x.id)}</span>${(x.tags || []).map(t => `<span class="bc-tag bc-tag--outline">${esc(t)}</span>`).join('')}<span class="bc-sample__score">${esc(x.score || '')}</span></div><dl class="bc-sample__body">${x.fields.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`).join('')}</div>`,
    /* 折线图：最多三条线。values 等长，x 是横轴刻度 */
    chart: b => { need(b, ['series', 'x'], '折线图'); if (b.series.length > 3) fail('折线图最多三条线，再多就看不清了。拆成多张图，或改用对照表');
      const all = b.series.flatMap(x => x.values), lo = Math.min(...all), hi = Math.max(...all), raw = (hi - lo) / 4 || 1, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(x => x >= raw), min = b.min ?? Math.floor(lo / step) * step, max = b.max ?? Math.max(min + step * 4, Math.ceil(hi / step) * step);
      const W = 1400, H = 280, L = 56, R = 24, T = 12, Bm = 30, n = b.x.length, px = i => L + (W - L - R) * (n === 1 ? 0 : i / (n - 1)), py = v => T + (H - T - Bm) * (1 - (v - min) / (max - min));
      const fmt = v => String(+v.toFixed(step < 0.1 ? 3 : step < 1 ? 2 : step < 10 && step % 1 ? 1 : 0));
      const ticks = Math.round((max - min) / step), grid = Array.from({ length: ticks + 1 }, (_, i) => i).map(i => { const v = min + step * i, y = py(v); return `<line class="bc-chart__grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="bc-chart__tick" x="${L - 8}" y="${y + 4}" text-anchor="end">${fmt(v)}</text>`; }).join('');
      const every = Math.ceil(n / 8), xs = b.x.map((t, i) => i % every === 0 || i === n - 1 ? `<text class="bc-chart__tick" x="${px(i)}" y="${H - 6}" text-anchor="${i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle'}">${esc(t)}</text>` : '').join('');
      const lines = b.series.map((x, k) => `<polyline class="bc-chart__line" data-i="${k + 1}" points="${x.values.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ')}"/>`).join('');
      return `<div class="bc-card bc-chart"><div class="bc-chart__legend">${b.series.map((x, k) => `<span class="bc-chart__key" data-i="${k + 1}">${esc(x.name)}</span>`).join('')}<span class="bc-chart__unit">${esc(b.unit || '')}</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.label || b.series.map(x => x.name).join('、'))}">${grid}${xs}${lines}</svg></div>`; },
    /* 组合矩阵：行 × 列的对照（模型 × Harness）。每格一个主值 + 一个副值，best 标出推荐组合 */
    matrix: b => `<div class="bc-table-wrap"><table class="bc-table bc-table--dense bc-matrix"><thead><tr><th>${esc(b.corner)}</th>${b.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr><td>${esc(r.label)}</td>${r.cells.map(c => `<td class="bc-cell-mono"${c.best ? ' data-best' : ''}>${esc(c.value)}<small>${esc(c.sub || '')}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    /* 引导卡：首页的几步上手。state：done / current / 空。只有 current 那张用主按钮 */
    guide: b => `<div class="bc-guide-grid">${b.items.map((g, i) => { oneOf(g.state || '', ['', 'done', 'current'], '引导卡状态');
      return `<div class="bc-card bc-guide"><div class="bc-step" data-state="${g.state || ''}"><span class="bc-step__index">${g.state === 'done' ? icon('check') : String(i + 1).padStart(2, '0')}</span></div><div class="bc-guide__title">${esc(g.title)}</div><div class="bc-guide__desc">${esc(g.desc)}</div><div>${button({ label: g.action, kind: g.state === 'current' ? 'primary' : 'secondary' })}</div></div>`; }).join('')}</div>`,
    notices: b => `<div class="bc-card bc-notices">${b.items.map(n => `<div class="bc-notice"${n.unread ? ' data-unread' : ''}><span class="bc-notice__title">${esc(n.title)}</span><span class="bc-notice__time">${esc(n.time)}</span><span class="bc-notice__meta">${esc(n.meta || '')}</span></div>`).join('')}</div>`,
    /* 只读代码 / 差异。lines 里每行是字符串，或 ['add' | 'del', 文本] */
    code: b => `<div class="bc-log"><div class="bc-log__bar">${esc(b.file || '')}<span>${esc(b.stat || '')}</span></div><pre class="bc-code bc-code--embedded">${b.lines.map(l => { const [k, t] = Array.isArray(l) ? l : ['', l]; oneOf(k, ['', 'add', 'del'], '差异行类型'); return `<div${k ? ` class="is-${k}"` : ''}>${k === 'add' ? '+ ' : k === 'del' ? '- ' : '  '}${esc(t) || ' '}</div>`; }).join('')}</pre></div>`,
    form: b => `<div class="bc-block-form">${b.fields.map(field).join('')}</div>`,
  });
  /* 每种内容块支持的字段。带 ! 的必填。写了表里没有的字段会报错，不会被悄悄忽略 */
  const BLOCK = {
    search: ['placeholder!', 'action'],
    table: ['table!'],
    alert: ['text!', 'kind'],
    desc: ['items!', 'cols'],
    log: ['lines!', 'heading'],
    lineage: ['stages!'],
    funnel: ['steps!'],
    stats: ['items!'],
    breakdown: ['rows!'],
    findings: ['items!'],
    scorecard: ['columns!', 'groups!', 'label'],
    excerpt: ['text!', 'source!'],
    run: ['duration!', 'steps!', 'heading'],
    text: ['text!'],
    links: ['items!'],
    tabs: ['items!'],
    empty: ['heading!', 'text', 'icon', 'action'],
    upload: ['hint', 'files'],
    secret: ['value!', 'note'],
    score: ['label!', 'value!', 'note', 'items'],
    rows: ['items!'],
    trace: ['steps!'],
    samples: ['items!'],
    chart: ['series!', 'x!', 'unit', 'label', 'min', 'max'],
    matrix: ['corner!', 'columns!', 'rows!'],
    guide: ['items!'],
    notices: ['items!'],
    code: ['lines!', 'file', 'stat'],
    form: ['fields!'],
  };
  const schema = (b, table, where) => { const spec = table[b.type]; if (!spec) return; const keys = spec.map(k => k.replace('!', ''));
    only(b, ['type', 'title', 'desc', ...keys], `${where}「${b.type}」`); need(b, spec.filter(k => k.endsWith('!')).map(k => k.slice(0, -1)), `${where}「${b.type}」`); };
  const content = blocks => (blocks || []).map(b => { schema(b, BLOCK, '内容块'); const body = (CONTENT[b.type] || fail(`内容块类型「${b.type}」不存在。可用类型：${Object.keys(CONTENT).join('、')}`))(b);
    const heading = ['run', 'log'].includes(b.type) ? b.heading : b.title;   // 执行过程块和日志块自己有标题行，分节标题用 heading，避免同一个标题出现两次
    return heading ? `<section class="bc-block"><div class="bc-block__head"><span class="bc-block__title">${esc(heading)}</span>${b.desc ? `<span class="bc-block__desc">${esc(b.desc)}</span>` : ''}</div>${body}</section>` : body; }).join('');

  B.drawer = d => { only(d, ['title', 'badge', 'meta', 'width', 'blocks', 'footer'], '抽屉');
    return `<div class="bc-overlay"></div><aside class="bc-drawer"${d.width ? ` style="width:${d.width}px"` : ''}><header class="bc-drawer__header"><div><div style="display:flex;align-items:center;gap:var(--bc-space-10);font:var(--bc-text-heading-16)">${esc(d.title)}${d.badge ? `<span class="bc-badge" data-status="${d.badge.tone || ''}">${esc(d.badge.label)}</span>` : ''}</div>${d.meta ? `<div class="bc-mono" style="margin-top:var(--bc-space-8);font:var(--bc-text-mono-12);color:var(--bc-color-text-tertiary)">${esc(d.meta)}</div>` : ''}</div><button class="bc-icon-btn" aria-label="关闭">${icon('x')}</button></header>
      <div class="bc-drawer__body">${content(d.blocks)}</div>${d.footer ? `<div class="bc-footer-bar" style="justify-content:flex-end;padding:0 var(--bc-space-24)">${d.footer.map(a => button({ ...a, size: 'lg' })).join('')}</div>` : ''}</aside>`; };
  B.dialog = d => { only(d, ['title', 'body', 'confirm', 'cancel', 'danger'], '弹窗');
    return `<div class="bc-overlay"><div class="bc-dialog" role="dialog" aria-label="${esc(d.title)}"><div class="bc-dialog__header"><span>${esc(d.title)}</span><button class="bc-icon-btn bc-icon-btn--sm" aria-label="关闭">${icon('x')}</button></div><div class="bc-dialog__body">${rich(d.body)}</div><div class="bc-dialog__footer">${button({ label: d.cancel || '取消' })}${button({ label: d.confirm, kind: d.danger ? 'danger' : 'primary' })}</div></div></div>`; };

  /* 大型选择弹窗：搜索 + 表格 + 已选项。选模型、选数据集、选基础镜像都用它 */
  B.picker = d => { only(d, ['title', 'search', 'tabs', 'table', 'selected', 'confirm', 'cancel', 'hint'], '选择弹窗'); need(d, ['title', 'table', 'confirm'], '选择弹窗');
    return `<div class="bc-overlay"><div class="bc-dialog bc-dialog--lg" role="dialog" aria-label="${esc(d.title)}"><div class="bc-dialog__header"><span>${esc(d.title)}</span><button class="bc-icon-btn bc-icon-btn--sm" aria-label="关闭">${icon('x')}</button></div>
      <div class="bc-dialog__body bc-picker">${d.search ? `<div class="bc-picker__bar">${search(d.search, null)}</div>` : ''}${tabs(d.tabs)}${B.dataTable(d.table)}</div>
      <div class="bc-dialog__footer bc-picker__footer"><div class="bc-picker__selected">${d.selected?.length ? `已选 <span class="bc-mono">${d.selected.length}</span>${d.selected.map(chip).join('')}` : esc(d.hint || '还没有选择')}</div>${button({ label: d.cancel || '取消' })}${button({ label: d.confirm, kind: 'primary', disabled: !d.selected?.length })}</div></div></div>`; };
  const layers = s => (s.drawer ? B.drawer(s.drawer) : '') + (s.dialog ? B.dialog(s.dialog) : '') + (s.picker ? B.picker(s.picker) : '');

  /* ---------- 对话：消息、输入框（推理、IDE 助手、实验助手共用） ---------- */
  const WHO = `<div class="bc-msg__who"><img src="${LOGO}" alt="">实验助手</div>`;
  const MSG = {
    text: b => `<div>${rich(b.text)}</div>`,
    streaming: b => `<div class="bc-caret" style="color:var(--bc-color-text-secondary)">${esc(b.text)}</div>`,
    choices: b => `<div class="bc-choices">${b.items.map(i => `<button class="bc-choice" aria-pressed="${i.selected ? 'true' : 'false'}">${esc(i.label)}</button>`).join('')}</div>`,
    plan: b => `<div class="bc-plan"><div class="bc-plan__head">${esc(b.title)}${b.tag ? `<span class="bc-tag bc-tag--outline">${esc(b.tag)}</span>` : ''}${button({ label: '编辑方案', kind: 'ghost', icon: 'sliders' })}</div><div class="bc-plan__body"><dl class="bc-plan__rows">${b.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${rich(v)}</dd>`).join('')}</dl></div></div>`,
    run: b => `<div class="bc-run"><div class="bc-run__head">${icon('chevron-down')}${esc(b.title)}<span>${esc(b.duration)}</span></div><div class="bc-run__steps">${b.steps.map(s => { if (!['done', 'running', 'failed', 'pending'].includes(s.state)) fail(`执行步骤状态「${s.state}」不存在`); return `<div class="bc-run-step" data-state="${s.state}"><span class="bc-run-step__dot"></span><span class="bc-run-step__agent">${esc(s.agent)}</span><span>${esc(s.text)}</span><span class="bc-run-step__time">${esc(s.time)}</span></div>`; }).join('')}</div></div>`,
    approval: b => b.resolved
      ? `<div class="bc-approval" data-state="resolved"><div class="bc-approval__head">${icon('check')}${esc(b.title)}</div><div class="bc-approval__body">${esc(b.resolved)}</div></div>`
      : `<div class="bc-approval"><div class="bc-approval__head">${icon('info')}${esc(b.title)}</div><div class="bc-approval__body">${esc(b.desc)}<div class="bc-approval__facts">${b.facts.map(([k, v]) => `<div><small>${esc(k)}</small>${esc(v)}</div>`).join('')}</div></div><div class="bc-approval__foot">${button({ label: b.confirm || '确认', kind: 'primary' })}${button({ label: '修改方案' })}${button({ label: '暂不执行', kind: 'ghost' })}<span>执行、数据、权限、算力相关操作都需要你确认</span></div></div>`,
    sources: b => `<div class="bc-sources">${b.items.map(([s, d], i) => `<div class="bc-source"><span class="bc-cite">${i + 1}</span>${esc(s)}<span>${esc(d)}</span></div>`).join('')}</div>`,
    actions: b => `<div style="display:flex;gap:var(--bc-space-8)">${b.buttons.map(button).join('')}</div>`,
    memory: b => `<div class="bc-memory"><span>${esc(b.text)}</span><button class="bc-text-btn">记住</button><button class="bc-text-btn bc-text-btn--neutral">不用</button></div>`,
    diff: b => `<div class="bc-card"><div class="bc-log__bar">${esc(b.file)}<span>${esc(b.stat)}</span></div><div style="display:flex;gap:var(--bc-space-8);padding:var(--bc-space-10) var(--bc-space-12)">${button({ label: '应用修改' })}${button({ label: '查看差异', kind: 'ghost' })}</div></div>`,
    meta: b => `<div class="bc-bubble__meta">${esc(b.text)}</div>`,
    tools: b => `<div class="bc-msg__actions"><button class="bc-icon-btn bc-icon-btn--sm" aria-label="复制">${icon('copy')}</button><button class="bc-icon-btn bc-icon-btn--sm" aria-label="重新生成">${icon('refresh')}</button></div>`,
    badge: b => `<div><span class="bc-badge" data-status="running">${esc(b.label)}</span></div>`,
  };
  /* 每种消息块支持的字段 */
  const MSGBLOCK = {
    text: ['text!'],
    streaming: ['text!'],
    choices: ['items!'],
    plan: ['rows!', 'tag'],
    run: ['duration!', 'steps!'],
    approval: ['facts', 'confirm', 'resolved'],
    sources: ['items!'],
    actions: ['buttons!'],
    memory: ['text!'],
    diff: ['file!', 'stat!'],
    meta: ['text!'],
    tools: [],
    badge: ['label!'],
  };
  B.messages = (list, named = true) => list.map(m => { only(m, ['role', 'text', 'chips', 'blocks'], '消息');
    if (m.role === 'user') return `<div class="bc-msg bc-msg--user"><div class="bc-msg__body">${esc(m.text)}</div>${(m.chips || []).map(chip).join('')}</div>`;
    if (m.role !== 'assistant') fail(`消息角色「${m.role}」不存在，只有 user 和 assistant`);
    return `<div class="bc-msg">${named ? WHO : ''}${m.blocks.map(b => { schema(b, MSGBLOCK, '消息块'); return (MSG[b.type] || fail(`消息块类型「${b.type}」不存在。可用类型：${Object.keys(MSG).join('、')}`))(b); }).join('')}</div>`; }).join('');
  B.composer = c => { only(c, ['placeholder', 'chips', 'mode', 'hint', 'action', 'quote'], '输入框');
    const left = c.mode ? `<div class="bc-segmented">${c.mode.map((m, i) => `<button${i === 0 ? ' aria-pressed="true"' : ''}>${esc(m)}</button>`).join('')}</div>` : `<span>${esc(c.hint || 'Enter 发送')}</span>`;
    const send = c.action ? button(c.action) : `<button class="bc-btn bc-btn--secondary" aria-label="发送">${icon('arrow-up')}</button>`;
    const ctx = c.chips ? `<div class="bc-composer__context">${c.chips.map(chip).join('')}${c.quote ? button({ label: '引用', kind: 'ghost', icon: 'plus' }) : ''}</div>` : '';
    return `<div class="bc-composer">${ctx}<textarea placeholder="${esc(c.placeholder)}" aria-label="${esc(c.placeholder)}"></textarea><div class="bc-composer__bar">${left}${send}</div></div>`; };
  B.agentPanel = p => { only(p, ['viewing', 'messages', 'composer'], '助手面板'); if (!p.viewing?.length) fail('助手面板必须写明 viewing：它正在查看界面里的哪个页面、哪个对象');
    return `<aside class="bc-agent-panel"><div class="bc-pane__header"><span style="display:flex;align-items:center;gap:var(--bc-space-8);font:var(--bc-text-label-13);color:var(--bc-color-text-primary)"><img src="${LOGO}" alt="" style="width:18px;height:18px">实验助手</span><span style="display:flex;gap:var(--bc-space-2)"><button class="bc-icon-btn bc-icon-btn--sm" aria-label="在工作台打开">${icon('arrow-up')}</button><button class="bc-icon-btn bc-icon-btn--sm" aria-label="关闭">${icon('x')}</button></span></div><div class="bc-agent-panel__context">正在查看${p.viewing.map(chip).join('')}</div><div class="bc-agent__scroll"><div class="bc-agent__column">${B.messages(p.messages)}</div></div><div class="bc-agent__composer">${B.composer(p.composer)}</div></aside>`; };
  /* 助手入口：面板关闭时显示。和面板同属「助手」这一层 */
  B.launcher = (raised = false) => `<button class="bc-agent-launcher${raised ? ' bc-agent-launcher--raised' : ''}" aria-label="打开实验助手"><img src="${LOGO}" alt="">问助手</button>`;
  const taskcard = t => `<div class="bc-taskcard"><div><div class="bc-taskcard__title">${t.status ? badge(t.status, t.statusLabel) : ''}${esc(t.title)}</div><div class="bc-taskcard__meta">${esc(t.meta)}</div></div><button class="bc-text-btn">${esc(t.action || '查看')}</button></div>`;

  /* 极简 Python 着色：只分关键字、字符串与数字、注释三档 */
  const KEYWORDS = /\b(from|import|class|def|return|if|else|elif|for|while|in|not|and|or|None|True|False|with|as|try|except|raise|lambda|pass|self)\b/g;
  const highlight = line => { const parts = []; let rest = esc(line), m;
    const cm = rest.match(/(^|\s)#.*$/); let comment = ''; if (cm) { comment = `<span class="bc-tok-c">${rest.slice(cm.index)}</span>`; rest = rest.slice(0, cm.index); }
    rest = rest.replace(/(&quot;&quot;&quot;.*?&quot;&quot;&quot;|&quot;.*?&quot;|\b\d+(?:\.\d+)?\b)/g, s => `\u0001${parts.push(`<span class="bc-tok-s">${s}</span>`) - 1}\u0002`);
    rest = rest.replace(KEYWORDS, '<span class="bc-tok-k">$1</span>').replace(/\u0001(\d+)\u0002/g, (_, i) => parts[i]);
    return rest + comment; };

  /* ---------- 页面模板 ---------- */
  const T = {
    list: s => { only(s, ['template', 'active', 'assistant', 'launcher', 'breadcrumb', 'title', 'search', 'searchWidth', 'actions', 'guide', 'views', 'tabs', 'filters', 'banner', 'table', 'drawer', 'dialog', 'picker', 'panel'], '列表页'); need(s, ['active', 'breadcrumb', 'title', 'table'], '列表页');
      /* views：同一批数据的筛选视图（全部 / 进行中 / 已完成），用分段切换；tabs 留给同一对象的不同内容分区 */
      const views = s.views ? `<div class="bc-segmented" role="tablist">${s.views.map(v => `<button role="tab" aria-pressed="${v.active ? 'true' : 'false'}">${esc(v.label)}${v.count !== undefined ? ` <span class="bc-mono">${esc(v.count)}</span>` : ''}</button>`).join('')}</div>` : '';
      const filters = s.filters || views ? `<div class="bc-filters">${views}${(s.filters || []).map(f => `<label class="bc-input bc-input--md"><select aria-label="${esc(f.label)}"><option>${esc(f.label)}：${esc(f.value || '全部')}</option></select></label>`).join('')}</div>` : '';
      const body = `<div class="bc-page-body">${B.pageHeader({ title: s.title, search: s.search, actions: s.actions })}${s.guide ? B.flowGuide(s.guide) : ''}${tabs(s.tabs)}${filters}${B.dataTable(s.table)}</div>`;
      s = { ...s, assistant: s.assistant || s.launcher };   // 有助手入口的页面，侧边栏也要有实验助手
      if (s.panel) return B.shell({ ...s, assistant: true }, body, '', B.agentPanel(s.panel), ' bc-app--fixed bc-app--with-panel');
      return B.shell(s, body, '', layers(s) + (s.launcher ? B.launcher() : '')); },
    /* 详情页：页头 + 内容块，可带右侧就地面板。数据集版本、实验、评测报告等对象详情都用它 */
    detail: s => { only(s, ['template', 'active', 'assistant', 'breadcrumb', 'title', 'badge', 'status', 'statusLabel', 'progress', 'meta', 'actions', 'tabs', 'banner', 'blocks', 'aside', 'drawer', 'dialog', 'picker', 'launcher', 'panel'], '详情页'); if (s.badge && s.status) fail('详情页的 badge 和 status 只写一个：对象是任务就写 status（七个任务状态之一），不是任务就写 badge'); if (s.aside && s.panel) fail('详情页的右侧面板 aside 和助手面板 panel 不能同时出现'); s = { ...s, assistant: s.assistant || s.launcher || !!s.panel }; need(s, ['active', 'breadcrumb', 'title', 'blocks'], '详情页');
      const head = `<header class="bc-detail-header"><div class="bc-detail-header__row"><h1>${esc(s.title)}</h1>${s.status ? badge(s.status, s.statusLabel) + (s.progress !== undefined ? progress(s.status, s.progress) : '') : s.badge ? `<span class="bc-badge" data-status="${s.badge.tone || ''}">${esc(s.badge.label)}</span>` : ''}<div class="bc-page-header__actions">${(s.actions || []).map(button).join('')}</div></div>${s.meta ? `<div class="bc-detail-header__meta">${s.meta.map(m => typeof m === 'string' ? `<span>${esc(m)}</span>` : chip(m)).join('')}</div>` : ''}</header>`;
      const aside = s.aside ? `<aside class="bc-detail__aside"><div class="bc-detail__aside-title">${esc(s.aside.title)}<button class="bc-icon-btn bc-icon-btn--sm" aria-label="关闭">${icon('x')}</button></div>${content(s.aside.blocks)}</aside>` : '';
      return B.shell(s, `<div class="bc-detail${s.aside ? ' bc-detail--aside' : ''}"><div class="bc-detail__main">${head}${tabs(s.tabs)}${content(s.blocks)}</div>${aside}</div>`, '', layers(s) + (s.panel ? B.agentPanel(s.panel) : s.launcher ? B.launcher() : ''), ' bc-app--fixed' + (s.panel ? ' bc-app--with-panel' : '')); },
    ide: s => { only(s, ['template', 'title', 'saved', 'subtitle', 'actions', 'files', 'code', 'activeLine', 'status', 'assistant', 'banner', 'diff'], 'IDE'); need(s, ['title', 'actions', 'files', 'assistant'], 'IDE'); if (!s.code && !s.diff) fail('IDE 需要 code（正常编辑）或 diff（差异确认）其中之一');
      const DIFF = { add: '+ ', del: '- ', '': '  ' };
      const editor = s.diff ? `<pre class="bc-code">${s.diff.lines.map(l => { const [k, t] = Array.isArray(l) ? l : ['', l]; oneOf(k, ['', 'add', 'del'], '差异行类型'); return `<div${k ? ` class="is-${k}"` : ''}>${DIFF[k]}${highlight(t) || ' '}</div>`; }).join('')}</pre><div class="bc-diffbar"><span>${esc(s.diff.summary)}</span>${button({ label: '放弃修改', kind: 'ghost' })}${button({ label: '接受修改', kind: 'primary' })}</div>` : `<pre class="bc-code">${s.code.map((l, i) => `<div${i + 1 === s.activeLine ? ' class="is-active"' : ''}>${highlight(l) || ' '}</div>`).join('')}</pre>`;
      document.documentElement.dataset.theme = 'dark';
      return `<div class="bc-ide${s.banner ? ' bc-ide--banner' : ''}"><header class="bc-ide__top"><button class="bc-icon-btn" aria-label="返回">${icon('arrow-left')}</button><div class="bc-ide__title"><b>${esc(s.title)}${s.saved ? `<span class="bc-badge" data-status="success">${esc(s.saved)}</span>` : ''}</b><small>${esc(s.subtitle || '')}</small></div>${s.actions.map(button).join('')}</header>${banner(s.banner)}
        <div class="bc-ide__body"><section class="bc-pane"><div class="bc-pane__header">文件<button class="bc-icon-btn bc-icon-btn--sm" aria-label="上传代码包">${icon('upload')}</button></div><div class="bc-filetree">${s.files.map(f => `<div class="bc-file"${f.active ? ' aria-current="true"' : ''}>${icon('file')}<span class="bc-file__name">${esc(f.name)}</span>${f.tag ? `<span class="bc-tag bc-tag--outline">${esc(f.tag)}</span>` : ''}</div>`).join('')}</div></section>
        <section class="bc-pane"><div class="bc-editor-tabs">${s.files.map(f => `<div class="bc-editor-tab"${f.active ? ' aria-selected="true"' : ''}>${esc(f.name)}</div>`).join('')}</div>${editor}<div class="bc-statusbar">${(s.status || []).map(x => `<span>${esc(x)}</span>`).join('')}</div></section>
        <section class="bc-pane"><div class="bc-pane__header"><span style="display:flex;align-items:center;gap:var(--bc-space-8);font:var(--bc-text-label-13);color:var(--bc-color-text-primary)">${icon('sparkles')}代码助手</span><button class="bc-text-btn bc-text-btn--neutral">下载代码</button></div><div class="bc-chat">${B.messages(s.assistant.messages, false)}</div><div style="padding:var(--bc-space-12)">${B.composer(s.assistant.composer)}</div></section></div></div>`; },
    inference: s => { only(s, ['template', 'active', 'breadcrumb', 'title', 'modes', 'actions', 'hint', 'selected', 'models', 'composer', 'disclaimer'], '推理页');
      const col = m => `<section class="bc-card" style="flex:1;display:flex;flex-direction:column;min-width:0"><header style="display:flex;align-items:center;gap:var(--bc-space-8);padding:var(--bc-space-10) var(--bc-space-12);border-bottom:1px solid var(--bc-color-border-subtle)"><label class="bc-input bc-input--md" style="width:260px"><select aria-label="模型"><option>${esc(m.name)}</option></select></label><span style="flex:1"></span><button class="bc-icon-btn bc-icon-btn--sm" aria-label="生成参数">${icon('sliders')}</button><button class="bc-icon-btn bc-icon-btn--sm" aria-label="移除模型">${icon('trash')}</button></header><div class="bc-chat">${B.messages(m.messages, false)}</div></section>`;
      return B.shell(s, `<div class="bc-page-body" style="gap:var(--bc-space-16)"><header class="bc-page-header"><h1>${esc(s.title)}</h1><div class="bc-page-header__actions"><div class="bc-segmented">${s.modes.map(m => `<button${m.active ? ' aria-pressed="true"' : ''}>${esc(m.label)}</button>`).join('')}</div>${(s.actions || []).map(button).join('')}<button class="bc-icon-btn" aria-label="历史会话">${icon('clock')}</button></div></header>
        <div style="display:flex;align-items:center;justify-content:space-between;font:var(--bc-text-body-13);color:var(--bc-color-text-tertiary)"><span>${esc(s.hint)}</span><span style="display:flex;align-items:center;gap:var(--bc-space-12)">已选模型 <span class="bc-mono">${esc(s.selected)}</span>${button({ label: '添加模型', kind: 'ghost', icon: 'plus' })}</span></div>
        <div style="flex:1;display:flex;gap:var(--bc-space-16);min-height:0">${s.models.map(col).join('')}</div>${B.composer(s.composer)}<div style="text-align:center;font:var(--bc-text-caption-12);color:var(--bc-color-text-tertiary)">${esc(s.disclaimer || '')}</div></div>`); },
    agent: s => { only(s, ['template', 'threads', 'messages', 'composer', 'context'], '助手工作台');
      const DOT = { waiting: 'running', done: 'success', draft: '' };
      const threads = s.threads.map(t => { if (!(t.state in DOT)) fail(`会话状态「${t.state}」不存在，只有 waiting / done / draft`); return `<div class="bc-thread"${t.current ? ' aria-current="true"' : ''}><span class="bc-thread__title">${esc(t.title)}</span><span class="bc-thread__meta"><span class="bc-thread__dot" data-status="${DOT[t.state]}"></span>${esc(t.label)}</span></div>`; }).join('');
      const c = s.context || {}; only(c, ['pending', 'tasks', 'assets', 'memory'], '上下文栏');
      const sec = (title, n, inner) => `<div class="bc-pane__header bc-pane__header--plain">${title}${n ? `<span class="bc-mono">${n}</span>` : ''}</div><div class="bc-agent__group">${inner}</div>`;
      const ctx = (c.pending?.length ? sec('待你确认', c.pending.length, c.pending.map(taskcard).join('')) : '') + (c.tasks?.length ? sec('后台任务', c.tasks.length, c.tasks.map(taskcard).join('')) : '') + (c.assets?.length ? sec('引用的资产', 0, `<div class="bc-composer__context">${c.assets.map(chip).join('')}</div>`) : '') + (c.memory?.length ? sec('已记住的偏好', 0, c.memory.map(m => `<span class="bc-agent__note">${esc(m)}</span>`).join('')) : '');
      return `<div class="bc-app bc-app--fixed">${renderSidebar('实验助手')}<main class="bc-main"><div class="bc-topbar"><nav class="bc-breadcrumb"><span aria-current="page">实验助手</span></nav></div><div class="bc-agent"><aside class="bc-agent__threads"><div class="bc-pane__header bc-pane__header--plain">会话<button class="bc-icon-btn bc-icon-btn--sm" aria-label="新建会话">${icon('plus')}</button></div><div class="bc-agent__group bc-agent__group--tight">${threads}</div></aside>
        <section class="bc-agent__main"><div class="bc-agent__scroll"><div class="bc-agent__column">${B.messages(s.messages)}</div></div><div class="bc-agent__composer">${B.composer(s.composer)}</div></section><aside class="bc-agent__context">${ctx}</aside></div></main></div>`; },
    form: s => { only(s, ['template', 'active', 'assistant', 'breadcrumb', 'title', 'subtitle', 'steps', 'banner', 'sections', 'footer', 'dialog', 'picker', 'launcher'], '表单页'); s = { ...s, assistant: s.assistant || s.launcher }; need(s, ['active', 'breadcrumb', 'title', 'sections', 'footer'], '表单页');
      /* 分步表单：steps 里每步的 state 是 done / current / 空 */
      const wizard = s.steps ? `<div class="bc-steps bc-steps--wizard">${s.steps.map((x, i) => { oneOf(x.state || '', ['', 'done', 'current'], '步骤状态'); return `<div class="bc-step" data-state="${x.state || ''}"><span class="bc-step__index">${x.state === 'done' ? icon('check') : String(i + 1).padStart(2, '0')}</span><div><div class="bc-step__title">${esc(x.title)}</div><div class="bc-step__desc">${esc(x.desc || '')}</div></div></div>`; }).join('')}</div>` : '';
      const toc = `<aside style="width:180px;align-self:flex-start;display:flex;flex-direction:column;gap:var(--bc-space-12);padding-left:var(--bc-space-16);border-left:1px solid var(--bc-color-border-subtle);font:var(--bc-text-body-13);color:var(--bc-color-text-secondary)"><span style="font:var(--bc-text-label-12);color:var(--bc-color-text-placeholder)">本页内容</span>${s.sections.map((x, i) => `<span${i === 0 ? ' style="font:var(--bc-text-label-13);color:var(--bc-color-text-primary)"' : ''}>${esc(x.title)}</span>`).join('')}</aside>`;
      return B.shell(s, `<div class="bc-page-body" style="flex-direction:row;gap:var(--bc-space-64);padding-top:var(--bc-space-32)"><form style="width:720px;display:flex;flex-direction:column;gap:var(--bc-space-40)"><div><h1 style="margin:0 0 var(--bc-space-6);font:var(--bc-text-heading-24)">${esc(s.title)}</h1>${s.subtitle ? `<div style="color:var(--bc-color-text-secondary)">${esc(s.subtitle)}</div>` : ''}</div>${wizard}${s.sections.map((x, i) => B.formSection(x, i, !s.steps)).join('')}</form>${s.steps ? '' : toc}</div>`, B.footerBar(s.footer), layers(s) + (s.launcher ? B.launcher(true) : '')); },
    /* 首页：问候 + 内容块（引导卡、指标、最近任务、消息） */
    home: s => { only(s, ['template', 'active', 'assistant', 'launcher', 'greeting', 'desc', 'actions', 'banner', 'blocks'], '首页'); need(s, ['greeting', 'blocks'], '首页');
      return B.shell({ ...s, active: s.active || '首页', breadcrumb: ['首页'], assistant: s.assistant || s.launcher }, `<div class="bc-page-body"><header class="bc-hero"><div><h1>${esc(s.greeting)}</h1>${s.desc ? `<p>${esc(s.desc)}</p>` : ''}</div><div class="bc-page-header__actions">${(s.actions || []).map(button).join('')}</div></header>${content(s.blocks)}</div>`, '', s.launcher ? B.launcher() : ''); },
    /* 设置页：左侧二级导航 + 右侧分组。个人中心、API Keys、多轮对话与工具配置都用它 */
    settings: s => { only(s, ['template', 'active', 'assistant', 'breadcrumb', 'title', 'nav', 'sections', 'banner', 'dialog', 'launcher'], '设置页'); s = { ...s, assistant: s.assistant || s.launcher }; need(s, ['active', 'breadcrumb', 'title', 'sections'], '设置页');
      const nav = s.nav ? `<nav class="bc-subnav">${s.nav.map(n => `<a href="#"${n.active ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`).join('')}</nav>` : '';
      const secs = s.sections.map(x => { only(x, ['title', 'desc', 'actions', 'blocks'], '设置分组'); need(x, ['title', 'blocks'], '设置分组');
        return `<section class="bc-setting-section"><div class="bc-setting-section__head"><div><h2>${esc(x.title)}</h2>${x.desc ? `<p>${esc(x.desc)}</p>` : ''}</div>${(x.actions || []).map(button).join('')}</div>${content(x.blocks)}</section>`; }).join('');
      return B.shell(s, `<div class="bc-settings">${nav}<div class="bc-settings__main"><h1>${esc(s.title)}</h1>${secs}</div></div>`, '', layers(s) + (s.launcher ? B.launcher() : '')); },
    /* 整页结果：404、无权限、会话失效、提交成功。不写 active 时不带侧边栏（未登录的场景） */
    result: s => { only(s, ['template', 'active', 'breadcrumb', 'code', 'title', 'desc', 'actions'], '结果页'); need(s, ['title', 'desc'], '结果页');
      const inner = `<div class="bc-result">${s.code ? `<div class="bc-result__code">${esc(s.code)}</div>` : ''}<div class="bc-result__title">${esc(s.title)}</div><div class="bc-result__desc">${esc(s.desc)}</div><div class="bc-result__actions">${(s.actions || []).map(button).join('')}</div></div>`;
      return s.active ? B.shell({ ...s, breadcrumb: s.breadcrumb || [s.active] }, inner) : `<div class="bc-result-page"><img src="${LOGO.replace('logo-mark', 'logo-full')}" alt="Sage Bootcamp">${inner}</div>`; },
  };

  function page(spec) {
    const mount = () => { try {
        if (!spec || typeof spec !== 'object') fail('BC.page() 需要一份规格对象，现在是空的');
        if (!T[spec.template]) fail(`页面模板「${spec.template}」不存在。可用模板：${Object.keys(T).join('、')}`);
        const layered = spec.drawer || spec.dialog || spec.picker;
        const primaries = layered ? 0 : [...(spec.actions || []), ...(spec.footer || [])].filter(a => a.kind === 'primary').length;
        if (primaries > 1) fail(`这一页声明了 ${primaries} 个主按钮，每屏只能有一个`);
        document.body.classList.add('bc'); document.body.innerHTML = T[spec.template](spec);
      } catch (e) { document.body.innerHTML = `<div class="bc-result" data-bc-error><div class="bc-result__title">页面规格有误</div><div class="bc-result__desc">${esc(e.message)}</div></div>`; console.error(e); } };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
  }

  window.BC = { page, blocks: B, templates: Object.keys(T), contentTypes: Object.keys(CONTENT), fieldTypes: Object.keys(FIELD), cellTypes: Object.keys(CELL), STATUS, ACTIONS, badge, progress, button };
})();
