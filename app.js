'use strict';

/* ============================================================
 * 基础知识库 Demo · 原生 JS 实现
 * 数据、路由、视图、组件与交互
 * ============================================================ */

/* ---------------- 工具 ---------------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const icon = (name, size = 16) => `<svg class="ico" style="width:${size}px;height:${size}px" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const nowStr = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
const debounce = (fn, wait = 250) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
};
const clampPct = (val, min, max) => Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));

function emptyState(title = '暂无数据', desc = '', actionHtml = '') {
  return `<div class="empty">
    <svg class="empty-ico" viewBox="0 0 80 62" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 22h44a6 6 0 016 6v22a6 6 0 01-6 6H18a6 6 0 01-6-6V28a6 6 0 016-6z" opacity=".55"/>
      <path d="M26 22V15a8 8 0 0116 0v7M22 34h22M22 44h14" opacity=".8"/>
      <path d="M54 40l6 6-6 6" opacity=".5"/>
    </svg>
    <div class="empty-title">${esc(title)}</div>
    ${desc ? `<div class="empty-hint">${esc(desc)}</div>` : ''}
    ${actionHtml}
  </div>`;
}

/* ---------------- 种子数据 ---------------- */
const KB_ID = '62c261a0-f4e7-493f-9a91-17c6ac9e9e0b';

const SEED_KB = {
  id: KB_ID,
  name: 'test-星辰跨境对客知识库',
  desc: 'test-星辰跨境对客知识库',
  fileCount: 6,
  updatedAt: '2025-07-20 22:37:55'
};

const SEED_FILES = [
  { id: 'f06', name: '06_政策与流程指南知识库.pdf', ext: 'pdf', size: '1.02MB', status: 'done', kbStatus: 'done', category: '默认类目', source: '本地导入', uploadAt: '2025-07-20 22:32:39', kbAt: '2025-08-02 10:51:22', tags: [], inKb: true },
  { id: 'f05', name: '05_常见问题解答知识库.pdf', ext: 'pdf', size: '1.47MB', status: 'done', kbStatus: 'done', category: '默认类目', source: '本地导入', uploadAt: '2025-07-20 22:32:39', kbAt: '2025-08-02 10:51:22', tags: [], inKb: true },
  { id: 'f04', name: '04_售后与维修服务知识库.pdf', ext: 'pdf', size: '1.54MB', status: 'done', kbStatus: 'done', category: '默认类目', source: '本地导入', uploadAt: '2025-07-20 22:32:39', kbAt: '2025-08-02 10:51:22', tags: [], inKb: true },
  { id: 'f03', name: '03_物流与配送服务知识库.pdf', ext: 'pdf', size: '1.26MB', status: 'done', kbStatus: 'parsing', category: '默认类目', source: '本地导入', uploadAt: '2025-07-20 22:32:39', kbAt: '2025-08-02 10:51:41', tags: [], inKb: true },
  { id: 'f02', name: '02_订单与支付服务知识库.pdf', ext: 'pdf', size: '1.05MB', status: 'done', kbStatus: 'done', category: '默认类目', source: '本地导入', uploadAt: '2025-07-20 22:32:39', kbAt: '2025-08-02 10:51:41', tags: [], inKb: true },
  { id: 'f01', name: '01_产品咨询与介绍知识库.pdf', ext: 'pdf', size: '682.73KB', status: 'done', kbStatus: 'parsing', category: '默认类目', source: '本地导入', uploadAt: '2025-07-20 22:32:39', kbAt: '2025-08-02 10:51:41', tags: [], inKb: true }
];

const CHUNK_TEXTS = [
  '常见问题解答知识库使用说明：本知识库为星辰跨境客服人员提供高频问题的快速解答模板，帮助客服快速响应客户常见咨询，提高服务效率和客户满意度。目录索引：产品相关问题、订单问题、支付问题、物流问题、售后问题。',
  '库存查询方式：网站实时显示商品页面库存状态；客服查询可提供精确到小时的库存数据；App 推送可关注商品到货提醒。库存状态说明：现货充足（库存≥50台，当天发货）、库存偏低（库存10–50台，建议尽快下单当天发货，库存先到先得，可能影响批量采购数量，价格可能有小幅波动）、即将缺货、暂时缺货。',
  '补货时间预估：当前无库存，接受预订。预计到货时间3–7天，可享受预订优惠价。到货后优先发货。iPhone系列1–2周，MacBook系列2–3周，华为手机1周内，小米产品3–5天，配件类2–7天。',
  '库存预留建议：热门商品建议立即下单；加入购物车可预留2小时；开启到货通知，及时了解补货动态，VIP客户享有优先购买权。',
  '订单状态查询：我的订单现在什么状态？什么时候能到？您可以登录官网「我的订单」或App随时掌握订单动态。关注物流，按提示查看实时配送进度。待付款：订单已创建，等待您完成支付；已支付：待发货；已发货：配送中；已完成：确认收货；已取消：交易关闭。',
  '待付款状态：修改方式：订单页面直接编辑。可修改内容：地址、联系人、电话全部可改时间；限下单后2小时内免费；免费改；待发货状态：修改方式：联系客服人工处理；修改内容：仅限地址和联系方式，时间限制：发货前2小时需要费用；可能产生运费差价；已发货状态：修改内容：仅限联系电话；费用：可能产生额外费用。',
  '退款政策：支持7天无理由退货（不影响二次销售）；15天质量问题换货；1年质保免费维修。退款到账时间：原路退回1–7个工作日；银行卡3–5个工作日；PayPal 3–7个工作日。',
  '发出的货物能否改地址？未发货：可在订单详情自助修改（限2小时内）；已发货：联系客服协调物流公司改派，可能产生额外费用，无法保证成功。',
  '物流时效：国内配送：顺丰快递24–48小时，京东物流24–72小时，普通快递3–5天；国际配送：DHL Express 3–5天，FedEx 3–7天，UPS 5–10天。清关时间：1–3天，节假日可能延长。',
  '物流跟踪：系统实时更新物流轨迹；超时预警：超过48小时未更新自动提醒；异常处理：客服24小时内跟进；签收提醒：派送前短信通知；延迟赔付：超时配送可申请运费补偿。',
  '支付方式：支付宝、微信支付、银联、信用卡、PayPal、电汇。支持100+币种，支持企业转账，支持分期付款（部分商品）。支付安全：256位SSL加密，PCI DSS认证，3D验证，不存储卡片信息。',
  '支付失败处理：检查卡片信息是否正确（卡号、有效期、CVV）；确认卡内余额充足；联系发卡行确认支付权限；更换支付方式重试；联系在线客服。退款将在1–7个工作日内原路退回，具体到账时间以银行处理为准。',
  '产品咨询：A10+支持双卡双待？支持，兼容A2DP、HFP、HSP，支持系统iOS 10+、Android 5.0+、华为鸿蒙。充电：Type-C接口，5V/2A，充满约2小时，续航约8小时。兼容性：请选择对应型号的保护壳，接口对应USB-C。',
  '产品规格：12GB+256GB版本适合中度使用：电话、短信、微信软件数量20–30个，常用App 15–20个，照片存储约5000张，视频录制约2小时。存储选择建议：轻度使用者128GB，中度使用者256GB，重度使用者512GB。',
  '售后维修：保修期内非人为损坏免费维修；人为损坏提供成本价维修；维修周期7–15个工作日；支持寄修与到店维修；维修后享有90天保修。',
  '退换货流程：提交申请→审核（1个工作日）→寄回商品→质检（2–3个工作日）→退款或换货。注意事项：保持商品及包装完好；保留购买凭证；定制类商品不支持无理由退货。',
  '发票说明：支持开具电子普通发票与增值税专用发票；下单时填写抬头与税号；电子发票在发货后48小时内发送至预留邮箱；发票金额以实付金额为准。',
  '会员权益：注册会员享积分兑换；VIP会员享专属客服与优先发货；企业客户支持月结与专属折扣；会员生日月享双倍积分。'
];

function buildChunks(fileId) {
  const file = state.files.find((f) => f.id === fileId);
  const base = file ? file.name.replace(/\.[^.]+$/, '') : '知识库文档';
  return Array.from({ length: 36 }, (_, i) => ({
    id: `${fileId}-c${String(i).padStart(2, '0')}`,
    fileId,
    title: `切片${String(i).padStart(2, '0')}`,
    content: CHUNK_TEXTS[i % CHUNK_TEXTS.length],
    enabled: true,
    fileBase: base
  }));
}

/* ---------------- 应用状态 ---------------- */
const state = {
  route: { name: 'list' },
  kb: { ...SEED_KB },
  files: SEED_FILES.map((f) => ({ ...f, tags: [...f.tags] })),
  categories: ['默认类目'],
  noticeDismissed: false,
  kbQuery: '',
  wizard: null,
  detailFilter: { keyword: '', status: '', page: 1, pageSize: 10 },
  detailBatch: false,
  detailSelected: new Set(),
  dataView: {
    tab: 'unstructured',
    category: '默认类目',
    keyword: '',
    source: '',
    page: 1,
    pageSize: 10,
    batch: false,
    selected: new Set()
  },
  chunkQuery: { fileId: null, keyword: '', page: 1 },
  chunksByFile: {},
  modalStack: [],
  _routeKey: ''
};

const importState = { step: 1, type: 'text', source: 'local', files: [], link: '', context: 'detail' };
let hitTimer = null;
let chunkSearchTimer = null;

