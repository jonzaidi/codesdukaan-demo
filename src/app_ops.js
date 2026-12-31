/* =============================================================================
   CodesDukaan demo · Operations dashboard (admin)
   -----------------------------------------------------------------------------
   MOCK DATA — the single seam between this dashboard and a real backend.
   Everything below the OPS_ENDPOINTS comment is static, realistic mock JSON.
   To wire a real API, swap the selectors at the bottom of this file for
   fetch() calls against OPS_ENDPOINTS — rendering code stays unchanged.
   ============================================================================= */
const OPS_ENDPOINTS = {
  overview: '/api/ops/overview',
  orders:   '/api/ops/orders',
  inventory:'/api/ops/inventory',
  payments: '/api/ops/payments',
};

const OPS_STAGES = [
  {id:'pending',  label:'Pending',     color:'#8F8F8F'},
  {id:'packed',   label:'Packed',      color:'#C478FF'},
  {id:'transit',  label:'In Transit',  color:'#B054F0'},
  {id:'delivered',label:'Delivered',   color:'#4ADE80'},
  {id:'rto',      label:'RTO',         color:'#FBBF24'},
  {id:'failed',   label:'Failed',      color:'#FB7185'},
];

const OPS_MOCK = {
  /* stores listed in the sidebar switcher */
  stores: [
    {id:'cdpk', name:'CodesDukaan PK',  tag:'Live',    region:'PK · Karachi'},
    {id:'cdi',  name:'CodesDukaan Intl',tag:'Sandbox', region:'US · Europe'},
  ],
  /* per-range KPI totals */
  summary: {
    today: {net:184210,  marginPct:41.2, delta:6.8,  orders:47,   ordersDelta:11.2, slaBreach:3,  codPct:72, codRtoRisk:5.6, lowStock:7},
    '7d':  {net:1084200, marginPct:39.4, delta:12.8, orders:284,  ordersDelta:4.2,  slaBreach:9,  codPct:68, codRtoRisk:4.8, lowStock:7},
    '30d': {net:3853000, marginPct:38.1, delta:18.3, orders:1024, ordersDelta:9.6,  slaBreach:22, codPct:71, codRtoRisk:4.1, lowStock:7},
  },
  /* last 30 days of net revenue vs gross profit (PKR) — newest last */
  daily: [
    {r:121400, p:47200}, {r:138200, p:53900}, {r:97600,  p:39300}, {r:154800, p:61600},
    {r:132500, p:51200}, {r:118900, p:46500}, {r:142300, p:56800}, {r:89700,  p:35400},
    {r:143100, p:57900}, {r:167900, p:66800}, {r:98400,  p:39800}, {r:123600, p:49100},
    {r:141900, p:57200}, {r:152200, p:60400}, {r:132700, p:52600}, {r:149600, p:59300},
    {r:118400, p:47200}, {r:96900,  p:38900}, {r:138800, p:55100}, {r:166300, p:66100},
    {r:121800, p:48600}, {r:156100, p:62400}, {r:134500, p:53300}, {r:149200, p:59900},
    {r:128700, p:51800}, {r:152900, p:61200}, {r:178600, p:71800}, {r:146300, p:58600},
    {r:169800, p:68200}, {r:92200,  p:36900},
  ],
  /* today — hourly net revenue vs gross profit (PKR) */
  hourly: [
    {h:0,  r:900,   p:370},  {h:1,  r:600,   p:240},  {h:2,  r:700,   p:280},  {h:3,  r:500,   p:200},
    {h:4,  r:600,   p:240},  {h:5,  r:900,   p:350},  {h:6,  r:1200,  p:490},  {h:7,  r:1800,  p:740},
    {h:8,  r:2600,  p:1060}, {h:9,  r:3400,  p:1390}, {h:10, r:4200,  p:1720}, {h:11, r:4900,  p:2010},
    {h:12, r:5700,  p:2330}, {h:13, r:6300,  p:2585}, {h:14, r:6900,  p:2830}, {h:15, r:8100,  p:3320},
    {h:16, r:8600,  p:3530}, {h:17, r:8300,  p:3410}, {h:18, r:7400,  p:3040}, {h:19, r:6100,  p:2500},
    {h:20, r:4200,  p:1720}, {h:21, r:2300,  p:940},  {h:22, r:1400,  p:570},  {h:23, r:700,   p:290},
  ],
  /* order pipeline — counts of orders by stage, per range */
  pipeline: {
    today: [{id:'pending', n:14}, {id:'packed', n:9},  {id:'transit', n:22}, {id:'delivered', n:61}, {id:'rto', n:3}, {id:'failed', n:2}],
    '7d':  [{id:'pending', n:34}, {id:'packed', n:28}, {id:'transit', n:41}, {id:'delivered', n:126}, {id:'rto', n:8}, {id:'failed', n:4}],
    '30d': [{id:'pending', n:118},{id:'packed', n:96}, {id:'transit', n:142}, {id:'delivered', n:512}, {id:'rto', n:31},{id:'failed', n:18}],
  },
  /* live orders & COD queue — newest first */
  orders: [
    {id:'CD-2026-1187', name:'Ayesha Noor',   city:'Karachi',    items:2, total:6750,  pay:'COD',     method:'COD',       status:'unverified', hours:2},
    {id:'CD-2026-1186', name:'Bilal Ahmed',   city:'Lahore',     items:1, total:3100,  pay:'COD',     method:'COD',       status:'unverified', hours:5},
    {id:'CD-2026-1185', name:'Sara Ali',      city:'Karachi',    items:1, total:5200,  pay:'Prepaid', method:'JazzCash',  status:'ready',      hours:4},
    {id:'CD-2026-1184', name:'Hina Tariq',    city:'Islamabad',  items:3, total:12940, pay:'Prepaid', method:'Wallet',    status:'packed',     hours:9},
    {id:'CD-2026-1183', name:'Kamran Zia',    city:'Quetta',     items:1, total:1850,  pay:'COD',     method:'COD',       status:'unverified', hours:27},
    {id:'CD-2026-1182', name:'Meher Fatima',  city:'Peshawar',   items:2, total:10400, pay:'Prepaid', method:'EasyPaisa', status:'transit',    hours:14},
    {id:'CD-2026-1180', name:'Omar Farooq',   city:'Karachi',    items:1, total:6300,  pay:'Prepaid', method:'JazzCash',  status:'delivered',  hours:30},
    {id:'CD-2026-1179', name:'Zainab Riaz',   city:'Multan',     items:2, total:9250,  pay:'COD',     method:'COD',       status:'ready',      hours:11},
    {id:'CD-2026-1178', name:'Hammad Iqbal',  city:'Faisalabad', items:1, total:2700,  pay:'Prepaid', method:'JazzCash',  status:'failed',     hours:3},
    {id:'CD-2026-1177', name:'Nida Hassan',   city:'Multan',     items:1, total:4450,  pay:'COD',     method:'COD',       status:'unverified', hours:34},
    {id:'CD-2026-1176', name:'Bilal Qureshi', city:'Hyderabad',  items:3, total:14900, pay:'Prepaid', method:'Wallet',    status:'delivered',  hours:52},
    {id:'CD-2026-1175', name:'Areeba Malik',  city:'Karachi',    items:1, total:3100,  pay:'COD',     method:'COD',       status:'ready',      hours:7},
    {id:'CD-2026-1174', name:'Fahad Mehmood', city:'Sukkur',     items:1, total:2250,  pay:'Prepaid', method:'EasyPaisa', status:'rto',        hours:40},
    {id:'CD-2026-1173', name:'Aliza Shah',    city:'Karachi',    items:2, total:7500,  pay:'Prepaid', method:'EasyPaisa', status:'ready',      hours:26},
  ],
  /* inventory restock watchlist — lowest days-of-cover first */
  watchlist: [
    {name:'Xbox — USA',        variant:'USD 10', sku:'XB-US-10',  stock:0, burn:2.0, threshold:10, lastRestock:'2026-11-26'},
    {name:'iTunes — USA',      variant:'USD 15', sku:'IT-US-15',  stock:3, burn:1.1, threshold:10, lastRestock:'2026-12-08'},
    {name:'PUBG UC',           variant:'660',    sku:'PUBG-660',  stock:2, burn:3.1, threshold:10, lastRestock:'2026-11-30'},
    {name:'PlayStation — USA', variant:'USD 10', sku:'PS-US-10',  stock:4, burn:1.8, threshold:10, lastRestock:'2026-12-10'},
    {name:'Steam — USA',       variant:'USD 10', sku:'ST-US-10',  stock:6, burn:2.4, threshold:10, lastRestock:'2026-12-12'},
    {name:'Nintendo eShop',    variant:'USD 10', sku:'NS-US-10',  stock:5, burn:0.9, threshold:10, lastRestock:'2026-12-15'},
    {name:'Steam — Global',    variant:'USD 20', sku:'ST-GL-20',  stock:9, burn:1.3, threshold:10, lastRestock:'2026-12-16'},
  ],
  /* full inventory table — lowest cover first, healthy rows after */
  inventory: [
    {name:'Xbox — USA',        variant:'USD 10', sku:'XB-US-10',  avail:0,   total:38,  burn:2.0,   cover:0.0,  threshold:10, status:'out'},
    {name:'iTunes — USA',      variant:'USD 15', sku:'IT-US-15',  avail:3,   total:41,  burn:1.1,   cover:2.7,  threshold:10, status:'low'},
    {name:'PUBG UC',           variant:'660',    sku:'PUBG-660',  avail:2,   total:56,  burn:3.1,   cover:0.6,  threshold:10, status:'low'},
    {name:'PlayStation — USA', variant:'USD 10', sku:'PS-US-10',  avail:4,   total:30,  burn:1.8,   cover:2.2,  threshold:10, status:'low'},
    {name:'Steam — USA',       variant:'USD 10', sku:'ST-US-10',  avail:6,   total:44,  burn:2.4,   cover:2.5,  threshold:10, status:'low'},
    {name:'Nintendo eShop',    variant:'USD 10', sku:'NS-US-10',  avail:5,   total:26,  burn:0.9,   cover:5.6,  threshold:10, status:'low'},
    {name:'Steam — Global',    variant:'USD 20', sku:'ST-GL-20',  avail:9,   total:37,  burn:1.3,   cover:6.9,  threshold:10, status:'low'},
    {name:'Minecraft — Premium', variant:'—',     sku:'MC-PREM',   avail:112, total:142, burn:0.4,   cover:280,  threshold:10, status:'ok'},
    {name:'Xbox — Global',     variant:'USD 50', sku:'XB-GL-50',  avail:28,  total:36,  burn:0.6,   cover:46.7, threshold:10, status:'ok'},
  ],
  /* payments section */
  payments: {
    methods: [
      {id:'cod',       name:'Cash on delivery', pct:68, amount:737300, count:118, rtoPct:4.8},
      {id:'jazzcash',  name:'JazzCash',         pct:21, amount:228000, count:61,  rtoPct:2.1},
      {id:'easypaisa', name:'EasyPaisa',        pct:7,  amount:76000,  count:19,  rtoPct:3.3},
      {id:'wallet',    name:'Wallet balance',   pct:4,  amount:43400,  count:21,  rtoPct:0.9},
    ],
    risk: {rtoPct:4.8, failedToday:4},
  },
};