/* ---------------- Toast ---------------- */
function toast(msg, type = 'success') {
  const root = $('#toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const iconName = type === 'success' ? 'check-circle' : type === 'error' ? 'warning' : 'info';
  el.innerHTML = `${icon(iconName, 16)}<span>${esc(msg)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .25s, transform .25s';
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    setTimeout(() => el.remove(), 260);
  }, 2300);
}

/* ---------------- 数据辅助 ---------------- */
const kbFiles = () => state.files.filter((f) => f.inKb);
const findFile = (id) => state.files.find((f) => f.id === id);
/* 文件在数据中心的解析状态（status）与在知识库中的索引构建状态（kbStatus）相互独立 */
const kbStatusOf = (f) => f.kbStatus || 'done';
const statusText = (s) => (s === 'done' ? '导入完成' : s === 'parsing' ? '解析中' : '导入失败');
const statusHTML = (s) => s === 'parsing'
  ? `<span class="status parsing"><span class="spinner"></span>${statusText(s)}</span>`
  : `<span class="status ${s === 'failed' ? 'failed' : ''}"><span class="status-dot"></span>${statusText(s)}</span>`;

function syncKbMeta(touch = true) {
  if (!state.kb) return;
  state.kb.fileCount = state.files.filter((f) => f.inKb).length;
  if (touch) state.kb.updatedAt = nowStr();
}

function getChunks(fileId) {
  if (!state.chunksByFile[fileId]) state.chunksByFile[fileId] = buildChunks(fileId);
  return state.chunksByFile[fileId];
}

/* ---------------- 路由 ---------------- */
function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(queryPart || ''));
  if (parts[0] === 'data') return { name: 'data' };
  if (parts[0] === 'knowledge') {
    if (parts[1] === 'create') return { name: 'wizard' };
    if (parts[2] === 'chunks') return { name: 'chunks', fileId: query.file || null };
    if (parts.length >= 2) return { name: 'detail', kbId: parts[1] };
    return { name: 'list' };
  }
  return { name: 'list' };
}

function navigate(hash) {
  if (location.hash === hash) {
    renderRoute(false);
  } else {
    location.hash = hash;
  }
}

function rerender(keepScroll = true) {
  const app = $('#app');
  const top = app.scrollTop;
  renderRoute(false);
  if (keepScroll) app.scrollTop = top;
}

/* ---------------- 侧边栏 / 提示条 ---------------- */
function renderSidebar() {
  const active = state.route.name === 'data' ? 'data' : 'knowledge';
  const group = (label, items) => `<div class="side-group">
    <div class="side-group-label">${label}</div>
    ${items.map((it) => it.href
      ? `<a class="side-item ${active === it.id ? 'active' : ''}" href="${it.href}">${icon(it.icon)}<span>${it.label}</span></a>`
      : `<button class="side-item" type="button" data-action="soon" data-msg="演示版仅实现「知识库」与「应用数据」模块">${icon(it.icon)}<span>${it.label}</span></button>`
    ).join('')}
  </div>`;

  $('#sidebar').innerHTML = `
    ${group('应用', [
      { id: 'plaza', icon: 'grid', label: '应用广场' },
      { id: 'apps', icon: 'apps', label: '应用管理' },
      { id: 'ui', icon: 'ui', label: 'UI设计器' }
    ])}
    ${group('MCP', [{ id: 'mcp', icon: 'mcp', label: 'MCP管理' }])}
    ${group('组件', [
      { id: 'comp-plaza', icon: 'cube', label: '组件广场' },
      { id: 'comp-manage', icon: 'components', label: '组件管理' }
    ])}
    ${group('数据', [
      { id: 'knowledge', icon: 'book', label: '知识库', href: '#/knowledge' },
      { id: 'data', icon: 'data', label: '应用数据', href: '#/data' },
      { id: 'eval', icon: 'chart', label: '应用评测' },
      { id: 'observe', icon: 'clock', label: '应用观测' }
    ])}
    <div class="sidebar-bottom">
      <button class="side-item" type="button" data-action="soon" data-msg="演示版暂未开放系统管理">${icon('user')}<span>系统管理</span></button>
      <button class="side-item" type="button" data-action="soon" data-msg="演示版暂未开放 API-Key">${icon('key')}<span>API-Key</span></button>
      <div class="dd">
        <button class="space-switch" type="button" data-action="toggle-dd">
          <span>默认业务空间</span>
          <span style="display:flex;gap:6px;align-items:center">${icon('chevron-up', 13)}${icon('folder', 14)}</span>
        </button>
        <div class="dd-menu" style="left:10px;right:10px;top:auto;bottom:calc(100% + 2px)">
          <button class="dd-item selected" type="button">默认业务空间</button>
          <button class="dd-item" type="button" data-action="soon" data-msg="演示版暂未开放创建业务空间">创建业务空间</button>
        </div>
      </div>
    </div>`;
}

function renderNotice() {
  const root = $('#notice-root');
  if (state.route.name !== 'wizard' || state.noticeDismissed) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = `<div class="notice-bar">
    ${icon('info', 15)}
    <span>温馨提示：免费额度用完后将自动转为按量付费，请及时充值以保障服务持续。
      <a href="javascript:void(0)" data-action="soon" data-msg="更多信息请前往产品文档" style="text-decoration:underline">更多信息</a>
    </span>
    <button class="notice-close" type="button" data-action="notice-close" aria-label="关闭提示">${icon('close', 15)}</button>
  </div>`;
}

/* ---------------- 页面路由渲染 ---------------- */
function renderRoute(scrollTop = true) {
  state.route = parseRoute();
  if (state.route.name === 'wizard' && !state.wizard) state.wizard = newWizard();
  if (state.route.name === 'detail' && !state.kb) {
    toast('知识库不存在或已删除', 'error');
    location.hash = '#/knowledge';
    return;
  }
  if (state.route.name === 'detail') {
    state.route.kbId = state.kb.id;
  }
  if (state.route.name === 'chunks') {
    const valid = state.route.fileId && findFile(state.route.fileId);
    if (!valid) state.route.fileId = (kbFiles()[0] || {}).id || null;
    state.chunkQuery.fileId = state.route.fileId;
  }

  renderSidebar();
  renderNotice();

  const app = $('#app');
  const route = state.route;
  if (route.name === 'list') app.innerHTML = kbListView();
  else if (route.name === 'wizard') app.innerHTML = wizardView();
  else if (route.name === 'detail') app.innerHTML = detailView();
  else if (route.name === 'chunks') app.innerHTML = chunksView();
  else app.innerHTML = dataView();

  const key = `${route.name}:${route.fileId || ''}`;
  if (scrollTop || key !== state._routeKey) app.scrollTop = 0;
  state._routeKey = key;
  afterRender(route);
}

function afterRender(route) {
  if (route.name === 'wizard') syncWizardSelectAll();
  if (route.name === 'detail') syncDetailSelectAll();
  if (route.name === 'data') syncDataSelectAll();
  $$('.range[data-input="wz-range"]').forEach((r) => {
    const min = Number(r.min), max = Number(r.max), val = Number(r.value);
    r.style.setProperty('--fill', clampPct(val, min, max) + '%');
  });
}

/* ---------------- 知识库列表 ---------------- */
function kbListView() {
  return `
    <div class="page-head">
      <div class="page-title">知识库管理</div>
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <div class="input-search" style="width:220px">
          ${icon('search', 15)}
          <input class="input" id="kb-search" data-input="kb-search" placeholder="搜索知识库名称" value="${esc(state.kbQuery)}" autocomplete="off">
        </div>
        <button class="btn btn-primary" type="button" data-action="kb-create">${icon('plus', 15)}创建知识库</button>
      </div>
    </div>
    <div id="kb-list-area" class="kb-list">${kbRowsHTML()}</div>`;
}

function kbRowsHTML() {
  const kb = state.kb;
  if (!kb || !kb.name.toLowerCase().includes(state.kbQuery.trim().toLowerCase())) {
    return `<div style="padding-top:40px">${emptyState(
      state.kbQuery ? '未找到相关知识库' : '暂无知识库',
      state.kbQuery ? '尝试修改关键词后重新搜索' : '创建知识库后，即可上传文档并构建知识索引',
      state.kbQuery ? '' : `<button class="btn btn-primary btn-sm" type="button" data-action="kb-create" style="margin-top:6px">${icon('plus', 13)}创建知识库</button>`
    )}</div>`;
  }
  return `<div class="kb-row">
    <div class="kb-icon">${icon('book', 18)}</div>
    <div style="flex:1;min-width:0">
      <div style="display:flex;align-items:center;gap:6px">
        <button class="kb-name" type="button" data-action="kb-view">${esc(kb.name)}</button>
        <span class="tip" data-tip="知识库名称与简介，可在编辑中修改">${icon('help', 13)}</span>
      </div>
      <div style="font-size:12px;color:var(--faint);margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(kb.desc)}</div>
    </div>
    <div class="kb-meta">
      <div class="label">知识数</div>
      <div class="value">${kb.fileCount}</div>
    </div>
    <div class="kb-meta wide">
      <div class="label">更新时间</div>
      <div class="value">${esc(kb.updatedAt)}</div>
    </div>
    <div class="kb-actions">
      <button class="action-link" type="button" data-action="kb-view">查看</button>
      <button class="action-link" type="button" data-action="kb-hit">命中测试</button>
      <button class="action-link" type="button" data-action="kb-edit">编辑</button>
      <button class="action-link" type="button" data-action="kb-delete">删除</button>
    </div>
  </div>`;
}

function updateKbRows() {
  const area = $('#kb-list-area');
  if (area) area.innerHTML = kbRowsHTML();
}

/* ---------------- 全局事件 ---------------- */
function closeAllDd(except) {
  $$('.dd.open').forEach((dd) => { if (dd !== except) dd.classList.remove('open'); });
}

function toggleDd(el) {
  const dd = el.closest('.dd');
  if (!dd) return;
  const willOpen = !dd.classList.contains('open');
  closeAllDd(dd);
  dd.classList.toggle('open', willOpen);
}

document.addEventListener('click', (e) => {
  const ddTrigger = e.target.closest('[data-action="toggle-dd"]');
  if (ddTrigger) {
    e.preventDefault();
    toggleDd(ddTrigger);
    return;
  }
  if (!e.target.closest('.dd')) closeAllDd();
  if (e.target.closest('.switch') || e.target.closest('input,textarea,select')) return;

  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.closest('.dd')) closeAllDd();
  handleAction(el.dataset.action, el, e);
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const change = t.dataset.change;
  if (!change) return;
  handleChange(change, t, e);
});

document.addEventListener('input', (e) => {
  const t = e.target;
  const input = t.dataset.input;
  if (!input) return;
  handleInput(input, t, e);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.modalStack.length) {
    closeTopModal();
  }
  if (e.key === 'Enter') {
    const search = e.target.closest('[data-enter]');
    if (search) {
      e.preventDefault();
      const actionEl = document.querySelector(`[data-action="${search.dataset.enter}"]`);
      if (actionEl) actionEl.click();
    }
  }
});

window.addEventListener('hashchange', () => renderRoute(true));

/* ---------------- 动作分发 ---------------- */
function handleAction(action, el) {
  const id = el.dataset.id;
  switch (action) {
    /* 通用 */
    case 'soon':
      toast(el.dataset.msg || '演示版暂未开放该功能', 'info');
      break;
    case 'notice-close':
      state.noticeDismissed = true;
      renderNotice();
      break;
    case 'close-modal':
      closeTopModal();
      break;
    case 'confirm-ok':
      confirmOk(el);
      break;

    /* 知识库列表 */
    case 'kb-create':
      state.wizard = newWizard();
      state.noticeDismissed = false;
      navigate('#/knowledge/create');
      break;
    case 'kb-view':
      if (state.kb) navigate(`#/knowledge/${state.kb.id}`);
      break;
    case 'kb-hit':
      openModal('hitTest', {});
      break;
    case 'kb-edit':
      openModal('editKb', {});
      break;
    case 'kb-delete':
      openConfirm({
        title: '删除知识库',
        desc: '删除后，知识库中的所有文件索引将被清除且不可恢复。确认删除该知识库吗？',
        okText: '删除',
        danger: true,
        onConfirm: () => {
          state.files.forEach((f) => { f.inKb = false; });
          state.kb = null;
          state.detailBatch = false;
          state.detailSelected.clear();
          closeTopModal();
          navigate('#/knowledge');
          toast('知识库已删除');
        }
      });
      break;

    /* 向导 */
    case 'wz-next': wizardNext(); break;
    case 'wz-prev': wizardPrev(); break;
    case 'wz-cancel': cancelWizard(); break;
    case 'wz-create-empty': createEmptyKb(); break;
    case 'wz-finish': finishWizard(); break;
    case 'wz-datatype': setWizardValue('dataType', el.dataset.value); break;
    case 'wz-mode': setWizardValue('configMode', el.dataset.value); break;
    case 'wz-split': setWizardValue('splitMode', el.dataset.value); break;
    case 'set-embedding': setEmbedding(el.dataset.value); break;
    case 'wz-unselect': unselectWizardFile(id); break;
    case 'wz-step': {
      const target = Number(el.dataset.step);
      if (target < state.wizard.step) { state.wizard.step = target; rerender(false); }
      break;
    }

    /* 知识库详情 */
    case 'detail-import': openImportModal('detail'); break;
    case 'detail-meta-open': openModal('meta', { fileId: null }); break;
    case 'detail-meta': openModal('meta', { fileId: id }); break;
    case 'detail-tag': openModal('tags', { fileId: id }); break;
    case 'detail-view-chunks':
      state.modalStack = [];
      renderModal();
      state.chunkQuery = { fileId: id, keyword: '', page: 1 };
      navigate(`#/knowledge/${(state.kb || {}).id}/chunks?file=${id}`);
      break;
    case 'detail-search': applyDetailSearch(); break;
    case 'detail-batch': toggleDetailBatch(); break;
    case 'detail-batch-exit': toggleDetailBatch(false); break;
    case 'detail-batch-delete': batchDeleteDetail(); break;
    case 'detail-delete': deleteFileConfirm(id); break;
    case 'detail-page': setDetailPage(Number(el.dataset.page)); break;

    /* 切片 */
    case 'chunks-back': navigate(`#/knowledge/${(state.kb || {}).id}`); break;
    case 'chunk-open': openModal('chunk', { chunkId: id }); break;
    case 'chunk-download': downloadChunk(id); break;
    case 'chunk-page': setChunkPage(Number(el.dataset.page)); break;
    case 'chunk-edit': setChunkEditing(true); break;
    case 'chunk-cancel': setChunkEditing(false); break;
    case 'chunk-save': saveChunkEdit(); break;

    /* 应用数据 */
    case 'data-tab': setDataTab(el.dataset.value); break;
    case 'data-cat': setDataCategory(el.dataset.value); break;
    case 'data-cat-add': openModal('categoryAdd', {}); break;
    case 'data-cat-manage': openModal('categoryManage', {}); break;
    case 'data-search': applyDataSearch(); break;
    case 'data-refresh': refreshData(el); break;
    case 'data-parse-settings': openModal('parseSettings', {}); break;
    case 'data-batch': toggleDataBatch(); break;
    case 'data-batch-exit': toggleDataBatch(false); break;
    case 'data-batch-delete': batchDeleteData(); break;
    case 'data-import': openImportModal('data'); break;
    case 'data-detail': openModal('fileDetail', { fileId: id }); break;
    case 'data-tag': openModal('tags', { fileId: id }); break;
    case 'data-delete': deleteFileConfirm(id); break;
    case 'data-page': setDataPage(Number(el.dataset.page)); break;

    /* 弹窗内部 */
    case 'editkb-save': saveKbEdit(); break;
    case 'tags-add': addTag(); break;
    case 'tags-remove': removeTag(Number(el.dataset.index)); break;
    case 'tags-save': saveTags(); break;
    case 'hit-run': runHitTest(); break;
    case 'import-type': setImportType(el.dataset.value); break;
    case 'import-source': setImportSource(el.dataset.value); break;
    case 'import-prev': importPrev(); break;
    case 'import-next': importNext(); break;
    case 'import-example': importExample(); break;
    case 'import-pick': $('#import-file-input')?.click(); break;
    case 'import-finish': finishImport(); break;
    case 'import-preview': openModal('preview', { name: el.dataset.name || '文档' }); break;
    case 'import-remove': removeImportFile(el.dataset.id); break;
    case 'parse-save': saveParseSettings(); break;
    case 'cat-add-save': saveNewCategory(); break;
    case 'cat-del': deleteCategory(el.dataset.value); break;
    default:
      break;
  }
}

/* ============================================================
 * 创建知识库向导
 * ============================================================ */
const EMBEDDING_OPTIONS = [
  { value: 'v2', label: '通用向量 v2', desc: 'text-embedding-v2，通用向量模型，支持中英双语及多语种，向量结果默认归一化处理' },
  { value: 'v4', label: '通用向量 v4（新版）', desc: 'text-embedding-v4，通用向量模型，支持中英双语及多语种，向量结果默认归一化处理' },
  { value: 'v3', label: '通用向量 v3', desc: 'text-embedding-v3，通用向量模型，支持中英双语及多语种，向量结果默认归一化处理' }
];
const embedLabel = (v) => (EMBEDDING_OPTIONS.find((e) => e.value === v) || EMBEDDING_OPTIONS[1]).label;

function newWizard() {
  return {
    step: 1,
    name: '',
    desc: '',
    dataType: 'unstructured',
    configMode: 'recommended',
    rewrite: true,
    embedding: 'v4',
    rank: '智能排序',
    threshold: 0.2,
    vectorStore: 'builtin',
    tab: 'file',
    category: '默认类目',
    selectedFileIds: [],
    splitMode: 'smart',
    maxLen: 600,
    overlap: 100,
    switches: { metadata: false, excelHeader: false, richReply: false }
  };
}

function stepsHTML(current) {
  const labels = ['知识库信息', '选择数据', '数据处理'];
  return `<div class="steps">${labels.map((label, i) => {
    const n = i + 1;
    const cls = n < current ? 'done' : n === current ? 'active' : '';
    const circle = n < current ? icon('check', 14) : n;
    const clickable = n < current;
    return `<div class="step ${cls}" ${clickable ? `data-action="wz-step" data-step="${n}" style="cursor:pointer"` : ''}>
        <div class="step-circle">${circle}</div>
        <div class="step-label">${label}</div>
      </div>${i < labels.length - 1 ? '<div class="step-line"></div>' : ''}`;
  }).join('')}</div>`;
}

function wizardView() {
  return `<div class="wizard-page">
    <div class="wizard-main">
      <div class="breadcrumb" style="padding-top:6px">
        <a href="#/knowledge">知识库</a><span class="sep">/</span><span>创建知识库</span>
      </div>
      ${stepsHTML(state.wizard.step)}
      <div id="wizard-content">${wizardContentHTML()}</div>
    </div>
    ${wizardFooterHTML()}
  </div>`;
}

function wizardContentHTML() {
  const w = state.wizard;
  if (w.step === 1) return wizardStep1HTML();
  if (w.step === 2) return wizardStep2HTML();
  return wizardStep3HTML();
}

function optionCard({ value, selected, iconName, iconColor, title, desc }) {
  return `<button type="button" class="option-card ${selected ? 'selected' : ''}" data-action="wz-datatype" data-value="${value}">
    <div class="option-card-head">
      <span class="option-icon" style="color:${iconColor}">${icon(iconName, 18)}</span>
      <span class="option-title">${title}</span>
      <span class="radio-dot"></span>
    </div>
    <p class="option-desc">${desc}</p>
  </button>`;
}

function modeCard({ value, selected, iconName, iconColor, title, desc }) {
  return `<button type="button" class="option-card ${selected ? 'selected' : ''}" data-action="wz-mode" data-value="${value}">
    <div class="option-card-head">
      <span class="option-icon" style="color:${iconColor}">${icon(iconName, 18)}</span>
      <span class="option-title">${title}</span>
      <span class="radio-dot"></span>
    </div>
    <p class="option-desc">${desc}</p>
  </button>`;
}

function thresholdControl(withTip = true) {
  const v = Number(state.wizard.threshold) || 0.2;
  const fill = clampPct(v, 0.01, 1);
  return `<div class="config-row">
    <div class="config-label">相似度阈值 ${withTip ? '<span class="tip" data-tip="相似度阈值越高，召回结果越少但越精准">' + icon('help', 13) + '</span>' : ''}</div>
    <div class="config-value" style="align-items:flex-start;align-items:flex-start">
      <div class="slider-box" style="width:260px">
        <input type="range" class="range" min="0.01" max="1" step="0.01" value="${v.toFixed(2)}" data-input="wz-range" data-key="threshold" style="--fill:${fill}%">
        <div class="range-labels"><span>0.01</span><span>1</span></div>
      </div>
      <input class="input num-input" value="${v.toFixed(2)}" data-input="wz-number" data-key="threshold" inputmode="decimal" style="margin-top:2px">
    </div>
  </div>`;
}

function embeddingDropdown() {
  const w = state.wizard;
  return `<div class="dd">
    <button type="button" class="dd-trigger" data-action="toggle-dd" style="min-width:270px">
      ${embedLabel(w.embedding)}${icon('chevron-down', 14)}
    </button>
    <div class="dd-menu" style="width:390px">
      ${EMBEDDING_OPTIONS.map((e) => `<button type="button" class="dd-item ${w.embedding === e.value ? 'selected' : ''}" data-action="set-embedding" data-value="${e.value}">
        <div>${e.label}</div>
        <div class="dd-desc">${e.desc}</div>
      </button>`).join('')}
    </div>
  </div>`;
}