/* ---------------- state (in-memory, like the rest of the admin) -------- */
const OPS_RANGE_LABELS = { today:'Today', '7d':'Last 7 days', '30d':'Last 30 days' };
const OPS_RANGE_CHIP = { today:'Today', '7d':'7D', '30d':'30D' };
let OPS_RANGE = (() => { try { return localStorage.getItem('cd-ops-range') || '7d'; } catch (e) { return '7d'; } })();
let OPS_STORE = (() => { try { return localStorage.getItem('cd-ops-store') || 'cdpk'; } catch (e) { return 'cdpk'; } })();
let OPS_PREVIEW = 'loaded';                                  /* loaded | loading | empty | error */
let OPS_ORD_FILTER = 'all';
let OPS_SEARCH = '';
let OPS_ORDERS = OPS_MOCK.orders.map(o => Object.assign({}, o));
let OPS_WATCH = OPS_MOCK.watchlist.map(w => Object.assign({}, w));
let OPS_INVENTORY = OPS_MOCK.inventory.map(w => Object.assign({}, w));
let OPS_REORDERED = {};
let OPS_NAV_OPEN = false;
let OPS_SB_COLLAPSED = (() => { try { return localStorage.getItem('cd-ops-sb-collapsed') === '1'; } catch (e) { return false; } })();
let OPS_TAB = 'overview';                                    /* active section (set by opsShell) */

/* ---- selectors — the seam where a real API swaps in (sync now) ---- */
function opsStore(){ return OPS_MOCK.stores.find(s => s.id === OPS_STORE) || OPS_MOCK.stores[0]; }
function opsSummary(){ return OPS_MOCK.summary[OPS_RANGE] || OPS_MOCK.summary['7d']; }
function opsSeries(){
  if (OPS_RANGE === 'today') {
    return OPS_MOCK.hourly.map(h => ({
      label: h.h === 0 ? '12a' : h.h < 12 ? h.h + 'a' : h.h === 12 ? '12p' : (h.h - 12) + 'p',
      rev: h.r, profit: h.p,
    }));
  }
  const days = OPS_MOCK.daily.slice(OPS_RANGE === '30d' ? 0 : -7);
  const n = days.length, today = Date.now();
  return days.map((d, i) => {
    const t = today - (n - 1 - i) * 86400000;
    return { label: new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), rev: d.r, profit: d.p };
  });
}
function opsPipeline(){ return OPS_MOCK.pipeline[OPS_RANGE] || OPS_MOCK.pipeline['7d']; }

/* ---- svg chart: daily net revenue vs gross profit ---- */
const OPS_COL_REV = '#B054F0';
const OPS_COL_PROFIT = '#4ADE80';