function wizardStep1HTML() {
  const w = state.wizard;
  return `<div class="fade-in">
    <h3 class="section-title" style="margin-top:0">知识库基础信息</h3>
    <div class="form-row">
      <div class="form-label"><span class="req">*</span>知识库名称</div>
      <div class="form-field">
        <div class="input-wrap">
          <input id="wz-name" class="input" maxlength="20" placeholder="请输入知识库名称" value="${esc(w.name)}" data-input="wz-field" data-key="name" autocomplete="off">
          <span class="counter"><span id="wz-name-count">${w.name.length}</span>/20</span>
        </div>
      </div>
    </div>
    <div class="form-row">
      <div class="form-label top">知识库描述</div>
      <div class="form-field">
        <div class="textarea-wrap">
          <textarea id="wz-desc" class="textarea" maxlength="1000" placeholder="请输入知识库描述。对知识库包含的内容和数据的用途进行描述。" data-input="wz-field" data-key="desc">${esc(w.desc)}</textarea>
          <span class="textarea-counter"><span id="wz-desc-count">${w.desc.length}</span>/1000</span>
        </div>
      </div>
    </div>

    <h3 class="section-title">数据类型 <span class="tip" data-tip="非结构化数据来自文档，结构化数据来自数据表">${icon('help', 14)}</span></h3>
    <div class="option-row">
      ${optionCard({ value: 'unstructured', selected: w.dataType === 'unstructured', iconName: 'doc', iconColor: 'var(--primary)', title: '非结构化数据', desc: '选择数据管理功能中已上传的 doc、pdf、md、txt等文件' })}
      ${optionCard({ value: 'structured', selected: w.dataType === 'structured', iconName: 'table', iconColor: '#00A870', title: '结构化数据', desc: '选择数据管理功能中已创建的数据表' })}
    </div>

    <h3 class="section-title" style="margin-top:24px">知识库配置</h3>
    <div class="sub-label"><span class="req">*</span>配置模式</div>
    <div class="option-row">
      ${modeCard({ value: 'recommended', selected: w.configMode === 'recommended', iconName: 'bars', iconColor: '#00A870', title: '推荐配置', desc: '平台推荐配置，在效果、推理成本、检索时延等方面的最佳实践' })}
      ${modeCard({ value: 'custom', selected: w.configMode === 'custom', iconName: 'bars', iconColor: '#00A870', title: '自定义', desc: '完全开放的离线知识库配置，按照检索需求自由配置，获得推理效…' })}
    </div>

    ${w.configMode === 'recommended' ? `
      <div class="config-list" style="margin-top:16px">
        <div class="config-row"><div class="config-label">多轮对话改写 <span class="tip" data-tip="根据上下文补全用户问题，提升多轮检索效果">${icon('help', 13)}</span></div><div class="config-value">开启</div></div>
        <div class="config-row"><div class="config-label">Embedding模型</div><div class="config-value">通用向量 v4（新版）</div></div>
        <div class="config-row"><div class="config-label">排序配置</div><div class="config-value"><span style="color:var(--faint);font-size:13px">Rank模型</span> 智能排序</div></div>
        ${thresholdControl()}
        <div class="config-row">
          <div class="config-label"><span class="req">*</span>向量存储类型</div>
          <div class="config-value" style="gap:22px">
            <label class="radio-line"><input type="radio" name="wz-vector" value="builtin" ${w.vectorStore === 'builtin' ? 'checked' : ''} data-change="wz-vector">内置 <span class="tip" data-tip="平台内置向量存储，免运维">${icon('help', 13)}</span></label>
            <label class="radio-line"><input type="radio" name="wz-vector" value="adb" ${w.vectorStore === 'adb' ? 'checked' : ''} data-change="wz-vector">ADB-PG <span class="tip" data-tip="使用云原生数据仓库 AnalyticDB PostgreSQL 版">${icon('help', 13)}</span></label>
          </div>
        </div>
      </div>` : `
      <div class="config-list" style="margin-top:16px">
        <div class="config-row">
          <div class="config-label">多轮对话改写 <span class="tip" data-tip="根据上下文补全用户问题，提升多轮检索效果">${icon('help', 13)}</span></div>
          <div class="config-value"><label class="switch"><input type="checkbox" ${w.rewrite ? 'checked' : ''} data-change="wz-switch" data-key="rewrite"><span class="track"></span></label></div>
        </div>
        <div class="config-row">
          <div class="config-label"><span class="req">*</span>Embedding模型</div>
          <div class="config-value" style="width:100%">${embeddingDropdown()}</div>
        </div>
        <div class="config-row">
          <div class="config-label"><span class="req">*</span>排序配置</div>
          <div class="config-value">
            <span style="color:var(--faint);font-size:13px">Rank模型</span>
            <select class="select" style="width:160px" data-change="wz-rank">
              ${['智能排序', 'BM25', '语义排序'].map((r) => `<option ${w.rank === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>
        </div>
        ${thresholdControl()}
        <div class="config-row">
          <div class="config-label"><span class="req">*</span>向量存储类型</div>
          <div class="config-value" style="gap:22px">
            <label class="radio-line"><input type="radio" name="wz-vector" value="builtin" ${w.vectorStore === 'builtin' ? 'checked' : ''} data-change="wz-vector">内置 <span class="tip" data-tip="平台内置向量存储，免运维">${icon('help', 13)}</span></label>
            <label class="radio-line"><input type="radio" name="wz-vector" value="adb" ${w.vectorStore === 'adb' ? 'checked' : ''} data-change="wz-vector">ADB-PG <span class="tip" data-tip="使用云原生数据仓库 AnalyticDB PostgreSQL 版">${icon('help', 13)}</span></label>
          </div>
        </div>
      </div>`}
  </div>`;
}

function wizardStep2HTML() {
  const w = state.wizard;
  if (w.dataType === 'structured') {
    return `<div class="fade-in">
      <h3 class="section-title" style="margin-top:0">选择数据</h3>
      <p class="hint">从数据中心选择已创建的数据表，并构建知识库索引。新增数据表请前往
        <a href="#/data" style="color:var(--primary)">数据中心 ${icon('arrow-up-right', 12)}</a>
      </p>
      <div class="picker-card" style="margin-top:16px;min-height:380px;align-items:center;justify-content:center">
        ${emptyState('暂无可选数据表', '结构化数据需在数据中心完成创建与解析后选择')}
      </div>
    </div>`;
  }
  return `<div class="fade-in">
    <h3 class="section-title" style="margin-top:0">选择数据</h3>
    <p class="hint">从数据中心选择导入的数据，并构建知识库索引。新增文档请前往
      <a href="#/data" style="color:var(--primary)">数据中心 ${icon('arrow-up-right', 12)}</a>
    </p>
    <div style="display:flex;align-items:center;gap:24px;margin-top:16px">
      <label class="radio-line"><input type="radio" name="wz-tab" value="category" ${w.tab === 'category' ? 'checked' : ''} data-change="wz-tab">选择类目</label>
      <label class="radio-line"><input type="radio" name="wz-tab" value="file" ${w.tab === 'file' ? 'checked' : ''} data-change="wz-tab">选择文件</label>
    </div>
    ${w.tab === 'category' ? `
      <div class="picker-card" style="margin-top:16px;min-height:380px;align-items:center;justify-content:center">
        ${emptyState('暂无可选类目', '可前往数据中心创建类目后再选择')}
      </div>` : `
      <div class="select-layout">
        <div class="picker-card">
          <div class="picker-head">请选择文档</div>
          <div class="picker-inner">
            <aside class="cat-pane">
              <div class="cat-pane-title">类目</div>
              ${state.categories.map((c) => `<button type="button" class="cat-item ${w.category === c ? 'active' : ''}" data-action="soon" data-msg="示例仅展示默认类目">${esc(c)}</button>`).join('')}
            </aside>
            <div class="picker-table">
              <table class="table compact">
                <thead><tr>
                  <th style="width:38px"><label class="checkbox"><input type="checkbox" id="wz-select-all" data-change="wz-select-all"></label></th>
                  <th>文件名称</th><th style="width:92px">文件格式</th><th style="width:108px">状态</th><th style="width:96px">数据来源</th>
                </tr></thead>
                <tbody>
                  ${state.files.map((f) => {
                    const pStatus = kbStatusOf(f);
                    const disabled = pStatus !== 'done';
                    const checked = w.selectedFileIds.includes(f.id);
                    return `<tr>
                      <td><input type="checkbox" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} data-change="wz-file" data-id="${f.id}" ${disabled ? 'title="文件解析中暂不可选"' : ''}></td>
                      <td><div class="cell-name ${disabled ? 'muted' : ''}">${icon('file', 14)}<span>${esc(f.name)}</span></div></td>
                      <td><span class="cell-format">${icon('file', 14)}${f.ext}</span></td>
                      <td>${statusHTML(pStatus)}</td>
                      <td style="color:var(--sub);font-size:13px">${f.source}</td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="selected-panel" id="wz-selected-panel">
          <div class="selected-title">已选文档 (<span id="wz-selected-count">${w.selectedFileIds.length}</span>/50)</div>
          <div class="selected-list" id="wz-selected-list">${selectedFilesHTML()}</div>
        </div>
      </div>`}
  </div>`;
}

function selectedFilesHTML() {
  const ids = state.wizard.selectedFileIds;
  if (!ids.length) {
    return `<div style="padding:36px 8px;text-align:center;color:var(--faint);font-size:12px">暂未选择文档</div>`;
  }
  return ids.map((id) => {
    const f = findFile(id);
    if (!f) return '';
    return `<div class="selected-item">
      ${icon('file', 14)}
      <span class="selected-name" title="${esc(f.name)}">${esc(f.name)}</span>
      <button type="button" class="icon-btn" style="width:22px;height:22px" data-action="wz-unselect" data-id="${id}" aria-label="移除">${icon('close', 12)}</button>
    </div>`;
  }).join('');
}

function wizardStep3HTML() {
  const w = state.wizard;
  const sw = (key, label, tip) => `<div class="switch-row">
    <div class="switch-row-label">${label} ${tip ? `<span class="tip" data-tip="${tip}">${icon('help', 13)}</span>` : ''}</div>
    <label class="switch"><input type="checkbox" ${w.switches[key] ? 'checked' : ''} data-change="wz-switch" data-key="${key}"><span class="track"></span></label>
  </div>`;
  return `<div class="fade-in">
    <h3 class="section-title" style="margin-top:0">数据处理</h3>
    <div style="max-width:660px">
      ${sw('metadata', 'metadata抽取', '自动抽取文档中的标题、作者、时间等元数据')}
      ${sw('excelHeader', 'Excel文件表头是否拼装', '开启后 Excel 表头会拼接到内容中，便于检索')}
      ${sw('richReply', '图文并茂回复', '检索结果中保留图片信息，用于富文本回答')}
    </div>

    <h3 class="section-title">文档切分chunk <span class="req">*</span></h3>
    <div class="option-row">
      <button type="button" class="option-card ${w.splitMode === 'smart' ? 'selected' : ''}" data-action="wz-split" data-value="smart" style="flex-basis:320px">
        <div class="option-card-head">
          <span class="option-icon" style="color:#00A870">${icon('spark', 18)}</span>
          <span class="option-title">智能切分</span>
          <span class="radio-dot"></span>
        </div>
        <p class="option-desc">在通用文档上的最优chunk切分方法，经测评，可在多数文档上获…</p>
      </button>
      <button type="button" class="option-card ${w.splitMode === 'custom' ? 'selected' : ''}" data-action="wz-split" data-value="custom" style="flex-basis:320px">
        <div class="option-card-head">
          <span class="option-icon" style="color:#00A870">${icon('split', 18)}</span>
          <span class="option-title">自定义切分</span>
          <span class="radio-dot"></span>
        </div>
        <p class="option-desc">完全开放的chunk切分配置，按照实际文档情况自由配置，通过调…</p>
      </button>
    </div>

    <div class="config-list" style="margin-top:22px">
      <div class="config-row">
        <div class="config-label"><span class="req">*</span>最大分段长度</div>
        <div class="config-value" style="align-items:flex-start">
          <div class="slider-box" style="width:320px">
            <input type="range" class="range" min="10" max="6000" step="10" value="${w.maxLen}" data-input="wz-range" data-key="maxLen" style="--fill:${clampPct(w.maxLen, 10, 6000)}%">
            <div class="range-labels"><span>10</span><span>6000</span></div>
          </div>
          <input class="input num-input" value="${w.maxLen}" data-input="wz-number" data-key="maxLen" inputmode="numeric" style="margin-top:2px">
        </div>
      </div>
      <div class="config-row">
        <div class="config-label">分段重叠长度 <span class="tip" data-tip="相邻分段之间重叠的字数，避免语义被截断">${icon('help', 13)}</span></div>
        <div class="config-value" style="align-items:flex-start">
          <div class="slider-box" style="width:320px">
            <input type="range" class="range" min="0" max="1024" step="1" value="${w.overlap}" data-input="wz-range" data-key="overlap" style="--fill:${clampPct(w.overlap, 0, 1024)}%">
            <div class="range-labels"><span>0</span><span>1024</span></div>
          </div>
          <input class="input num-input" value="${w.overlap}" data-input="wz-number" data-key="overlap" inputmode="numeric" style="margin-top:2px">
        </div>
      </div>
    </div>
  </div>`;
}

function wizardFooterHTML() {
  const step = state.wizard.step;
  const prev = step > 1 ? '<button class="btn btn-default" type="button" data-action="wz-prev">上一步</button>' : '';
  const mainBtn = step === 3
    ? '<button class="btn btn-primary" type="button" data-action="wz-finish">导入完成</button>'
    : '<button class="btn btn-primary" type="button" data-action="wz-next">下一步</button>';
  const emptyBtn = step === 1 ? '<button class="btn btn-default" type="button" data-action="wz-create-empty">创建空知识库</button>' : '';
  return `<div class="wizard-footer">${mainBtn}${prev}${emptyBtn}<button class="btn btn-default" type="button" data-action="wz-cancel">取消</button></div>`;
}

function setWizardValue(key, value) {
  if (!state.wizard) return;
  state.wizard[key] = value;
  rerender();
}

function setEmbedding(value) {
  state.wizard.embedding = value;
  rerender();
}

function validateWizardName() {
  const w = state.wizard;
  if (w.name.trim()) return true;
  const input = $('#wz-name');
  if (input) {
    input.classList.add('error');
    input.focus();
  }
  toast('请输入知识库名称', 'error');
  return false;
}

function wizardNext() {
  const w = state.wizard;
  if (w.step === 1) {
    if (!validateWizardName()) return;
    w.name = w.name.trim();
    w.step = 2;
    rerender(false);
    return;
  }
  if (w.step === 2) {
    if (w.dataType === 'unstructured' && w.selectedFileIds.length === 0) {
      toast('请至少选择一个文件', 'error');
      return;
    }
    w.step = 3;
    rerender(false);
  }
}

function wizardPrev() {
  if (state.wizard.step > 1) {
    state.wizard.step -= 1;
    rerender(false);
  }
}

function cancelWizard() {
  state.wizard = null;
  state.noticeDismissed = true;
  navigate('#/knowledge');
  toast('已取消创建', 'info');
}

function createKbFromWizard(selectedIds) {
  const w = state.wizard;
  state.files.forEach((f) => {
    if (selectedIds.includes(f.id)) {
      f.inKb = true;
      f.kbStatus = 'done';
    } else {
      f.inKb = false;
      delete f.kbStatus;
    }
  });
  state.kb = {
    id: KB_ID,
    name: w.name.trim(),
    desc: w.desc.trim() || w.name.trim(),
    fileCount: selectedIds.length,
    updatedAt: nowStr()
  };
  state.chunksByFile = {};
  state.detailFilter = { keyword: '', status: '', page: 1, pageSize: 10 };
  state.detailBatch = false;
  state.detailSelected.clear();
  state.wizard = null;
  state.noticeDismissed = true;
  navigate(`#/knowledge/${KB_ID}`);
}

function createEmptyKb() {
  if (!validateWizardName()) return;
  createKbFromWizard([]);
  toast('知识库创建成功，可继续导入数据');
}

function finishWizard() {
  if (!validateWizardName()) return;
  const w = state.wizard;
  const ids = w.dataType === 'structured' ? [] : [...w.selectedFileIds];
  createKbFromWizard(ids);
  if (w.dataType === 'structured') {
    toast('演示版暂不支持结构化数据导入，已创建空知识库', 'info');
  } else {
    toast(`知识库创建成功，已导入 ${ids.length} 个文档`);
  }
}

function unselectWizardFile(id) {
  state.wizard.selectedFileIds = state.wizard.selectedFileIds.filter((x) => x !== id);
  rerender();
}

function syncWizardSelectAll() {
  const all = $('#wz-select-all');
  if (!all) return;
  const selectable = state.files.filter((f) => kbStatusOf(f) === 'done');
  const selected = selectable.filter((f) => state.wizard.selectedFileIds.includes(f.id)).length;
  all.checked = selectable.length > 0 && selected === selectable.length;
  all.indeterminate = selected > 0 && selected < selectable.length;
}

/* ============================================================
 * 知识库详情（文件管理）
 * ============================================================ */
function paginationHTML(total, page, pageSize, action) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(Math.max(1, page), pages);
  let nums = '';
  for (let i = 1; i <= pages; i++) {
    if (pages > 7 && i > 3 && i < pages - 1 && Math.abs(i - cur) > 1) {
      if (i === 4) nums += '<span style="padding:0 2px;color:var(--placeholder)">…</span>';
      continue;
    }
    nums += `<button class="page-btn ${i === cur ? 'active' : ''}" type="button" data-action="${action}" data-page="${i}">${i}</button>`;
  }
  return `<button class="page-btn" type="button" ${cur <= 1 ? 'disabled' : ''} data-action="${action}" data-page="${cur - 1}" aria-label="上一页">${icon('chevron-left', 14)}</button>
    ${nums}
    <button class="page-btn" type="button" ${cur >= pages ? 'disabled' : ''} data-action="${action}" data-page="${cur + 1}" aria-label="下一页">${icon('chevron-right', 14)}</button>`;
}

function filteredDetailFiles() {
  const f = state.detailFilter;
  let list = kbFiles();
  if (f.keyword.trim()) {
    const q = f.keyword.trim().toLowerCase();
    list = list.filter((x) => x.name.toLowerCase().includes(q));
  }
  if (f.status) list = list.filter((x) => kbStatusOf(x) === f.status);
  return list;
}

function detailView() {
  const kb = state.kb;
  if (!kb) return emptyState('知识库不存在', '', '<a class="btn btn-primary" href="#/knowledge">返回知识库</a>');
  const list = filteredDetailFiles();
  const pages = Math.max(1, Math.ceil(list.length / state.detailFilter.pageSize));
  if (state.detailFilter.page > pages) state.detailFilter.page = pages;
  const page = state.detailFilter.page;
  const rows = list.slice((page - 1) * state.detailFilter.pageSize, page * state.detailFilter.pageSize);
  const batch = state.detailBatch;

  const table = list.length === 0
    ? `<div style="border-top:1px solid var(--divider)">${emptyState(
      state.detailFilter.keyword || state.detailFilter.status ? '未找到匹配的文件' : '暂无文件',
      state.detailFilter.keyword || state.detailFilter.status ? '请调整搜索条件后重试' : '导入数据后即可查看文件与切片',
      state.detailFilter.keyword || state.detailFilter.status ? '' : `<button class="btn btn-primary btn-sm" type="button" data-action="detail-import" style="margin-top:6px">${icon('plus', 13)}导入数据</button>`
    )}</div>`
    : `<div class="table-wrap" style="margin-top:10px">
      <table class="table">
        <thead><tr>
          ${batch ? `<th style="width:38px"><input type="checkbox" id="detail-select-all" data-change="detail-select-all"></th>` : ''}
          <th>文件名称</th><th style="width:96px">文件格式</th><th style="width:110px">文件大小</th>
          <th style="width:110px">状态</th><th style="width:110px">所属类目</th><th style="width:170px">导入时间</th><th style="width:250px">操作</th>
        </tr></thead>
        <tbody>
          ${rows.map((f) => {
            const kbs = kbStatusOf(f);
            const isParsing = kbs === 'parsing';
            return `<tr>
            ${batch ? `<td><input type="checkbox" ${state.detailSelected.has(f.id) ? 'checked' : ''} data-change="detail-select" data-id="${f.id}" ${isParsing ? 'disabled title="解析中的文件暂不可批量操作"' : ''}></td>` : ''}
            <td><div class="cell-name ${isParsing ? 'muted' : ''}">${icon('file', 15)}<span>${esc(f.name)}</span><span class="tip" data-tip="文件名称，可在操作列查看元数据或管理切片">${icon('help', 12)}</span></div>
              ${f.tags.length ? `<div class="file-tags">${f.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join('')}</div>` : ''}
            </td>
            <td><span class="cell-format">${icon('file', 13)}${f.ext}</span></td>
            <td style="color:var(--sub);font-size:13px">${f.size}</td>
            <td>${statusHTML(kbs)}</td>
            <td style="color:var(--sub);font-size:13px">${esc(f.category)}</td>
            <td style="color:var(--sub);font-size:13px;white-space:nowrap">${esc(f.kbAt)}</td>
            <td><div class="actions">
              <button class="action-link" type="button" data-action="detail-meta" data-id="${f.id}">Meta信息</button>
              ${isParsing ? '' : `
              <button class="action-link" type="button" data-action="detail-view-chunks" data-id="${f.id}">查看切片</button>
              <button class="action-link" type="button" data-action="detail-tag" data-id="${f.id}">标签</button>
              <button class="action-link danger" type="button" data-action="detail-delete" data-id="${f.id}">删除</button>`}
            </div></td>
          </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  return `<div class="detail-page">
    <div class="breadcrumb" style="margin-bottom:14px">
      <a href="#/knowledge">知识库</a><span class="sep">/</span><span>${esc(kb.name)}</span>
    </div>
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="input-search" style="width:220px">
          ${icon('search', 15)}
          <input class="input" id="detail-keyword" placeholder="搜索文件名称" value="${esc(state.detailFilter.keyword)}" data-enter="detail-search" autocomplete="off">
        </div>
        <select class="select" id="detail-status" style="width:160px" aria-label="选择状态">
          <option value="">选择状态</option>
          <option value="done" ${state.detailFilter.status === 'done' ? 'selected' : ''}>导入完成</option>
          <option value="parsing" ${state.detailFilter.status === 'parsing' ? 'selected' : ''}>解析中</option>
          <option value="failed" ${state.detailFilter.status === 'failed' ? 'selected' : ''}>导入失败</option>
        </select>
        <button class="btn btn-default" type="button" data-action="detail-search">搜索</button>
      </div>
      <div class="toolbar-right">
        <button class="btn btn-text" type="button" data-action="detail-meta-open">Meta信息</button>
        <button class="btn btn-default" type="button" data-action="detail-batch">批量管理</button>
        <button class="btn btn-primary" type="button" data-action="detail-import">${icon('plus', 14)}导入数据</button>
      </div>
    </div>

    ${batch ? `<div class="batch-bar" style="margin-top:14px">
      <span>已选择 <b style="color:var(--primary)">${state.detailSelected.size}</b> 项</span>
      <button class="action-link danger" type="button" data-action="detail-batch-delete">批量删除</button>
      <button class="action-link muted" type="button" data-action="detail-batch-exit">退出批量</button>
    </div>` : ''}

    ${table}

    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;flex-wrap:wrap;gap:8px">
      <span class="hint">共 ${list.length} 条数据</span>
      <div class="pagination">${paginationHTML(list.length, page, state.detailFilter.pageSize, 'detail-page')}</div>
    </div>
  </div>`;
}

function detailSelectableRows() {
  const page = state.detailFilter.page;
  return filteredDetailFiles()
    .slice((page - 1) * state.detailFilter.pageSize, page * state.detailFilter.pageSize)
    .filter((f) => kbStatusOf(f) === 'done');
}

function syncDetailSelectAll() {
  const all = $('#detail-select-all');
  if (!all) return;
  const rows = detailSelectableRows();
  const selected = rows.filter((f) => state.detailSelected.has(f.id)).length;
  all.checked = rows.length > 0 && selected === rows.length;
  all.indeterminate = selected > 0 && selected < rows.length;
}

function applyDetailSearch() {
  state.detailFilter.keyword = $('#detail-keyword')?.value || '';
  state.detailFilter.status = $('#detail-status')?.value || '';
  state.detailFilter.page = 1;
  rerender();
}

function setDetailPage(page) {
  state.detailFilter.page = page;
  rerender();
}

function toggleDetailBatch(force) {
  state.detailBatch = typeof force === 'boolean' ? force : !state.detailBatch;
  state.detailSelected.clear();
  rerender();
}

function deleteFileConfirm(id) {
  const f = findFile(id);
  if (!f) return;
  openConfirm({
    title: '删除文件',
    desc: `确认删除「${f.name}」吗？删除后，该文件已构建的索引与切片将同步清除。`,
    okText: '删除',
    danger: true,
    onConfirm: () => {
      removeFiles([id]);
      closeTopModal();
      rerender();
      toast('文件已删除');
    }
  });
}

function batchDeleteDetail() {
  const ids = [...state.detailSelected];
  if (!ids.length) { toast('请先选择文件', 'error'); return; }
  openConfirm({
    title: '批量删除文件',
    desc: `确认删除已选择的 ${ids.length} 个文件吗？删除后不可恢复。`,
    okText: '删除',
    danger: true,
    onConfirm: () => {
      removeFiles(ids);
      state.detailBatch = false;
      closeTopModal();
      rerender();
      toast(`已删除 ${ids.length} 个文件`);
    }
  });
}

function removeFiles(ids) {
  const set = new Set(ids);
  state.files = state.files.filter((f) => !set.has(f.id));
  ids.forEach((id) => { delete state.chunksByFile[id]; });
  syncKbMeta();
  state.detailSelected.clear();
  state.dataView.selected.clear();
  const total = filteredDetailFiles().length;
  state.detailFilter.page = Math.min(state.detailFilter.page, Math.max(1, Math.ceil(total / state.detailFilter.pageSize)));
}

/* ============================================================
 * 查看文件（切片管理）
 * ============================================================ */
function chunksView() {
  const file = findFile(state.route.fileId);
  if (!file) {
    return `<div style="padding:24px 32px">${emptyState('文件不存在', '请返回知识库重新选择文件', '<a class="btn btn-default" href="#/knowledge">返回知识库</a>')}</div>`;
  }
  const chunks = getChunks(file.id);
  const q = state.chunkQuery.keyword.trim().toLowerCase();
  const filtered = q
    ? chunks.filter((c) => c.title.toLowerCase().includes(q) || c.content.toLowerCase().includes(q))
    : chunks;
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const page = Math.min(Math.max(1, state.chunkQuery.page), pages);
  const pageChunks = filtered.slice((page - 1) * 12, page * 12);

  return `<div class="chunks-page">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:18px">
      <button class="icon-btn" type="button" data-action="chunks-back" aria-label="返回知识库">${icon('arrow-left', 18)}</button>
      <span style="font-size:16px;font-weight:600">查看文件</span>
      <span class="hint" style="margin-left:4px;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(file.name)}</span>
    </div>
    <div class="input-search" style="max-width:460px;margin-bottom:18px">
      ${icon('search', 15)}
      <input class="input" id="chunk-search" placeholder="输入关键词搜索" value="${esc(state.chunkQuery.keyword)}" data-input="chunk-search" autocomplete="off">
    </div>
    <div id="chunk-results">${chunkResultsHTML(file, filtered, pageChunks, page, pages)}</div>
  </div>`;
}

function chunkResultsHTML(file, filtered, pageChunks, page, pages) {
  if (!filtered.length) {
    return emptyState('未找到匹配的切片', '尝试更换关键词后重新搜索');
  }
  return `<div class="chunk-grid">
    ${pageChunks.map((c) => `<div class="chunk-card fade-in" data-action="chunk-open" data-id="${c.id}">
      <div class="chunk-card-head">
        <div class="chunk-title">${c.title}<span class="tip" data-tip="点击卡片查看与编辑切片内容">${icon('help', 12)}</span></div>
        <div class="chunk-tools">
          <button class="icon-btn" type="button" data-action="chunk-download" data-id="${c.id}" aria-label="下载切片">${icon('download', 15)}</button>
          <label class="switch" title="${c.enabled ? '点击禁用切片' : '点击启用切片'}">
            <input type="checkbox" ${c.enabled ? 'checked' : ''} data-change="chunk-toggle" data-id="${c.id}">
            <span class="track"></span>
          </label>
        </div>
      </div>
      <div class="chunk-content" style="${c.enabled ? '' : 'opacity:.55'}">${esc(c.content)}</div>
      ${c.title === '切片00' ? `<div class="chunk-more"><span class="action-link">查看详情</span></div>` : ''}
    </div>`).join('')}
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;flex-wrap:wrap;gap:8px">
    <span class="hint">共 ${filtered.length} 个切片 · 当前文件 ${esc(file.name)}</span>
    <div class="pagination" style="padding:0">${paginationHTML(filtered.length, page, 12, 'chunk-page')}</div>
  </div>`;
}

function updateChunkResults() {
  const file = findFile(state.route.fileId);
  if (!file) return;
  const chunks = getChunks(file.id);
  const q = state.chunkQuery.keyword.trim().toLowerCase();
  const filtered = q
    ? chunks.filter((c) => c.title.toLowerCase().includes(q) || c.content.toLowerCase().includes(q))
    : chunks;
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const page = Math.min(Math.max(1, state.chunkQuery.page), pages);
  const pageChunks = filtered.slice((page - 1) * 12, page * 12);
  const box = $('#chunk-results');
  if (box) box.innerHTML = chunkResultsHTML(file, filtered, pageChunks, page, pages);
}

function setChunkPage(page) {
  state.chunkQuery.page = page;
  updateChunkResults();
}

function findChunkById(id) {
  for (const key of Object.keys(state.chunksByFile)) {
    const found = state.chunksByFile[key].find((c) => c.id === id);
    if (found) return found;
  }
  return null;
}