function opsCompact(n){
  const a = Math.abs(n);
  if (a >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return Math.round(n / 1e3) + 'k';
  return String(Math.round(n));
}

function opsChartSVG(series){
  if (!series.length) return '';
  const W = 560, H = 216, pad = { t: 14, r: 10, b: 30, l: 48 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const maxV = Math.max(1, ...series.map(s => Math.max(s.rev, s.profit)));
  const yMax = Math.ceil((maxV * 1.15) / 1000) * 1000;
  const n = series.length;
  const x = i => pad.l + (n === 1 ? iw / 2 : (iw * i) / (n - 1));
  const y = v => pad.t + ih - (v / yMax) * ih;
  const line = key => series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(s[key]).toFixed(1)}`).join(' ');
  const area = key => `M${x(0).toFixed(1)},${y(0).toFixed(1)} ` + series.map((s, i) => `L${x(i).toFixed(1)},${y(s[key]).toFixed(1)}`).join(' ') + ` L${x(n - 1).toFixed(1)},${y(0).toFixed(1)} Z`;
  const stride = Math.max(1, Math.ceil(n / 5));
  const grid = [0.25, 0.5, 0.75, 1].map(f => {
    const gy = pad.t + ih - f * ih;
    return `<line x1="${pad.l}" y1="${gy.toFixed(1)}" x2="${W - pad.r}" y2="${gy.toFixed(1)}" class="opx-grid"/><text x="${pad.l - 8}" y="${(gy + 3.5).toFixed(1)}" class="opx-ylab" text-anchor="end">${opsCompact(yMax * f)}</text>`;
  }).join('');
  const labels = series.map((s, i) => (i % stride === 0 || i === n - 1) ? `<text x="${x(i).toFixed(1)}" y="${H - 8}" class="opx-xlab" text-anchor="middle">${esc(String(s.label))}</text>` : '').join('');
  const last = series[n - 1];
  return `<svg class="opx-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Net revenue vs gross profit" preserveAspectRatio="xMidYMid meet">
    ${grid}
    <path d="${area('profit')}" fill="${OPS_COL_PROFIT}" opacity="0.10"/>
    <path d="${area('rev')}" fill="${OPS_COL_REV}" opacity="0.10"/>
    <path d="${line('profit')}" fill="none" stroke="${OPS_COL_PROFIT}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${line('rev')}" fill="none" stroke="${OPS_COL_REV}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(n - 1).toFixed(1)}" cy="${y(last.rev).toFixed(1)}" r="3.4" fill="${OPS_COL_REV}"/>
    <circle cx="${x(n - 1).toFixed(1)}" cy="${y(last.profit).toFixed(1)}" r="3" fill="${OPS_COL_PROFIT}"/>
    ${labels}
  </svg>`;
}

function opsDeltaHTML(v, label){
  const up = v >= 0;
  const cls = up ? 'ops-pill ops-pill-up' : 'ops-pill ops-pill-down';
  return `<span class="${cls}">${up ? '▲' : '▼'} ${Math.abs(v).toFixed(1)}%${label ? ` <span class="ops-pill-sub">${label}</span>` : ''}</span>`;
}

function opsSyncDot(state){
  const cls = state === 'error' ? 'ops-sync-err' : 'ops-sync-ok';
  const lbl = state === 'error' ? 'Offline · retry connection' : 'Live · synced 2 min ago';
  return `<span class="ops-sync ${cls}"><span class="ops-sync-dot"></span><span class="ops-sync-txt">${lbl}</span></span>`;
}

/* ---- skeletons ---- */
function opsSkeletonKPI(){
  return `<div class="ops-kpi ops-skeleton"><div class="ops-sk opx-sk-label"></div><div class="ops-sk opx-sk-value"></div><div class="ops-sk opx-sk-pill"></div></div>`;
}
function opsSkeletonRows(n){
  return Array.from({ length: n }, () => `<tr><td><div class="ops-sk opx-sk-cell"></div></td><td><div class="ops-sk opx-sk-cell"></div><td class="ops-r"><div class="ops-sk opx-sk-cell" style="width:64%"></div></td><td><div class="ops-sk opx-sk-cell" style="width:88%"></div></td></tr>`).join('');
}
function opsSkeleton(){
  return `<div class="ops-skeleton-wrap" aria-hidden="true">
    <div class="ops-kpi-grid">${Array.from({ length: 4 }, opsSkeletonKPI).join('')}</div>
    <div class="ops-mid">
      <div class="ops-card ops-skeleton"><div class="ops-sk opx-sk-head"></div><div class="ops-sk opx-sk-chart"></div></div>
      <div class="ops-card ops-skeleton"><div class="ops-sk opx-sk-head"></div><div class="ops-sk opx-sk-stack"></div>
        ${[1,2,3,4,5,6].map(() => `<div class="ops-sk opx-sk-row"></div>`).join('')}</div>
    </div>
    <div class="ops-bottom">
      <div class="ops-card ops-skeleton"><div class="ops-sk opx-sk-head"></div>
        <table class="ops-table"><thead><tr><th></th><th></th><th></th><th></th></tr></thead><tbody>${opsSkeletonRows(6)}</tbody></table></div>
      <div class="ops-card ops-skeleton"><div class="ops-sk opx-sk-head"></div>
        ${[1,2,3,4,5,6].map(() => `<div class="ops-sk opx-sk-watch"></div>`).join('')}</div>
    </div>
  </div>`;
}

/* ---- KPI strip ---- */
function opsKPIStrip(sum){
  if (OPS_PREVIEW === 'empty') {
    return `<div class="ops-kpi-grid">${[
      ['NET REVENUE & GROSS MARGIN', 'PKR 0'], ['ORDERS & DISPATCH SLA', '0'],
      ['COD VS PREPAID SHARE', '0%'], ['LOW-STOCK SKUS', '0'],
    ].map(([l, v]) => `<div class="ops-kpi"><div class="ops-kpi-top"><span class="ops-kpi-label">${l}</span></div><div class="ops-kpi-value">${v}</div></div>`).join('')}</div>`;
  }
  const marginPill = `<span class="ops-pill ops-pill-neutral">GM ${sum.marginPct.toFixed(1)}%</span>`;
  const delta = opsDeltaHTML(sum.delta, 'vs prior');
  return `<div class="ops-kpi-grid">
    <div class="ops-kpi">
      <div class="ops-kpi-top"><span class="ops-kpi-label">Net revenue &amp; gross margin</span><span class="ops-kpi-ico">${IC('coins',17)}</span></div>
      <div class="ops-kpi-value">${fmtPKR(sum.net)}</div>
      <div class="ops-kpi-foot">${delta}${marginPill}</div>
    </div>
    <div class="ops-kpi">
      <div class="ops-kpi-top"><span class="ops-kpi-label">Orders &amp; dispatch SLA</span><span class="ops-kpi-ico">${IC('cart',17)}</span></div>
      <div class="ops-kpi-value">${fmtNum(sum.orders)}</div>
      <div class="ops-kpi-foot"><span class="ops-pill ops-pill-risk">${sum.slaBreach} breaching 24h SLA</span>${opsDeltaHTML(sum.ordersDelta, 'vs prior')}</div>
    </div>
    <div class="ops-kpi">
      <div class="ops-kpi-top"><span class="ops-kpi-label">COD vs prepaid share</span><span class="ops-kpi-ico">${IC('wallet',17)}</span></div>
      <div class="ops-kpi-value">${sum.codPct}% <span class="ops-kpi-value-sub">COD</span></div>
      <div class="ops-kpi-foot"><span class="ops-pill ops-pill-neutral">${100 - sum.codPct}% prepaid</span><span class="ops-pill ops-pill-risk">RTO risk ${sum.codRtoRisk.toFixed(1)}%</span></div>
    </div>
    <div class="ops-kpi">
      <div class="ops-kpi-top"><span class="ops-kpi-label">Low-stock SKUs</span><span class="ops-kpi-ico">${IC('package',17)}</span></div>
      <div class="ops-kpi-value">${sum.lowStock}</div>
      <div class="ops-kpi-foot"><a class="ops-kpi-link" href="#/admin?tab=inventory">${IC('arrowR',13)} View below reorder</a></div>
    </div>
  </div>`;
}

function opsChartEmpty(){
  return `<div class="ops-empty-body"><div class="ops-empty-ico">${IC('trend',26)}</div><b>No orders in this range</b><p>Net revenue and gross profit appear here once orders land.</p></div>`;
}

/* ---- chart row ---- */
function opsChartCard(){
  if (OPS_PREVIEW === 'empty') return `<div class="ops-card ops-chart-card">
    <div class="ops-card-head"><h3>Net revenue vs gross profit</h3><span class="ops-muted">${OPS_RANGE_LABELS[OPS_RANGE]}</span></div>${opsChartEmpty()}</div>`;
  const series = opsSeries();
  const totRev = series.reduce((a, s) => a + s.rev, 0);
  const totProfit = series.reduce((a, s) => a + s.profit, 0);
  return `<div class="ops-card ops-chart-card">
    <div class="ops-card-head">
      <div><h3>Net revenue vs gross profit</h3><span class="ops-muted">${OPS_RANGE_LABELS[OPS_RANGE]} · ${esc(opsStore().name)}</span></div>
      <div class="ops-legend">
        <span><i class="ops-dot" style="background:${OPS_COL_REV}"></i>Net revenue <b>${fmtPKR(totRev)}</b></span>
        <span><i class="ops-dot" style="background:${OPS_COL_PROFIT}"></i>Gross profit <b>${fmtPKR(totProfit)}</b></span>
      </div>
    </div>
    <div class="opx-chart-wrap">${opsChartSVG(series)}</div>
  </div>`;
}

function opsPipelineCard(){
  if (OPS_PREVIEW === 'empty') return `<div class="ops-card ops-pipe-card">
    <div class="ops-card-head"><h3>Order pipeline</h3><span class="ops-muted">${OPS_RANGE_LABELS[OPS_RANGE]}</span></div>${opsChartEmpty()}</div>`;
  const rows = opsPipeline().map(p => Object.assign({}, p, { meta: OPS_STAGES.find(s => s.id === p.id) }));
  const total = rows.reduce((a, r) => a + r.n, 0) || 1;
  return `<div class="ops-card ops-pipe-card">
    <div class="ops-card-head"><div><h3>Order pipeline</h3><span class="ops-muted">${fmtNum(total)} orders · ${OPS_RANGE_LABELS[OPS_RANGE].toLowerCase()}</span></div></div>
    <div class="ops-stack" role="img" aria-label="Order pipeline stacked bar">
      ${rows.map(r => r.n ? `<span class="ops-stack-seg" style="width:${(r.n / total * 100).toFixed(2)}%;background:${r.meta.color}" title="${r.meta.label}: ${r.n}"></span>` : '').join('')}
    </div>
    <div class="ops-pipe-rows">
      ${rows.map(r => `<div class="ops-pipe-row">
        <span class="ops-pipe-dot" style="background:${r.meta.color}"></span>
        <span class="ops-pipe-lbl">${r.meta.label}</span>
        ${r.id === 'rto' || r.id === 'failed' ? '<span class="ops-pipe-flag">risk</span>' : ''}
        <span class="ops-pipe-n">${fmtNum(r.n)}</span>
        <span class="ops-pipe-pct">${Math.round(r.n / total * 100)}%</span>
      </div>`).join('')}
    </div>
  </div>`;
}

/* ---- live orders & COD queue ---- */
const OPS_ORDER_FILTERS = [
  {id:'all',           label:'All'},
  {id:'codUnverified', label:'COD unverified'},
  {id:'readyToShip',   label:'Ready to ship'},
  {id:'paymentFailed', label:'Payment failed'},
];

function opsOrderFilter(f){
  switch (f) {
    case 'codUnverified': return o => o.pay === 'COD' && o.status === 'unverified';
    case 'readyToShip':   return o => ['ready', 'packed', 'transit'].includes(o.status);
    case 'paymentFailed': return o => o.status === 'failed';
    default:              return () => true;
  }
}

function opsStatusMeta(st){
  switch (st) {
    case 'unverified': return {label:'COD verification pending', cls:'chip-warn'};
    case 'ready':      return {label:'Ready to ship', cls:'chip-ok'};
    case 'packed':     return {label:'Packed', cls:'chip-info'};
    case 'transit':    return {label:'In transit', cls:'chip-violet'};
    case 'delivered':  return {label:'Delivered', cls:'chip-ok'};
    case 'failed':     return {label:'Payment failed', cls:'chip-danger'};
    case 'rto':        return {label:'RTO — return to origin', cls:'chip-warn'};
    default:           return {label:st, cls:'chip-meta'};
  }
}

function opsPaymentBadge(o){
  const cod = o.pay === 'COD';
  return `<span class="ops-badge ${cod ? 'ops-badge-cod' : 'ops-badge-prepaid'}">${cod ? 'COD' : 'Prepaid'} <span class="ops-badge-method">${esc(o.method)}</span></span>`;
}

function opsOrdersTable(){
  if (OPS_PREVIEW === 'empty') return `<div class="ops-empty-body" style="padding:26px 12px"><div class="ops-empty-ico">${IC('cart',26)}</div><b>No orders yet</b><p>Orders land here the moment customers place them.</p></div>`;
  const f = opsOrderFilter(OPS_ORD_FILTER);
  const filtered = OPS_ORDERS.filter(f);
  const search = OPS_SEARCH.trim().toLowerCase();
  const rows = filtered.filter(o => !search || o.id.toLowerCase().includes(search) || o.name.toLowerCase().includes(search) || o.city.toLowerCase().includes(search));
  return `<div class="ops-orders-filters" role="group" aria-label="Order filters">
    ${OPS_ORDER_FILTERS.map(x => `<a href="#/admin?tab=${OPS_TAB}&f=${x.id}" class="ops-chip ${OPS_ORD_FILTER === x.id ? 'ops-chip-on' : ''}" data-act="ops-filter" data-f="${x.id}">${x.label} <b>${OPS_ORDERS.filter(opsOrderFilter(x.id)).length}</b></a>`).join('')}
  </div>
  <div class="ops-search-row">
    <label class="ops-search">${IC('search',15)}<input id="ops-search-in" class="ops-search-in" type="search" placeholder="Search by ID, customer or city…" value="${esc(OPS_SEARCH)}" autocomplete="off"></label>
    <span class="ops-search-count">${rows.length} of ${filtered.length} shown</span>
  </div>
  <div class="ops-table-wrap">
    <table class="ops-table">
      <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th class="ops-r">Total</th><th>Payment</th><th>Fulfillment</th><th class="ops-r">Actions</th></tr></thead>
      <tbody>
        ${rows.length ? rows.map(o => {
          const meta = opsStatusMeta(o.status);
          const breach = o.hours > 24 && !['delivered', 'failed', 'rto'].includes(o.status);
          return `<tr data-oid="${o.id}" data-search="${esc((o.id + ' ' + o.name + ' ' + o.city + ' ' + o.pay + ' ' + o.method + ' ' + meta.label).toLowerCase())}">
            <td><span class="ops-oid">${o.id}</span><span class="ops-muted" style="display:block;font-size:12px">${o.hours}h ago · ${esc(o.city)}</span></td>
            <td><span class="ops-cust"><span class="ops-avatar">${esc(o.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase())}</span><span><b>${esc(o.name)}</b></span></span></td>
            <td><span class="ops-items">${fmtNum(o.items)} item${o.items === 1 ? '' : 's'}</span></td>
            <td class="ops-r"><b class="ops-num">${fmtPKR(o.total)}</b></td>
            <td>${opsPaymentBadge(o)}</td>
            <td><span class="ops-chip ${meta.cls}">${meta.label}</span>${breach ? ` <span class="ops-chip chip-danger" title="Breaching 24h dispatch SLA">SLA ${o.hours}h</span>` : ''}</td>
            <td class="ops-r"><div class="ops-row-actions">
              ${o.pay === 'COD' && o.status === 'unverified' ? `<button class="ops-mini ops-btn-primary" data-act="ops-verify" data-id="${o.id}" title="Mark COD verified">${IC('check',13)} Verify COD</button>` : ''}
              <button class="ops-mini" data-act="ops-print" data-id="${o.id}" title="Print dispatch label">${IC('download',13)} Label</button>
            </div></td>
          </tr>`; }).join('') : `<tr><td colspan="7"><div class="ops-empty-body" style="padding:18px"><b>No orders match this filter</b></div></td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function opsWatchlist({ full }){
  if (OPS_PREVIEW === 'empty') {
    return `<div class="ops-empty-body" style="padding:26px 12px"><div class="ops-empty-ico">${IC('package',26)}</div><b>All SKUs above reorder threshold</b><p>Low-stock SKUs appear here as stock runs down.</p></div>`;
  }
  const list = full ? OPS_INVENTORY : OPS_WATCH;
  return `<table class="ops-table" style="margin-top:0">
    <thead><tr><th>SKU</th><th class="ops-r">Stock</th><th class="ops-r">Burn / day</th><th class="ops-r">Days cover</th><th class="ops-r"></th></tr></thead>
    <tbody>
      ${list.map(w => {
        const days = w.burn ? w.stock / w.burn : 0;
        const reordered = OPS_REORDERED[w.sku];
        return `<tr>
          <td><div class="ops-watch-item"><b>${esc(w.name)}</b><span class="ops-muted">${esc(w.variant)} · ${esc(w.sku)}</span></div></td>
          <td class="ops-r"><b class="ops-num">${fmtNum(w.stock ?? w.avail)}</b>${(w.stock ?? 0) === 0 ? ` <span class="ops-chip chip-danger">Out</span>` : (w.stock ?? 0) <= (w.threshold || 10) ? ` <span class="ops-chip chip-warn">Low</span>` : ''}</td>
          <td class="ops-r ops-num">${w.burn.toFixed(1)}</td>
          <td class="ops-r ops-num">${days >= 99 ? '&gt;99' : days.toFixed(1) + 'd'}</td>
          <td class="ops-r">${reordered ? `<span class="ops-chip chip-ok" title="${reordered} units queued">Queued</span>` : `<button class="ops-mini ops-btn-primary" data-act="ops-reorder" data-sku="${w.sku}">${IC('plus',13)} Reorder</button>`}</td>
        </tr>`; }).join('')}
    </tbody>
  </table>`;
}

/* ---- inventory section ---- */
function opsInventorySection(){
  if (OPS_PREVIEW === 'empty') return `<div class="ops-empty-body" style="padding:30px 12px"><div class="ops-empty-ico">${IC('package',26)}</div><b>No stock records</b><p>Inventory appears here once keys are added to catalogue variants.</p></div>`;
  const low = OPS_INVENTORY.filter(w => w.status !== 'ok').length;
  const out = OPS_INVENTORY.filter(w => w.status === 'out').length;
  const totalAvail = OPS_INVENTORY.reduce((a, w) => a + (w.avail ?? w.stock ?? 0), 0);
  return `<div class="ops-card" style="margin-bottom:14px">
    <div class="ops-card-head"><h3>Inventory overview</h3><span class="ops-muted">${OPS_RANGE_LABELS[OPS_RANGE]}</span></div>
    <div class="ops-kpi-grid" style="grid-template-columns:repeat(4,1fr)">
      <div class="ops-mini-stat"><b class="ops-num">${fmtNum(totalAvail)}</b><span>Keys available</span></div>
      <div class="ops-mini-stat"><b class="ops-num">${OPS_INVENTORY.length}</b><span>SKUs tracked</span></div>
      <div class="ops-mini-stat"><b class="ops-num" style="color:var(--o-amber)">${low}</b><span>Below reorder</span></div>
      <div class="ops-mini-stat"><b class="ops-num" style="color:var(--o-rose)">${out}</b><span>Out of stock</span></div>
    </div>
  </div>
  <div class="ops-card">
    <div class="ops-card-head"><h3>Restock watchlist</h3><span class="ops-muted">Lowest days-of-cover first</span></div>
    ${opsWatchlist({ full: true })}
  </div>`;
}

/* ---- payments section ---- */
function opsPaymentsSection(){
  if (OPS_PREVIEW === 'empty') return `<div class="ops-empty-body" style="padding:30px 12px"><div class="ops-empty-ico">${IC('wallet',26)}</div><b>No payments in this range</b><p>Payment methods and risk indicators appear once orders pay in.</p></div>`;
  const pm = OPS_MOCK.payments;
  const pendingApprovals = (S.orders || []).filter(o => orderState(o) === 'review').length;
  const totalAmt = pm.methods.reduce((a, m) => a + m.amount, 0);
  const cod = pm.methods[0];
  const pendingRows = OPS_ORDERS.filter(o => o.pay === 'COD' && o.status === 'unverified');
  return `<div class="ops-kpi-grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:14px">
    <div class="ops-kpi"><div class="ops-kpi-top"><span class="ops-kpi-label">COD vs prepaid split</span></div>
      <div class="ops-kpi-value">${cod.pct}% <span class="ops-kpi-value-sub">COD</span></div>
      <div class="ops-kpi-foot"><span class="ops-pill ops-pill-neutral">${100 - cod.pct}% prepaid</span><span class="ops-pill ops-pill-risk">RTO risk ${pm.risk.rtoPct.toFixed(1)}%</span></div>
    </div>
    <div class="ops-kpi"><div class="ops-kpi-top"><span class="ops-kpi-label">Payment failures</span></div>
      <div class="ops-kpi-value">${pm.risk.failedToday}</div>
      <div class="ops-kpi-foot"><span class="ops-pill ops-pill-risk">Alert · funds at risk</span></div>
    </div>
  </div>
  <div class="ops-mid">
    <div class="ops-card">
      <div class="ops-card-head"><h3>Payment methods</h3><span class="ops-muted">${fmtNum(pm.methods.reduce((a, m) => a + m.count, 0))} orders · ${fmtPKR(totalAmt)}</span></div>
      ${pm.methods.map(m => `<div class="ops-pay-row">
        <div class="ops-pay-bar"><span style="width:${Math.max(4, m.pct)}%;background:${m.id === 'cod' ? '#FBBF24' : m.id === 'wallet' ? '#C478FF' : '#B054F0'}"></span></div>
        <div class="ops-pay-main"><b>${esc(m.name)}</b><span class="ops-muted">${m.count} orders · RTO ${m.rtoPct.toFixed(1)}%</span></div>
        <div class="ops-r"><b class="ops-num">${fmtPKR(m.amount)}</b><span class="ops-muted">${m.pct}%</span></div>
      </div>`).join('')}
    </div>
    <div class="ops-card">
      <div class="ops-card-head"><h3>Risk &amp; approval queue</h3></div>
      <div class="ops-risk-list">
        <div class="ops-risk-row"><span class="ops-risk-ico ops-risk-amber">${IC('alert',15)}</span><div><b>COD RTO / returns</b><span class="ops-muted">${pm.risk.rtoPct.toFixed(1)}% of paid COD orders likely to be returned</span></div><span class="ops-chip chip-warn">${pm.risk.rtoPct.toFixed(1)}%</span></div>
        <div class="ops-risk-row"><span class="ops-risk-ico ops-risk-rose">${IC('shieldAlert',15)}</span><div><b>Failed payments</b><span class="ops-muted">${pm.risk.failedToday} failed in the last 24h</span></div><span class="ops-chip chip-danger">${pm.risk.failedToday}</span></div>
        <div class="ops-risk-row"><span class="ops-risk-ico ops-risk-amber">${IC('clock',15)}</span><div><b>Approvals pending</b><span class="ops-muted">${pendingApprovals} payment${pendingApprovals === 1 ? '' : 's'} waiting for admin approval</span></div><a class="ops-mini ops-btn-primary" href="#/admin?tab=approvals">${IC('arrowR',13)} Review</a></div>
      </div>
      <h4 class="ops-h4" style="margin-top:18px">COD verification queue</h4>
      <div class="ops-table-wrap"><table class="ops-table">
        <thead><tr><th>Order</th><th>Customer</th><th class="ops-r">Total</th><th></th></tr></thead>
        <tbody>
          ${pendingRows.map(o => `<tr>
            <td><span class="ops-oid">${o.id}</span><span class="ops-muted" style="display:block;font-size:12px">${o.hours}h ago</span></td>
            <td>${esc(o.name)}</td>
            <td class="ops-r"><b class="ops-num">${fmtPKR(o.total)}</b></td>
            <td class="ops-r"><button class="ops-mini ops-btn-primary" data-act="ops-verify" data-id="${o.id}">${IC('check',13)} Verify</button></td>
          </tr>`).join('') || `<tr><td colspan="4"><span class="ops-muted">Queue clear — nothing to verify.</span></td></tr>`}
        </tbody>
      </table></div>
    </div>
  </div>`;
}

/* ---- preview-state switch ---- */
function opsPreviewBar(){
  return `<div class="ops-preview" role="group" aria-label="Preview data state">
    <span class="ops-preview-label">Preview</span>
    ${['loaded', 'loading', 'empty', 'error'].map(p => `<button class="ops-preview-btn ${OPS_PREVIEW === p ? 'ops-preview-on' : ''}" data-act="ops-preview" data-p="${p}" aria-pressed="${OPS_PREVIEW === p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}
  </div>`;
}

/* ---- sidebar ---- */
function opsSidebar(activeTab){
  const pendN = (S.orders || []).filter(o => orderState(o) === 'review').length;
  const go = (tab, ico, label, badge) => `<a class="ops-nav-item ${activeTab === tab ? 'ops-nav-on' : ''}" href="#/admin?tab=${tab}" data-tip="${label}"${activeTab === tab ? ' aria-current="page"' : ''}>${IC(ico,19)}<span>${label}</span>${badge || ''}</a>`;
  const badge = n => n ? `<span class="ops-badge-n">${n}</span>` : '';
  return `<aside class="ops-sb ${OPS_NAV_OPEN ? 'open' : ''}${OPS_SB_COLLAPSED ? ' collapsed' : ''}" aria-label="Operations navigation">
    <div class="ops-sb-head">
      <a class="ops-brand" href="#/" data-tip="Operations dashboard">${IC('layers',20)}<span><b>Operations</b><small>${esc(opsStore().name)}</small></span></a>
      <button class="ops-nav-close" data-act="ops-menu-close" aria-label="Close navigation">${IC('x',16)}</button>
    </div>
    <label class="ops-field">
      <span class="ops-field-lbl">Store</span>
      <select class="ops-select" data-ops-store aria-label="Store switcher">
        ${OPS_MOCK.stores.map(s => `<option value="${s.id}" ${s.id === OPS_STORE ? 'selected' : ''}>${esc(s.name)} · ${s.tag}</option>`).join('')}
      </select>
    </label>
    <div class="ops-field">
      <span class="ops-field-lbl">Date range</span>
      <div class="ops-range" role="group" aria-label="Date range">
        ${['today', '7d', '30d'].map(r => `<a class="ops-range-btn ${OPS_RANGE === r ? 'ops-range-on' : ''}" href="#/admin?tab=${activeTab}" data-act="ops-range" data-r="${r}">${OPS_RANGE_CHIP[r]}</a>`).join('')}
      </div>
    </div>
    <nav class="ops-nav" aria-label="Operations sections">
      ${go('overview', 'home', 'Overview')}
      ${go('orders', 'cart', 'Orders')}
      ${go('inventory', 'layers', 'Inventory')}
      ${go('payments', 'wallet', 'Payments')}
    </nav>
    <div class="ops-sb-div"><span>Store</span></div>
    <nav class="ops-nav" aria-label="Store management">
      ${go('products', 'package', 'Products')}
      ${go('keys', 'key', 'Licence keys')}
      ${go('approvals', 'shieldCheck', 'Approvals', badge(pendN))}
      ${go('customers', 'user', 'Customers')}
      ${go('coupons', 'tag', 'Coupons')}
      ${go('analytics', 'trend', 'Analytics')}
      ${go('settings', 'settings', 'Settings')}
    </nav>
    <div class="ops-sb-foot">
      ${opsSyncDot(OPS_PREVIEW === 'error' ? 'error' : 'loaded')}
    </div>
  </aside>
  <div class="ops-nav-backdrop ${OPS_NAV_OPEN ? 'open' : ''}" data-act="ops-menu-close"></div>`;
}

function opsSectionLabel(tab){
  return { overview:'Overview', orders:'Orders', inventory:'Inventory', payments:'Payments', products:'Products', keys:'Licence keys', approvals:'Approvals', customers:'Customers', coupons:'Coupons', analytics:'Analytics', settings:'Settings' }[tab] || 'Overview';
}

function opsTopBar(tab){
  return `<div class="ops-top">
    <button class="ops-collapse" data-act="ops-collapse" aria-label="${OPS_SB_COLLAPSED ? 'Expand navigation' : 'Collapse navigation'}" aria-expanded="${!OPS_SB_COLLAPSED}" title="${OPS_SB_COLLAPSED ? 'Expand sidebar' : 'Collapse sidebar'}">${IC('chevR',18)}</button>
    <button class="ops-menu" data-act="ops-menu" aria-label="Open navigation" aria-expanded="${OPS_NAV_OPEN}">${IC('menu',20)}</button>
    <div class="ops-top-title">
      <span class="ops-top-kicker">Operations dashboard</span>
      <b class="ops-top-h">${opsSectionLabel(tab)}</b>
      <span class="ops-top-sub">${esc(opsStore().name)} · ${OPS_RANGE_LABELS[OPS_RANGE]}</span>
    </div>
    <div class="ops-top-actions">
      ${opsPreviewBar()}
      <a class="ops-back" href="#/">${IC('arrowL',14)} Store</a>
      <button class="ops-mini" data-act="logout" title="Sign out of admin">${IC('logout',13)} Sign out</button>
    </div>
  </div>`;
}

/* ---- overview (KPI + charts + bottom split) ---- */
function opsOverview(){
  const sum = opsSummary();
  return `${opsKPIStrip(sum)}
    <div class="ops-mid">${opsChartCard()}${opsPipelineCard()}</div>
    <div class="ops-bottom">
      <div class="ops-card">
        <div class="ops-card-head"><h3>Live orders &amp; COD queue</h3><span class="ops-muted">${OPS_ORDERS.filter(o => o.pay === 'COD' && o.status === 'unverified').length} COD awaiting verification</span></div>
        ${opsOrdersTable()}
      </div>
      <div class="ops-card">
        <div class="ops-card-head"><h3>Inventory restock watchlist</h3><a class="ops-card-link" href="#/admin?tab=inventory">View all ${IC('arrowR',13)}</a></div>
        ${opsWatchlist({ full: false })}
      </div>
    </div>`;
}

function opsOrdersSection(){
  return `<div class="ops-card">
    <div class="ops-card-head"><div><h3>Orders</h3><span class="ops-muted">${OPS_ORDERS.length} orders in the current view · ${OPS_RANGE_LABELS[OPS_RANGE].toLowerCase()}</span></div></div>
    ${opsOrdersTable()}
  </div>`;
}

/* ---- top-level dashboard ---- */
function opsShell(q){
  const tab = q.get('tab') || 'overview';
  OPS_TAB = tab;
  const isOps = ['overview', 'orders', 'inventory', 'payments'].includes(tab);
  const preview = OPS_PREVIEW;
  let body;
  if (preview === 'loading') {
    body = opsSkeleton();
  } else if (preview === 'error') {
    body = `<div class="ops-error" role="alert"><span class="ops-error-ico">${IC('alert',19)}</span><div><b>Couldn't load ops data</b><span>The ops API is unreachable — showing the last known state.</span></div><button class="ops-mini ops-btn-primary" data-act="ops-retry">${IC('refresh',13)} Retry</button></div>${opsSkeleton()}`;
  } else if (isOps) {
    if (tab === 'overview') body = opsOverview();
    else if (tab === 'orders') body = opsOrdersSection();
    else if (tab === 'inventory') body = opsInventorySection();
    else body = opsPaymentsSection();
  } else {
    const storeTabContent = {
      products: () => admProducts(),
      keys: () => admKeys(q),
      approvals: () => admApprovals(),
      customers: () => admCustomers(),
      coupons: () => admCoupons(),
      settings: () => admSettings(),
      analytics: () => admAnalytics(),
    };
    body = storeTabContent[tab] ? storeTabContent[tab]() : `<p class="muted">Unknown section.</p>`;
  }
  return `<div class="ops-shell${OPS_SB_COLLAPSED ? ' sb-collapsed' : ''}">
    ${opsSidebar(tab)}
    <main class="ops-main">
      ${opsTopBar(tab)}
      <div class="ops-content ${isOps ? 'ops-content-ops' : ''}">${isOps ? body : `<div class="acc-panel ops-acc">${body}</div>`}</div>
    </main>
  </div>`;
}

function opsDashboard(q){ return `<div class="ops" id="ops-root">${opsShell(q)}</div>`; }

/* ---- in-place refresh (keeps header/footer + search focus) ---- */
function opsRefresh(){
  const root = document.getElementById('ops-root');
  if (!root) return;
  const active = document.activeElement;
  const searchFocused = active && active.classList && active.classList.contains('ops-search-in');
  const pos = searchFocused && active.selectionStart != null ? active.selectionStart : null;
  root.innerHTML = opsShell(parseHash().q);
  if (searchFocused){
    const inp = root.querySelector('.ops-search-in');
    if (inp){ inp.focus(); if (pos != null) { try { inp.setSelectionRange(pos, pos); } catch (e) {} } }
  }
}

/* ---- modals (shared with the rest of the admin) ---- */
function opsOpenOverlay(inner){
  closeOverlays();
  ovRoot().innerHTML = `<div class="overlay show" data-act="close-ov"></div><div class="modal-wrap show" role="dialog" aria-modal="true"><div class="m-back" data-act="close-ov"></div><div class="modal ops-modal" style="width:min(520px,100%)"><button class="icon-btn modal-x" data-act="close-ov" aria-label="Close">${IC('x',16)}</button>${inner}</div></div>`;
}
function opsReorderModal(sku){
  const item = OPS_INVENTORY.find(w => w.sku === sku) || OPS_WATCH.find(w => w.sku === sku);
  if (!item) return;
  const stock = item.avail ?? item.stock ?? 0;
  const days = item.burn ? (stock / item.burn).toFixed(1) : '—';
  opsOpenOverlay(`<h3 class="adm-mtitle">Reorder ${esc(item.name)}</h3>
    <p class="muted" style="font-size:14px;margin:6px 0 14px">${esc(item.variant)} · ${esc(item.sku)} — current stock <b class="ops-num">${fmtNum(stock)}</b> · daily burn <b class="ops-num">${item.burn.toFixed(1)} / day</b> · cover <b class="ops-num">${days} days</b></p>
    <label class="field-label" for="ops-reorder-qty">Quantity to reorder</label>
    <input class="field ops-num" id="ops-reorder-qty" type="number" min="1" max="500" value="${Math.max(10, Math.ceil((item.threshold || 10) * 2))}">
    <p class="muted" style="font-size:12.5px;margin-top:10px">Suggested: 2× reorder threshold + safety stock. The demo queues the reorder against the supplier — no real stock moves.</p>
    <div class="tag-row" style="margin-top:18px"><button class="btn" data-act="ops-reorder-confirm" data-sku="${item.sku}">${IC('plus',15)} Queue reorder</button><button class="btn btn-ghost" data-act="close-ov">Cancel</button></div>`);
}
function opsPrintModal(id){
  const o = OPS_ORDERS.find(x => x.id === id);
  if (!o) return;
  opsOpenOverlay(`<h3 class="adm-mtitle">Dispatch label</h3>
    <div class="ops-print-sheet">
      <div class="ops-print-head">${IC('package',22)} <b>CodesDukaan</b> · Dispatch label</div>
      <div class="ops-print-row"><span>Order</span><b>${o.id}</b></div>
      <div class="ops-print-row"><span>Customer</span><b>${esc(o.name)}</b></div>
      <div class="ops-print-row"><span>Items</span><b>${fmtNum(o.items)} item${o.items === 1 ? '' : 's'}</b></div>
      <div class="ops-print-row"><span>Total</span><b class="ops-num">${fmtPKR(o.total)}</b></div>
      <div class="ops-print-row"><span>Payment</span><b>${o.pay === 'COD' ? 'COD' : 'Prepaid'} · ${esc(o.method)}</b></div>
      <div class="ops-print-row"><span>Destination</span><b>${esc(o.city)}, Pakistan</b></div>
      <div class="ops-print-row"><span>Status</span><b>${opsStatusMeta(o.status).label}</b></div>
      <div class="ops-print-row"><span>Delivered to</span><b>Customer e-mail &amp; WhatsApp</b></div>
    </div>
    <div class="tag-row" style="margin-top:16px"><button class="btn" data-act="ops-print-do">${IC('download',15)} Print label</button><button class="btn btn-ghost" data-act="close-ov">Close</button></div>`);
}

/* ---- actions (delegated) ---- */
function opsAction(el, e){
  const act = el.dataset.act;
  if (act === 'ops-collapse'){
    OPS_SB_COLLAPSED = !OPS_SB_COLLAPSED;
    try { localStorage.setItem('cd-ops-sb-collapsed', OPS_SB_COLLAPSED ? '1' : '0'); } catch (e2) {}
    const root = document.getElementById('ops-root');
    if (root){
      const shell = root.querySelector('.ops-shell');
      const sb = root.querySelector('.ops-sb');
      if (shell) shell.classList.toggle('sb-collapsed', OPS_SB_COLLAPSED);
      if (sb) sb.classList.toggle('collapsed', OPS_SB_COLLAPSED);
      el.setAttribute('aria-expanded', String(!OPS_SB_COLLAPSED));
      el.setAttribute('aria-label', OPS_SB_COLLAPSED ? 'Expand navigation' : 'Collapse navigation');
      el.setAttribute('title', OPS_SB_COLLAPSED ? 'Expand sidebar' : 'Collapse sidebar');
    }
  }
  else if (act === 'ops-menu'){ OPS_NAV_OPEN = true; opsRefresh(); }
  else if (act === 'ops-menu-close'){ OPS_NAV_OPEN = false; opsRefresh(); }
  else if (act === 'ops-preview'){
    OPS_PREVIEW = el.dataset.p;
    if (OPS_PREVIEW === 'loading'){ opsRefresh(); setTimeout(() => { if (OPS_PREVIEW === 'loading'){ OPS_PREVIEW = 'loaded'; toast('Ops data refreshed', 'ok'); opsRefresh(); } }, 1100); }
    else opsRefresh();
  }
  else if (act === 'ops-range'){ OPS_RANGE = el.dataset.r; try { localStorage.setItem('cd-ops-range', OPS_RANGE); } catch (e2) {} opsRefresh(); }
  else if (act === 'ops-filter'){ OPS_ORD_FILTER = el.dataset.f; opsRefresh(); }
  else if (act === 'ops-verify'){
    const o = OPS_ORDERS.find(x => x.id === el.dataset.id);
    if (o){ o.status = 'ready'; toast(`COD verified — ${o.id} is ready to ship`, 'ok'); opsRefresh(); }
  }
  else if (act === 'ops-reorder'){ opsReorderModal(el.dataset.sku); }
  else if (act === 'ops-reorder-confirm'){
    const qty = Math.floor(+document.getElementById('ops-reorder-qty').value || 0);
    if (!qty || qty < 1){ toast('Enter a quantity of at least 1', 'err'); return; }
    OPS_REORDERED[el.dataset.sku] = qty;
    closeOverlays(); toast(`Reorder queued — ${fmtNum(qty)} units for ${el.dataset.sku}`, 'ok'); opsRefresh();
  }
  else if (act === 'ops-print'){ opsPrintModal(el.dataset.id); }
  else if (act === 'ops-print-do'){ window.print(); }
  else if (act === 'ops-retry'){
    OPS_PREVIEW = 'loading'; opsRefresh();
    setTimeout(() => { if (OPS_PREVIEW === 'loading'){ OPS_PREVIEW = 'loaded'; toast('Ops data synced', 'ok'); opsRefresh(); } }, 1100);
  }
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act^="ops-"]');
  if (!el) return;
  /* filter chips + range links act in place, never via hash navigation */
  if (el.dataset.act === 'ops-filter' || el.dataset.act === 'ops-range') e.preventDefault();
  opsAction(el, e);
});

/* store switcher (native select) */
document.addEventListener('change', e => {
  const el = e.target.closest('[data-ops-store]');
  if (!el) return;
  OPS_STORE = el.value;
  try { localStorage.setItem('cd-ops-store', OPS_STORE); } catch (e2) {}
  toast(`Switched to ${opsStore().name}`, 'ok');
  opsRefresh();
});

/* search — filter rows in place (keeps focus) */
document.addEventListener('input', e => {
  const el = e.target.closest('.ops-search-in');
  if (!el) return;
  OPS_SEARCH = el.value;
  const root = document.getElementById('ops-root');
  if (!root) return;
  const q = OPS_SEARCH.trim().toLowerCase();
  let visible = 0;
  root.querySelectorAll('.ops-table tr[data-oid]').forEach(tr => {
    const hit = !q || (tr.dataset.search || '').includes(q);
    tr.style.display = hit ? '' : 'none';
    if (hit) visible++;
  });
  const count = root.querySelector('.ops-search-count');
  if (count){
    const total = root.querySelectorAll('.ops-table tr[data-oid]').length;
    count.textContent = `${visible} of ${total} shown`;
  }
});

/* ---------------- boot (after every module is initialised) ---------------- */
initCdParticles();
boot();