function downloadChunk(id) {
  const chunk = findChunkById(id);
  if (!chunk) return;
  const blob = new Blob([`${chunk.title}\n\n${chunk.content}`], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${chunk.title}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast('切片已下载');
}

/* ============================================================
 * 应用数据（数据中心）
 * ============================================================ */
const DATA_TABS = [
  { value: 'unstructured', label: '非结构化数据' },
  { value: 'structured', label: '结构化数据' },
  { value: 'ui', label: 'UI 应用数据' }
];
const SOURCE_OPTIONS = ['本地导入', '语雀导入', '钉钉导入', 'CDPS导入'];

function categoryFiles(category = state.dataView.category) {
  return state.files.filter((f) => f.category === category);
}

function filteredDataFiles() {
  const d = state.dataView;
  let list = categoryFiles();
  if (d.keyword.trim()) {
    const q = d.keyword.trim().toLowerCase();
    list = list.filter((f) => f.name.toLowerCase().includes(q));
  }
  if (d.source) list = list.filter((f) => f.source === d.source);
  return list;
}

function dataView() {
  const d = state.dataView;
  const currentCatFiles = categoryFiles();
  const parsingCount = currentCatFiles.filter((f) => f.status === 'parsing').length;
  const list = filteredDataFiles();
  const pages = Math.max(1, Math.ceil(list.length / d.pageSize));
  if (d.page > pages) d.page = pages;
  const page = d.page;
  const rows = list.slice((page - 1) * d.pageSize, page * d.pageSize);
  const batch = d.batch;

  const tabbar = `<div class="data-topbar">
    <span class="page-title">应用数据</span>
    <div class="seg" role="tablist">
      ${DATA_TABS.map((t) => `<button class="seg-item ${d.tab === t.value ? 'active' : ''}" type="button" role="tab" data-action="data-tab" data-value="${t.value}">${t.label}</button>`).join('')}
    </div>
  </div>`;

  if (d.tab !== 'unstructured') {
    return `${tabbar}
      <div style="padding:32px">
        ${emptyState(d.tab === 'structured' ? '暂无结构化数据' : '暂无 UI 应用数据', '切换到「非结构化数据」可查看已导入的文档')}
      </div>`;
  }

  const table = list.length === 0
    ? emptyState('当前类目下暂无文件', '导入数据后，可在此管理文件并构建知识索引', `<button class="btn btn-primary btn-sm" type="button" data-action="data-import" style="margin-top:6px">${icon('plus', 13)}导入数据</button>`)
    : `<div class="table-wrap">
      <table class="table">
        <thead><tr>
          ${batch ? `<th style="width:38px"><input type="checkbox" id="data-select-all" data-change="data-select-all"></th>` : ''}
          <th>文件名称</th><th style="width:80px">文件格式</th><th style="width:100px">文件大小</th>
          <th style="width:100px">状态</th><th style="width:90px">数据来源</th><th style="width:160px">上传时间</th><th style="width:150px">操作</th>
        </tr></thead>
        <tbody>
          ${rows.map((f) => `<tr>
            ${batch ? `<td><input type="checkbox" ${d.selected.has(f.id) ? 'checked' : ''} data-change="data-select" data-id="${f.id}"></td>` : ''}
            <td><div class="cell-name">${icon('file', 15)}<span>${esc(f.name)}</span><span class="tip" data-tip="文件名称，可查看详情或添加标签">${icon('help', 12)}</span></div>
              ${f.tags.length ? `<div class="file-tags">${f.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join('')}</div>` : ''}
            </td>
            <td><span class="cell-format">${icon('file', 13)}${f.ext}</span></td>
            <td style="color:var(--sub);font-size:13px">${f.size}</td>
            <td>${statusHTML(f.status)}</td>
            <td style="color:var(--sub);font-size:13px">${f.source}</td>
            <td style="color:var(--sub);font-size:13px;white-space:nowrap">${esc(f.uploadAt)}</td>
            <td><div class="actions">
              <button class="action-link" type="button" data-action="data-detail" data-id="${f.id}">详情</button>
              <button class="action-link" type="button" data-action="data-tag" data-id="${f.id}">标签</button>
              <button class="action-link danger" type="button" data-action="data-delete" data-id="${f.id}">删除</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  return `${tabbar}
  <div class="data-content">
    <aside class="cat-panel">
      <div class="cat-panel-head">
        <span class="cat-panel-title">类目管理</span>
        <span style="display:flex;gap:2px">
          <button class="icon-btn" type="button" data-action="data-cat-add" aria-label="新增类目" style="width:24px;height:24px">${icon('plus', 14)}</button>
          <button class="icon-btn" type="button" data-action="data-cat-manage" aria-label="管理类目" style="width:24px;height:24px">${icon('settings', 15)}</button>
        </span>
      </div>
      <div>
        ${state.categories.map((c) => `<button type="button" class="cat-pill ${d.category === c ? 'active' : ''}" data-action="data-cat" data-value="${esc(c)}" style="${d.category === c ? 'background:var(--divider);font-weight:500' : 'background:transparent'}">${esc(c)}</button>`).join('')}
      </div>
    </aside>

    <section class="data-main">
      <div class="data-main-head">
        <span style="font-size:14px;font-weight:500">${esc(d.category)}</span>
        <span class="tip" data-tip="当前类目下的文件会用于知识库索引构建">${icon('help', 13)}</span>
        <span class="data-stats">共 ${currentCatFiles.length} 个文件 <span class="dot-divider">|</span> ${parsingCount} 个文件解析中</span>
      </div>

      <div class="data-toolbar">
        <div class="toolbar-left">
          <div class="input-search" style="width:220px">
            ${icon('search', 15)}
            <input class="input" id="data-keyword" placeholder="搜索文件名称" value="${esc(d.keyword)}" data-enter="data-search" autocomplete="off">
          </div>
          <select class="select" id="data-source" style="width:150px" aria-label="数据来源">
            <option value="">全部</option>
            ${SOURCE_OPTIONS.map((s) => `<option value="${s}" ${d.source === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <button class="btn btn-default" type="button" data-action="data-search">搜索</button>
        </div>
        <div class="toolbar-right">
          <button class="icon-btn bordered" type="button" data-action="data-refresh" aria-label="刷新">${icon('refresh', 15)}</button>
          <button class="btn btn-text parse-settings-btn" type="button" data-action="data-parse-settings" aria-label="数据解析设置">${icon('settings', 14)}<span class="parse-settings-label">数据解析设置</span></button>
          <button class="btn btn-default" type="button" data-action="data-batch">批量管理</button>
          <button class="btn btn-primary" type="button" data-action="data-import">${icon('plus', 14)}导入数据</button>
        </div>
      </div>

      ${batch ? `<div class="batch-bar" style="margin:12px 0 4px">
        <span>已选择 <b style="color:var(--primary)">${d.selected.size}</b> 项</span>
        <button class="action-link danger" type="button" data-action="data-batch-delete">批量删除</button>
        <button class="action-link muted" type="button" data-action="data-batch-exit">退出批量</button>
      </div>` : ''}

      <div style="margin-top:6px">${table}</div>

      <div class="data-pagination-row">
        <span class="hint" style="margin-right:auto">共 ${list.length} 条数据</span>
        <div class="pagination">${paginationHTML(list.length, page, d.pageSize, 'data-page')}</div>
        <select class="select page-size" data-change="data-page-size" aria-label="每页条数">
          ${[10, 20, 50].map((n) => `<option value="${n}" ${d.pageSize === n ? 'selected' : ''}>${n}条/页</option>`).join('')}
        </select>
      </div>
    </section>
  </div>`;
}

function syncDataSelectAll() {
  const all = $('#data-select-all');
  if (!all) return;
  const page = state.dataView.page;
  const rows = filteredDataFiles().slice((page - 1) * state.dataView.pageSize, page * state.dataView.pageSize);
  const selected = rows.filter((f) => state.dataView.selected.has(f.id)).length;
  all.checked = rows.length > 0 && selected === rows.length;
  all.indeterminate = selected > 0 && selected < rows.length;
}

function setDataTab(tab) {
  state.dataView.tab = tab;
  state.dataView.page = 1;
  state.dataView.batch = false;
  state.dataView.selected.clear();
  rerender(false);
}

function setDataCategory(category) {
  state.dataView.category = category;
  state.dataView.page = 1;
  state.dataView.batch = false;
  state.dataView.selected.clear();
  rerender();
}

function applyDataSearch() {
  state.dataView.keyword = $('#data-keyword')?.value || '';
  state.dataView.source = $('#data-source')?.value || '';
  state.dataView.page = 1;
  rerender();
}

function refreshData(el) {
  const svg = el?.querySelector('svg');
  svg?.classList.add('spin');
  setTimeout(() => {
    svg?.classList.remove('spin');
    toast('数据已刷新');
  }, 650);
}

function toggleDataBatch(force) {
  state.dataView.batch = typeof force === 'boolean' ? force : !state.dataView.batch;
  state.dataView.selected.clear();
  rerender();
}

function batchDeleteData() {
  const ids = [...state.dataView.selected];
  if (!ids.length) { toast('请先选择文件', 'error'); return; }
  openConfirm({
    title: '批量删除文件',
    desc: `确认删除已选择的 ${ids.length} 个文件吗？删除后不可恢复，相关切片也会被清除。`,
    okText: '删除',
    danger: true,
    onConfirm: () => {
      removeFiles(ids);
      state.dataView.batch = false;
      closeTopModal();
      rerender();
      toast(`已删除 ${ids.length} 个文件`);
    }
  });
}

function setDataPage(page) {
  state.dataView.page = page;
  rerender();
}

function saveNewCategory() {
  const input = $('#cat-name-input');
  const name = (input?.value || '').trim();
  if (!name) { toast('请输入类目名称', 'error'); input?.focus(); return; }
  if (name.length > 20) { toast('类目名称不能超过20个字符', 'error'); return; }
  if (state.categories.includes(name)) { toast('类目名称已存在', 'error'); return; }
  state.categories.push(name);
  state.dataView.category = name;
  state.dataView.page = 1;
  closeTopModal();
  rerender();
  toast('类目创建成功');
}

function deleteCategory(name) {
  if (name === '默认类目') { toast('默认类目不可删除', 'error'); return; }
  if (categoryFiles(name).length) { toast('该类目下仍有文件，暂不可删除', 'error'); return; }
  state.categories = state.categories.filter((c) => c !== name);
  if (state.dataView.category === name) state.dataView.category = '默认类目';
  rerender();
  renderModal();
  toast('类目已删除');
}

/* ============================================================
 * 弹窗基础
 * ============================================================ */
function openModal(type, props = {}) {
  state.modalStack.push({ type, props });
  renderModal();
}

function closeTopModal() {
  state.modalStack.pop();
  renderModal();
}

function renderModal() {
  const root = $('#modal-root');
  if (!root) return;
  const entry = state.modalStack[state.modalStack.length - 1];
  document.body.classList.toggle('modal-open', !!entry);
  if (!entry) { root.innerHTML = ''; return; }
  root.innerHTML = renderModalEntry(entry);
}

function modalShell(inner, { width = '', noHeader = false } = {}) {
  return `<div class="modal-overlay" data-overlay="1">
    <div class="modal ${width}" role="dialog" aria-modal="true">
      ${inner.header || ''}
      <div class="modal-body">${inner.body}</div>
      ${inner.footer || ''}
    </div>
  </div>`;
}

function modalHeader(title, subtitle = '', closable = true) {
  return `<div class="modal-header">
    <div style="min-width:0">
      <div class="modal-title">${title}</div>
      ${subtitle ? `<div class="modal-sub">${subtitle}</div>` : ''}
    </div>
    ${closable ? `<button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="关闭">${icon('close', 16)}</button>` : ''}
  </div>`;
}

function modalFooter(content) {
  return `<div class="modal-footer">${content}</div>`;
}

const closeFooter = (text = '取消') => `<button class="btn btn-default" type="button" data-action="close-modal">${text}</button>`;

function renderModalEntry(entry) {
  switch (entry.type) {
    case 'meta': return metaModalHTML();
    case 'editKb': return editKbModalHTML();
    case 'tags': return tagsModalHTML(entry.props);
    case 'chunk': return chunkModalHTML(entry.props);
    case 'confirm': return confirmModalHTML(entry.props);
    case 'hitTest': return hitTestModalHTML();
    case 'import': return importModalHTML();
    case 'preview': return previewModalHTML(entry.props);
    case 'parseSettings': return parseSettingsModalHTML();
    case 'categoryAdd': return categoryAddModalHTML();
    case 'categoryManage': return categoryManageModalHTML();
    case 'fileDetail': return fileDetailModalHTML(entry.props);
    default: return '';
  }
}

function confirmOk() {
  const entry = state.modalStack[state.modalStack.length - 1];
  if (!entry || entry.type !== 'confirm') return;
  const fn = entry.props.onConfirm;
  if (typeof fn === 'function') fn();
}

function openConfirm({ title, desc, okText = '确定', danger = false, onConfirm }) {
  openModal('confirm', { title, desc, okText, danger, onConfirm });
}

/* ---------------- Meta 信息 ---------------- */
function metaModalHTML() {
  return modalShell({
    header: modalHeader('Meta信息'),
    body: `<div class="meta-table-head"><span>字段</span><span>值</span></div>
      <div class="meta-body">${emptyState('暂无数据', '上传文档并完成解析后可查看元数据')}</div>`
  });
}

/* ---------------- 编辑知识库 ---------------- */
function editKbModalHTML() {
  const kb = state.kb || { name: '', desc: '' };
  return modalShell({
    header: modalHeader('编辑知识库'),
    body: `<div style="margin-bottom:18px">
        <div style="font-size:13px;color:var(--sub);margin-bottom:7px"><span class="req">*</span>知识库名称</div>
        <div class="input-wrap">
          <input class="input" id="editkb-name" maxlength="20" value="${esc(kb.name)}" placeholder="请输入知识库名称" data-input="editkb-len">
          <span class="counter"><span id="editkb-name-count">${kb.name.length}</span>/20</span>
        </div>
      </div>
      <div>
        <div style="font-size:13px;color:var(--sub);margin-bottom:7px">知识库描述</div>
        <div class="textarea-wrap">
          <textarea class="textarea" id="editkb-desc" maxlength="1000" placeholder="请输入知识库描述" data-input="editkb-len">${esc(kb.desc)}</textarea>
          <span class="textarea-counter"><span id="editkb-desc-count">${kb.desc.length}</span>/1000</span>
        </div>
      </div>`,
    footer: modalFooter(`${closeFooter()}<button class="btn btn-primary" type="button" data-action="editkb-save">保存</button>`)
  }, { width: 'modal-sm' });
}

function saveKbEdit() {
  const name = ($('#editkb-name')?.value || '').trim();
  const desc = ($('#editkb-desc')?.value || '').trim();
  if (!name) { toast('请输入知识库名称', 'error'); $('#editkb-name')?.focus(); return; }
  if (!state.kb) return;
  state.kb.name = name;
  state.kb.desc = desc || name;
  state.kb.updatedAt = nowStr();
  closeTopModal();
  rerender();
  toast('保存成功');
}

/* ---------------- 标签 ---------------- */
function tagsModalHTML(props) {
  const file = findFile(props.fileId);
  if (!file) return '';
  if (!Array.isArray(props.tags)) props.tags = [...file.tags];
  return modalShell({
    header: modalHeader(`标签 · ${esc(file.name)}`),
    body: `<div style="font-size:13px;color:var(--sub)">为文件添加标签，便于在知识库中分类与筛选（最多 10 个）</div>
      <div class="tag-list" id="tag-list">
        ${props.tags.length ? props.tags.map((t, i) => `<span class="tag-chip">${esc(t)}<button class="tag-x" type="button" data-action="tags-remove" data-index="${i}" aria-label="删除标签">×</button></span>`).join('') : '<span class="hint">暂无标签</span>'}
      </div>
      <div class="tag-input-row">
        <input class="input" id="tag-input" placeholder="输入标签后回车添加" maxlength="20" data-enter="tags-add" style="flex:1">
        <button class="btn btn-default" type="button" data-action="tags-add">添加</button>
      </div>`,
    footer: modalFooter(`${closeFooter()}<button class="btn btn-primary" type="button" data-action="tags-save">保存</button>`)
  }, { width: 'modal-sm' });
}

function addTag() {
  const entry = state.modalStack[state.modalStack.length - 1];
  if (!entry || entry.type !== 'tags') return;
  const input = $('#tag-input');
  const value = (input?.value || '').trim();
  if (!value) { input?.focus(); return; }
  if (entry.props.tags.length >= 10) { toast('最多添加 10 个标签', 'error'); return; }
  if (entry.props.tags.includes(value)) { toast('标签已存在', 'error'); return; }
  entry.props.tags.push(value);
  renderModal();
}

function removeTag(index) {
  const entry = state.modalStack[state.modalStack.length - 1];
  if (!entry || entry.type !== 'tags') return;
  entry.props.tags.splice(index, 1);
  renderModal();
}

function saveTags() {
  const entry = state.modalStack[state.modalStack.length - 1];
  if (!entry || entry.type !== 'tags') return;
  const file = findFile(entry.props.fileId);
  if (file) file.tags = [...entry.props.tags];
  closeTopModal();
  rerender();
  toast('标签已保存');
}

/* ---------------- 切片编辑 ---------------- */
function chunkModalHTML(props) {
  const chunk = findChunkById(props.chunkId);
  if (!chunk) return '';
  const editing = !!props.editing;
  const firstLine = chunk.content.split(/[。\n]/)[0];
  const heading = firstLine.slice(0, 42);
  const title = esc(heading || `${chunk.fileBase} ${chunk.title}`);
  return modalShell({
    header: modalHeader(title),
    body: `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <span style="font-weight:500">切片内容</span>
        ${editing ? '' : `<button class="action-link inline" type="button" data-action="chunk-edit">${icon('edit', 13)}编辑</button>`}
      </div>
      ${editing
        ? `<textarea class="textarea" id="chunk-edit-area" data-input="chunk-edit-len" style="min-height:208px;font-size:13px;line-height:1.8">${esc(chunk.content)}</textarea>
           <div style="text-align:right;margin-top:6px"><span class="hint"><span id="chunk-edit-count">${chunk.content.length}</span> 字</span></div>`
        : `<div class="preview-box" style="min-height:208px;color:var(--ink);background:#fafbfc;font-size:13px">${esc(chunk.content)}</div>`}`,
    footer: modalFooter(editing
      ? `${closeFooter()}<button class="btn btn-primary" type="button" data-action="chunk-save">保存</button>`
      : `<button class="btn btn-default" type="button" data-action="close-modal">关闭</button>`)
  }, { width: 'modal-lg' });
}

function setChunkEditing(editing) {
  const entry = state.modalStack[state.modalStack.length - 1];
  if (!entry || entry.type !== 'chunk') return;
  entry.props.editing = editing;
  renderModal();
}

function saveChunkEdit() {
  const entry = state.modalStack[state.modalStack.length - 1];
  if (!entry || entry.type !== 'chunk') return;
  const chunk = findChunkById(entry.props.chunkId);
  const value = ($('#chunk-edit-area')?.value || '').trim();
  if (!chunk) return;
  if (!value) { toast('切片内容不能为空', 'error'); return; }
  chunk.content = value;
  entry.props.editing = false;
  rerender();
  renderModal();
  toast('切片已保存');
}

/* ---------------- 确认弹窗 ---------------- */
function confirmModalHTML(props) {
  return modalShell({
    body: `<div style="padding-right:24px">
        <button class="icon-btn" type="button" data-action="close-modal" aria-label="关闭" style="position:absolute;right:16px;top:14px">${icon('close', 16)}</button>
        <div class="confirm-body">
          <div class="confirm-icon">${icon('warning', 20)}</div>
          <div>
            <div class="confirm-title">${esc(props.title)}</div>
            <div class="confirm-desc">${esc(props.desc)}</div>
          </div>
        </div>
      </div>`,
    footer: modalFooter(`${closeFooter()}<button class="btn ${props.danger ? 'btn-danger' : 'btn-primary'}" type="button" data-action="confirm-ok">${esc(props.okText || '确定')}</button>`)
  }, { width: 'modal-sm' });
}

/* ============================================================
 * 导入数据 / 添加文档（融合参考交互）
 * ============================================================ */
let uidSeq = 0;
const uid = (p = 'x') => `${p}-${Date.now()}-${uidSeq++}`;
const SOURCE_LABELS = { local: '本地导入', yuque: '语雀导入', dingtalk: '钉钉导入', cdps: 'CDPS导入' };

function fmtSize(bytes) {
  if (!bytes && bytes !== 0) return '0KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)}MB`;
}

function openImportModal(context = 'detail') {
  importState.step = 1;
  importState.type = 'text';
  importState.source = 'local';
  importState.files = [];
  importState.link = '';
  importState.context = context;
  openModal('import', {});
}

function importModalHTML() {
  const s = importState;
  const isTable = s.type === 'table';
  const sourceOptions = [
    { value: 'local', title: '本地文档', desc: isTable ? '支持上传 xlsx、xls、csv 格式的本地文件' : '支持上传 pdf, txt, markdown, html, doc, docx 格式的本地文件' },
    { value: 'yuque', title: '语雀文档', desc: '将语雀文档、文档库导入知识库中' },
    { value: 'dingtalk', title: '钉钉文档', desc: '将钉钉文档、文档库导入知识库中' },
    { value: 'cdps', title: 'CDPS数据', desc: '将CDPS数据导入知识库中' }
  ];

  const typeCards = `<div class="type-cards">
    <button type="button" class="type-card ${!isTable ? 'selected' : ''}" data-action="import-type" data-value="text">
      <span class="radio-dot"></span>
      <span style="color:${!isTable ? 'var(--primary)' : '#86909c'}">${icon('doc', 20)}</span>
      <span>文本类</span>
    </button>
    <button type="button" class="type-card ${isTable ? 'selected' : ''}" data-action="import-type" data-value="table">
      <span class="radio-dot"></span>
      <span style="color:${isTable ? '#00A870' : '#86909c'}">${icon('table', 20)}</span>
      <span>表格类</span>
    </button>
  </div>`;

  let body = '';
  if (s.step === 1) {
    body = `${typeCards}
      <div class="source-list">
        ${sourceOptions.map((o) => `<button type="button" class="source-item ${s.source === o.value ? 'selected' : ''}" data-action="import-source" data-value="${o.value}">
          <span class="radio-dot"></span>
          <span>
            <div class="source-title">${o.title}</div>
            <div class="source-desc">${o.desc}</div>
          </span>
        </button>`).join('')}
      </div>`;
  } else {
    const importSteps = `<div class="import-steps">
      <div class="import-step done"><span class="step-circle">${icon('check', 12)}</span>上传</div>
      <div class="import-step-line"></div>
      <div class="import-step active"><span class="step-circle">2</span>分段&清洗</div>
      <div class="import-step-line"></div>
      <div class="import-step"><span class="step-circle">3</span>数据处理</div>
    </div>`;

    if (s.source === 'local') {
      const accept = isTable ? '.xlsx,.xls,.csv' : '.pdf,.docx,.txt,.md,.html';
      const hint = isTable ? '支持 xlsx、xls、csv 格式，单个文件不超过 50MB' : '支持 pdf、docx、txt、md 格式，单个文件不超过 50MB';
      body = `${importSteps}
        <div class="upload-zone" data-action="import-pick" role="button" tabindex="0">
          ${icon('upload', 34).replace('class="ico"', 'class="ico upload-ico"')}
          <div class="upload-zone-title">点击或拖拽文件到此处上传</div>
          <div class="hint" style="margin-top:4px">${hint}</div>
          <div style="margin-top:12px;display:flex;gap:8px;justify-content:center">
            <button class="btn btn-default btn-sm" type="button" data-action="import-pick">选择文件</button>
            <button class="btn btn-text btn-sm" type="button" data-action="import-example">使用示例文件</button>
          </div>
        </div>
        <input type="file" id="import-file-input" multiple accept="${accept}" data-change="import-file" style="display:none">
        ${importFileListHTML()}`;
    } else {
      const labelMap = { yuque: '语雀文档链接', dingtalk: '钉钉文档链接', cdps: 'CDPS 数据源 ID' };
      body = `${importSteps}
        <div>
          <div style="font-size:13px;color:var(--sub);margin-bottom:7px">${labelMap[s.source]}</div>
          <input class="input" id="import-link-input" placeholder="${s.source === 'cdps' ? '请输入 CDPS 数据源 ID' : '请粘贴文档链接'}" value="${esc(s.link)}">
          <div class="hint" style="margin-top:8px">演示环境将模拟文档拉取与解析流程，不会发起真实请求。</div>
          <button class="btn btn-default btn-sm" type="button" data-action="import-example" style="margin-top:12px">获取文档</button>
        </div>
        ${importFileListHTML()}`;
    }
  }

  const footer = s.step === 1
    ? modalFooter(`<div class="mr-auto"><button class="btn btn-default btn-sm" type="button" data-action="soon" data-msg="API 接入文档即将上线">API</button></div>${closeFooter()}<button class="btn btn-primary" type="button" data-action="import-next">下一步</button>`)
    : modalFooter(`${closeFooter()}<button class="btn btn-default" type="button" data-action="import-prev">上一步</button><button class="btn btn-primary" type="button" data-action="import-finish" ${s.files.some((f) => f.status === 'done') ? '' : 'disabled'}>导入完成</button>`);

  return modalShell({
    header: modalHeader('导入数据', `知识库ID: ${KB_ID}`),
    body,
    footer
  });
}

function importFileListHTML() {
  if (!importState.files.length) return '<div class="hint" style="margin-top:14px">支持一次选择多个文档，解析完成的文档可预览分段结果。</div>';
  return `<div class="import-file-list">
    ${importState.files.map((f) => `<div class="import-file-row">
      ${icon('file', 15)}
      <span class="file-name" title="${esc(f.name)}">${esc(f.name)}</span>
      <span class="file-size">${esc(f.size)}</span>
      ${f.status === 'done'
        ? `<span class="status"><span class="status-dot"></span>已解析</span><button class="action-link" type="button" data-action="import-preview" data-name="${esc(f.name)}">分段预览</button>`
        : `<span class="status parsing"><span class="spinner"></span>解析中</span>`}
      <button class="icon-btn" type="button" style="width:24px;height:24px" data-action="import-remove" data-id="${f.id}" aria-label="移除">${icon('close', 12)}</button>
    </div>`).join('')}
  </div>`;
}

function setImportType(value) {
  importState.type = value;
  renderModal();
}

function setImportSource(value) {
  importState.source = value;
  importState.files = [];
  renderModal();
}

function importNext() {
  const link = $('#import-link-input');
  if (link) importState.link = link.value;
  importState.step = 2;
  renderModal();
}

function importPrev() {
  importState.step = 1;
  renderModal();
}

function importExample() {
  const isTable = importState.type === 'table';
  let name = '';
  if (importState.source === 'local') {
    name = isTable ? '星辰跨境_商品数据表.xlsx' : '跨境商品库存说明.docx';
  } else {
    const linkInput = $('#import-link-input');
    if (linkInput) importState.link = linkInput.value;
    const base = { yuque: '语雀文档_知识库说明', dingtalk: '钉钉文档_客服规范', cdps: 'CDPS数据_订单明细' }[importState.source];
    name = isTable ? `${base}.xlsx` : `${base}.pdf`;
  }
  addImportFile(name, isTable ? '246.8KB' : '386.2KB');
}

function addImportFile(name, size) {
  const file = { id: uid('imp'), name, size, status: 'parsing' };
  importState.files.push(file);
  renderModal();
  setTimeout(() => {
    const target = importState.files.find((f) => f.id === file.id);
    if (!target) return;
    target.status = 'done';
    const top = state.modalStack[state.modalStack.length - 1];
    if (top && top.type === 'import') renderModal();
  }, 1600);
}

function handleImportFileInput(input) {
  const list = Array.from(input.files || []);
  if (!list.length) return;
  list.forEach((f) => addImportFile(f.name, fmtSize(f.size)));
  input.value = '';
}

function removeImportFile(id) {
  importState.files = importState.files.filter((f) => f.id !== id);
  renderModal();
}

function finishImport() {
  const done = importState.files.filter((f) => f.status === 'done');
  if (!done.length) { toast('请先上传并解析文档', 'error'); return; }
  const context = importState.context;
  const belongsToKb = context === 'detail' && !!state.kb;
  const category = context === 'data' ? state.dataView.category : '默认类目';
  const source = SOURCE_LABELS[importState.source] || '本地导入';
  const stamp = nowStr();
  let added = 0;
  done.forEach((f) => {
    const extMatch = f.name.match(/\.([^.]+)$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : (importState.type === 'table' ? 'xlsx' : 'pdf');
    state.files.unshift({
      id: uid('f'),
      name: f.name,
      ext,
      size: f.size,
      status: 'done',
      category,
      source,
      uploadAt: stamp,
      kbAt: stamp,
      tags: [],
      inKb: belongsToKb,
      ...(belongsToKb ? { kbStatus: 'done' } : {})
    });
    added += 1;
  });
  if (belongsToKb) {
    syncKbMeta();
    state.detailFilter.page = 1;
  }
  closeTopModal();
  if (context === 'data') {
    state.dataView.page = 1;
    if (state.categories.includes(category)) state.dataView.category = category;
  }
  rerender();
  if (state.route.name === 'chunks') {
    const file = findFile(state.route.fileId);
    if (!file) state.route.fileId = (kbFiles()[0] || {}).id || null;
    renderRoute(false);
  }
  toast(`成功导入 ${added} 个文档`);
}

/* ---------------- 分段预览（参考交互） ---------------- */
function previewModalHTML(props) {
  const steps = `<div class="import-steps" style="margin-bottom:18px">
    <div class="import-step done"><span class="step-circle">${icon('check', 12)}</span>上传</div>
    <div class="import-step-line"></div>
    <div class="import-step active"><span class="step-circle">2</span>分段&清洗</div>
    <div class="import-step-line"></div>
    <div class="import-step"><span class="step-circle">3</span>数据处理</div>
  </div>`;
  return modalShell({
    header: modalHeader('分段预览', esc(props.name || '文档')),
    body: `${steps}
      <div class="preview-seg">
        <div class="preview-seg-title">分段1：</div>
        <div class="preview-box">开店授权书0312.docx:委托方授权代表（盖章+签字）：受托方授权代表（盖章+签字）：日期：202 年 月 日</div>
        <div class="preview-meta"><span>Tokens: <b>72</b></span><span>字数: <b>168</b></span></div>
      </div>
      <div class="preview-seg" style="margin-bottom:0">
        <div class="preview-seg-title">分段2：</div>
        <div class="preview-box">开店授权书0312.docx:开店授权书</div>
        <div class="preview-meta"><span>Tokens: <b>19</b></span><span>字数: <b>21</b></span></div>
      </div>`
  }, { width: 'modal-lg' });
}

/* ============================================================
 * 命中测试 / 数据解析 / 类目 / 文件详情
 * ============================================================ */
function hitTestModalHTML() {
  return modalShell({
    header: modalHeader('命中测试'),
    body: `<div class="hit-input-row">
        <input class="input" id="hit-question" placeholder="输入问题，例如：库存不足怎么办？" data-enter="hit-run" style="flex:1">
        <button class="btn btn-primary" type="button" data-action="hit-run">开始测试</button>
      </div>
      <div id="hit-results"><div class="hint" style="margin-top:16px">输入问题后点击「开始测试」，将展示知识库召回的知识片段与相似度得分。</div></div>`,
    footer: modalFooter(`<button class="btn btn-default" type="button" data-action="close-modal">关闭</button>`)
  }, { width: 'modal-lg' });
}

function runHitTest() {
  const question = ($('#hit-question')?.value || '').trim();
  if (!question) { toast('请输入测试问题', 'error'); return; }
  const box = $('#hit-results');
  if (!box) return;
  const sourceFile = findFile(state.route.fileId) || kbFiles()[0];
  if (!sourceFile) {
    box.innerHTML = emptyState('暂无可检索的数据', '请先在知识库中导入并完成文件解析');
    return;
  }
  box.innerHTML = `<div class="hint" style="margin-top:16px;display:flex;align-items:center;gap:8px"><span class="spinner"></span>正在检索知识库…</div>`;
  clearTimeout(hitTimer);
  hitTimer = setTimeout(() => {
    const file = sourceFile;
    const chunks = getChunks(file.id).slice(0, 3);
    const scores = ['0.92', '0.81', '0.67'];
    const el = $('#hit-results');
    if (!el) return;
    el.innerHTML = `<div class="hit-results">
      <div class="hint">共召回 ${chunks.length} 条知识片段，耗时 32ms（模拟）</div>
      ${chunks.map((c, i) => `<div class="hit-card">
        <div class="hit-card-head">
          <span>${esc(file.name)} · 切片${String(i).padStart(2, '0')}</span>
          <span class="hit-score">相似度 ${scores[i]}</span>
        </div>
        <div class="hit-content">${esc(c.content)}</div>
      </div>`).join('')}
    </div>`;
  }, 650);
}

const parseSettings = { ocr: true, pdfTable: true, image: false, headerFilter: true };

function parseSettingsModalHTML() {
  const rows = [
    ['ocr', 'OCR 文字识别', '对扫描版 PDF 与图片进行文字识别'],
    ['pdfTable', '表格内容解析', '自动识别 PDF / Word 中的表格结构'],
    ['image', '图片内容抽取', '抽取文档中的图片并写入切片内容'],
    ['headerFilter', '页眉页脚过滤', '自动过滤重复的页眉、页脚内容']
  ];
  return modalShell({
    header: modalHeader('数据解析设置', '设置仅对后续新导入的文件生效'),
    body: `<div style="max-width:520px">
      ${rows.map(([key, label, desc]) => `<div class="switch-row" style="align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--divider)">
        <div>
          <div class="switch-row-label" style="color:var(--ink)">${label}</div>
          <div class="hint" style="margin-top:3px;padding-left:0">${desc}</div>
        </div>
        <label class="switch"><input type="checkbox" ${parseSettings[key] ? 'checked' : ''} data-change="parse-toggle" data-key="${key}"><span class="track"></span></label>
      </div>`).join('')}
    </div>`,
    footer: modalFooter(`${closeFooter()}<button class="btn btn-primary" type="button" data-action="parse-save">保存</button>`)
  });
}

function saveParseSettings() {
  closeTopModal();
  toast('数据解析设置已保存');
}

function categoryAddModalHTML() {
  return modalShell({
    header: modalHeader('新增类目'),
    body: `<div style="font-size:13px;color:var(--sub);margin-bottom:7px"><span class="req">*</span>类目名称</div>
      <input class="input" id="cat-name-input" maxlength="20" placeholder="请输入类目名称" data-enter="cat-add-save">`,
    footer: modalFooter(`${closeFooter()}<button class="btn btn-primary" type="button" data-action="cat-add-save">确定</button>`)
  }, { width: 'modal-sm' });
}

function categoryManageModalHTML() {
  return modalShell({
    header: modalHeader('类目管理'),
    body: `<div>
      ${state.categories.map((c) => `<div style="display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid var(--divider)">
        ${icon('folder', 15)}
        <span style="flex:1">${esc(c)}</span>
        <span class="hint">${categoryFiles(c).length} 个文件</span>
        ${c === '默认类目' ? '<span class="hint">默认</span>' : `<button class="action-link danger" type="button" data-action="cat-del" data-value="${esc(c)}">删除</button>`}
      </div>`).join('')}
      <div class="hint" style="margin-top:12px">默认类目不可删除；类目下仍有文件时不可删除。</div>
    </div>`,
    footer: modalFooter(`<div class="mr-auto"><button class="btn btn-default btn-sm" type="button" data-action="data-cat-add">${icon('plus', 13)}新增类目</button></div><button class="btn btn-default" type="button" data-action="close-modal">关闭</button>`)
  }, { width: 'modal-sm' });
}

function fileDetailModalHTML(props) {
  const f = findFile(props.fileId);
  if (!f) return '';
  return modalShell({
    header: modalHeader('文件详情'),
    body: `<div class="detail-grid">
      <div class="k">文件名称</div><div class="v">${esc(f.name)}</div>
      <div class="k">文件格式</div><div class="v" style="text-transform:uppercase">${f.ext}</div>
      <div class="k">文件大小</div><div class="v">${f.size}</div>
      <div class="k">解析状态</div><div class="v">${statusHTML(f.status)}</div>
      ${f.inKb ? `<div class="k">知识库索引</div><div class="v">${statusHTML(kbStatusOf(f))}</div>` : ''}
      <div class="k">数据来源</div><div class="v">${f.source}</div>
      <div class="k">所属类目</div><div class="v">${esc(f.category)}</div>
      <div class="k">上传时间</div><div class="v">${esc(f.uploadAt)}</div>
      <div class="k">导入时间</div><div class="v">${esc(f.kbAt)}</div>
      <div class="k">标签</div><div class="v">${f.tags.length ? f.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join(' ') : '<span class="hint">暂无标签</span>'}</div>
    </div>`,
    footer: modalFooter(`<button class="btn btn-default" type="button" data-action="close-modal">关闭</button>${f.inKb ? `<button class="btn btn-primary" type="button" data-action="detail-view-chunks" data-id="${f.id}">查看切片</button>` : ''}`)
  });
}

/* ============================================================
 * 输入 / 变更事件
 * ============================================================ */
function handleInput(kind, t) {
  if (kind === 'kb-search') {
    state.kbQuery = t.value;
    updateKbRows();
    return;
  }
  if (kind === 'wz-field') {
    if (!state.wizard) return;
    const key = t.dataset.key;
    state.wizard[key] = t.value;
    const counter = key === 'name' ? $('#wz-name-count') : key === 'desc' ? $('#wz-desc-count') : null;
    if (counter) counter.textContent = t.value.length;
    t.classList.remove('error');
    return;
  }
  if (kind === 'wz-range') {
    if (!state.wizard) return;
    const key = t.dataset.key;
    const min = Number(t.min);
    const max = Number(t.max);
    let v = Number(t.value);
    if (!Number.isFinite(v)) return;
    v = Math.min(max, Math.max(min, v));
    state.wizard[key] = v;
    const num = document.querySelector(`[data-input="wz-number"][data-key="${key}"]`);
    if (num) num.value = key === 'threshold' ? v.toFixed(2) : String(Math.round(v));
    t.style.setProperty('--fill', clampPct(v, min, max) + '%');
    return;
  }
  if (kind === 'wz-number') {
    if (!state.wizard) return;
    const key = t.dataset.key;
    const config = { threshold: [0.01, 1], maxLen: [10, 6000], overlap: [0, 1024] }[key];
    if (!config) return;
    let v = key === 'threshold' ? parseFloat(t.value) : parseInt(t.value, 10);
    if (!Number.isFinite(v)) return;
    v = Math.min(config[1], Math.max(config[0], v));
    state.wizard[key] = v;
    const range = document.querySelector(`[data-input="wz-range"][data-key="${key}"]`);
    if (range) {
      range.value = String(v);
      range.style.setProperty('--fill', clampPct(v, config[0], config[1]) + '%');
    }
    return;
  }
  if (kind === 'chunk-search') {
    state.chunkQuery.keyword = t.value;
    state.chunkQuery.page = 1;
    clearTimeout(chunkSearchTimer);
    chunkSearchTimer = setTimeout(updateChunkResults, 220);
    return;
  }
  if (kind === 'chunk-edit-len') {
    const count = $('#chunk-edit-count');
    if (count) count.textContent = String(t.value.length);
    return;
  }
  if (kind === 'editkb-len') {
    const count = t.id === 'editkb-name' ? $('#editkb-name-count') : $('#editkb-desc-count');
    if (count) count.textContent = String(t.value.length);
  }
}

function refreshWizardSelectionUI() {
  if (!state.wizard) return;
  const list = $('#wz-selected-list');
  const count = $('#wz-selected-count');
  if (list) list.innerHTML = selectedFilesHTML();
  if (count) count.textContent = String(state.wizard.selectedFileIds.length);
  syncWizardSelectAll();
}

function handleChange(change, t) {
  switch (change) {
    case 'wz-tab':
      if (state.wizard) { state.wizard.tab = t.value; rerender(); }
      break;
    case 'wz-file': {
      if (!state.wizard) return;
      const id = t.dataset.id;
      if (t.checked) {
        if (state.wizard.selectedFileIds.length >= 50) {
          t.checked = false;
          toast('最多选择 50 个文档', 'error');
          return;
        }
        if (!state.wizard.selectedFileIds.includes(id)) state.wizard.selectedFileIds.push(id);
      } else {
        state.wizard.selectedFileIds = state.wizard.selectedFileIds.filter((x) => x !== id);
      }
      refreshWizardSelectionUI();
      break;
    }
    case 'wz-select-all': {
      if (!state.wizard) return;
      const selectable = state.files.filter((f) => kbStatusOf(f) === 'done').map((f) => f.id);
      state.wizard.selectedFileIds = t.checked
        ? Array.from(new Set([...state.wizard.selectedFileIds, ...selectable])).slice(0, 50)
        : [];
      rerender();
      break;
    }
    case 'wz-switch':
      if (!state.wizard) return;
      if (t.dataset.key === 'rewrite') state.wizard.rewrite = t.checked;
      else state.wizard.switches[t.dataset.key] = t.checked;
      break;
    case 'wz-vector':
      if (state.wizard) state.wizard.vectorStore = t.value;
      break;
    case 'wz-rank':
      if (state.wizard) state.wizard.rank = t.value;
      break;
    case 'chunk-toggle': {
      const chunk = findChunkById(t.dataset.id);
      if (!chunk) return;
      chunk.enabled = t.checked;
      const card = t.closest('.chunk-card');
      const content = card?.querySelector('.chunk-content');
      if (content) content.style.opacity = chunk.enabled ? '' : '.55';
      toast(chunk.enabled ? '已启用该切片' : '已禁用该切片', 'info');
      break;
    }
    case 'detail-select': {
      if (t.checked) state.detailSelected.add(t.dataset.id);
      else state.detailSelected.delete(t.dataset.id);
      rerender();
      break;
    }
    case 'detail-select-all': {
      detailSelectableRows().forEach((f) => t.checked ? state.detailSelected.add(f.id) : state.detailSelected.delete(f.id));
      rerender();
      break;
    }
    case 'data-select': {
      if (t.checked) state.dataView.selected.add(t.dataset.id);
      else state.dataView.selected.delete(t.dataset.id);
      rerender();
      break;
    }
    case 'data-select-all': {
      const page = state.dataView.page;
      const rows = filteredDataFiles().slice((page - 1) * state.dataView.pageSize, page * state.dataView.pageSize);
      rows.forEach((f) => t.checked ? state.dataView.selected.add(f.id) : state.dataView.selected.delete(f.id));
      rerender();
      break;
    }
    case 'data-page-size':
      state.dataView.pageSize = Number(t.value) || 10;
      state.dataView.page = 1;
      rerender();
      break;
    case 'import-file':
      handleImportFileInput(t);
      break;
    case 'parse-toggle':
      parseSettings[t.dataset.key] = t.checked;
      break;
    default:
      break;
  }
}

/* ============================================================
 * 初始化
 * ============================================================ */
function init() {
  document.body.classList.add('shell');
  const modalRoot = $('#modal-root');
  modalRoot.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) closeTopModal();
  });
  const prevent = (e) => {
    if (e.target.closest('.upload-zone')) e.preventDefault();
  };
  document.addEventListener('dragover', prevent);
  document.addEventListener('drop', (e) => {
    const zone = e.target.closest('.upload-zone');
    if (!zone) return;
    e.preventDefault();
    const files = Array.from(e.dataTransfer?.files || []);
    files.forEach((f) => addImportFile(f.name, fmtSize(f.size)));
  });
  if (!location.hash || !location.hash.startsWith('#/')) {
    history.replaceState(null, '', '#/knowledge');
  }
  state.route = parseRoute();
  if (state.route.name === 'wizard' && !state.wizard) state.wizard = newWizard();
  renderRoute(true);
  // 模拟知识库索引构建完成：初始处于「解析中」的文件稍后自动完成
  setTimeout(() => {
    let changed = false;
    state.files.forEach((f) => {
      if (f.inKb && f.kbStatus === 'parsing') {
        f.kbStatus = 'done';
        changed = true;
      }
    });
    if (!changed) return;
    if (state.route.name === 'detail') {
      rerender();
    } else if (state.route.name === 'wizard' && state.wizard?.step === 2 && !state.modalStack.length) {
      const active = document.activeElement;
      const editing = active && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);
      if (!editing) rerender();
    }
  }, 6000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
