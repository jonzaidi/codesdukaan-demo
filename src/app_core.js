/* ================= CodesDukaan demo · core =================
   Icons (lucide-style inline SVG), state, storage, router, currency, toasts  */

/* ---------- icons ---------- */
const IC = (() => {
  const P = {
    search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    trend:'<path d="M2 17l6.5-6.5 5 5L22 7"/><path d="M16 7h6v6"/>',
    info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    chevR:'<path d="m9 18 6-6-6-6"/>',
    chevD:'<path d="m6 9 6 6 6-6"/>',
    chevU:'<path d="m18 15-6-6-6 6"/>',
    arrowR:'<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowL:'<path d="m15 18-6-6 6-6"/>',
    arrowUpRight:'<path d="M7 7h10v10M7 17 17 7"/>',
    x:'<path d="M18 6 6 18M6 6l12 12"/>',
    star:'<path d="M12 2.5l2.94 6.26 6.81.74-5.07 4.62 1.41 6.73L12 17.44l-6.09 3.41 1.41-6.73L2.25 9.5l6.81-.74L12 2.5z" fill="currentColor" stroke="none"/>',
    starO:'<path d="M12 2.5l2.94 6.26 6.81.74-5.07 4.62 1.41 6.73L12 17.44l-6.09 3.41 1.41-6.73L2.25 9.5l6.81-.74L12 2.5z"/>',
    shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4"/>',
    shieldCheck:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    zap:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    sparkles:'<path d="m9 9 5 12 1.8-5.2L21 14ZM7.2 2.2 8 5.1M5.1 8l-2.9-.8M14 4.1 12 6M6 12l-1.9 2"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail:'<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    minus:'<path d="M5 12h14"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    checkCircle:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    lock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    key:'<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
    coins:'<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
    shieldAlert:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4M12 16h.01"/>',
    copy:'<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff:'<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
    headset:'<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm18 0h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5Z"/><path d="M21 11a9 9 0 0 0-18 0"/>',
    globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    home:'<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>',
    chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    whatsapp:'<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M8.8 8.6c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.7 1.7c.1.3 0 .5-.1.7l-.6.7c-.2.2-.2.4-.1.6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.7-.1l1.7.8c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.2-1.3.2-2 .1-3-.7-5.3-3-6-6-.1-.7-.1-1.4.1-2Z" fill="currentColor" stroke="none"/>',
    facebook:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    image:'<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    package:'<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    ticket:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    gamepad:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
    alert:'<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    refresh:'<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    settings:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    layers:'<path d="m12 2 9 4.9-9 4.9-9-4.9L12 2z"/><path d="m3 12 9 4.9 9-4.9"/><path d="m3 17.1 9 4.9 9-4.9"/>',
    grip:'<circle cx="9" cy="5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="5" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="19" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="19" r="1.4" fill="currentColor" stroke="none"/>',
  };
  const fill = new Set(['whatsapp']);
  return (name, size=18, cls='') => {
    const body = P[name] || P.info;
    const f = fill.has(name) ? ' fill="none"' : ' fill="none"';
    return `<svg class="ic ${cls}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" ${f} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  };
})();

/* ---------- constants ---------- */
const SITE = {
  name: 'CodesDukaan', domain: 'codesdukaan.pk',
  phone: '+92 324 7666222', phoneRaw: '923247666222',
  email: 'support@codesdukaan.pk',
  address: 'Building # 21-C/II, Bukhari Commercial, Lane 9, Phase 6, DHA, Karachi, Pakistan 75500',
  waLink: 'https://wa.me/923247666222',
  hours: 'Mon–Sat 12:00 PM – 9:00 PM · Sun 3:00 PM – 9:00 PM',
};
const RATE_USD = 276;      // demo display conversion (USD → PKR)
const RATE_GBP = 360;      // demo display conversion (GBP → PKR)
const SHOW_CONVERT = false; // toggle: show ≈ USD hint on PKR prices
const FREE_SHIP_NOTE = 'Digital delivery — no shipping fees, ever.';

/* ---------- state + storage ---------- */
const STORE_KEY = 'cd_demo_v1';
const defaultState = () => ({
  cart: [],            // [{vid, qty}]
  wishlist: [],
  user: null,          // {id, name, email, role, phone, city}
  orders: [],          // [{id, at, items, totals, payment, status, paid, codes}]
  coupon: null,
  theme: 'violet',
  recent: [],          // recently viewed product ids
  seenDemo: false,
  /* v2 */
  users: [],           // registered + seeded accounts [{id,name,email,pass,role,phone,city}]
  wallets: {},          // {userId: {balance, txns:[]}}
  coupons: {},         // admin-added coupons {code:{pct,label}}
  removedCoupons: [],  // codes deleted by admin
  keys: {},            // licence key pool {vid: [{code, at, usedBy, usedAt}]}
  padmin: {},          // admin product overrides {pid: {name, hidden, coming, prices:{vid:price}}}
  pnew: [],            // custom products added from admin
  cadmin: {},           // category edits {slug:{name,blurb,image,hidden}}
  cnew: [],             // custom categories added in demo admin
  ratePKRtoUSD: 276,    // admin-configurable PKR per 1 USD (default demo rate)
  seo: null,             // global SEO settings — null = use defaults (tpl/OG defaults/robots/tracking ids)
  redirects: [],         // [{from, to, type:'product'|'category', at}] — old slugs kept as 301-style redirect records
  media: [],             // admin-uploaded images [{key, name, dataUrl, title, alt, url, at}]
  mediaMeta: {},          // built-in image overrides {IMG_KEY: {title, url, alt}}
  seeded: false,
});
let S = defaultState();

function loadState(){
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) S = Object.assign(defaultState(), JSON.parse(raw));
  } catch(e){}
  if (typeof ensureSeed === 'function') ensureSeed();
  if (typeof applyAdminEdits === 'function') applyAdminEdits();
  S.theme = 'violet';
  delete document.documentElement.dataset.theme;
}
function saveState(){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch(e){}
}
function resetDemo(){
  S = defaultState();
  if (typeof ensureSeed === 'function') ensureSeed();
  if (typeof applyAdminEdits === 'function') applyAdminEdits();
  saveState();
  document.documentElement.dataset.theme = '';
  toast('Demo reset — fresh cart & account', 'ok');
  go('/'); render();
}

/* ---------- catalogue helpers ---------- */
function CATALOG(){ return DATA.PRODUCTS.filter(p => !p.hidden && !DATA.CATS.some(c=>c.slug===p.cat&&c.hidden)); }
const byId = id => CATALOG().find(p => p.id === id);
const catOf = slug => DATA.CATS.find(c => c.slug === slug && !c.hidden);
function varOf(vid){
  for (const p of CATALOG()) for (const v of p.vars) if (v.id === vid) return {p, v};
  return null;
}
function vLabel(p, v){
  if (v.k === 's') return `${v.n}${v.d ? ` · ${v.d}` : ''}`;
  if (p.vlabels && p.vlabels[v.n] !== undefined) return p.vlabels[v.n];
  if (v.k === 'n') return `${v.u === '$' ? '$' : ''}${fmtNum(v.n)} ${v.u === '$' ? '' : v.u}${v.u === '$' ? ' USD' : ''}`.replace(' USD$','');
  return `${v.n} ${v.u||''}`;
}
function vShort(p, v){
  if (v.k === 's') return `${v.n} ${v.d}`;
  if (p.vlabels && p.vlabels[v.n] !== undefined) return p.vlabels[v.n];
  return `${v.u === '$' ? '$' : v.u + ' '}${fmtNum(v.n)}`.trim();
}
const VLABEL = (p, v) => {
  if (v.k === 's') return `${v.n}${v.d ? ` · ${v.d}` : ''}`;
  if (v.u === '$') return `USD ${fmtNum(v.n)}`;
  if (p.vlabels && p.vlabels[v.n] !== undefined) return p.vlabels[v.n];
  return `${v.u} ${fmtNum(v.n)}`;
};

/* ---------- sale price engine ---------- */
/* A sale is an admin-set override on a product (S.padmin[pid].sale):
   {on:true, type:'fixed'|'pct', value:number}.
   - fixed: the variant sells at exactly `value` PKR (clamped to original).
   - pct:  `value`% off the original (clamped 1..99).
   Returns the sale price for a variant, or null when no sale applies. */
function saleFor(p, v){
  // 1) per-variant sale price (flat PKR) — WooCommerce-style override, wins over the product-level sale
  const sv = v && v.sale;
  if (sv !== null && sv !== undefined && sv !== ''){
    const n = +sv;
    if (isFinite(n) && n > 0 && n < v.p) return Math.round(n);
  }
  // 2) product-level sale (fixed flat price or percent off)
  const s = p && p.sale;
  if (!s || !s.on) return null;
  const n = +s.value;
  if (!isFinite(n) || n <= 0) return null;
  let sp;
  if (s.type === 'pct'){
    const pctVal = Math.min(99, Math.max(1, n));
    sp = Math.round(v.p * (1 - pctVal / 100));
  } else if (s.type === 'fixed'){
    sp = Math.round(Math.min(n, v.p));
  } else return null;
  if (sp >= v.p) return null;
  return sp;
}
/* Whole-product sale summary for listings: {from, to, fromSale, toSale} */
function productSale(p){
  if (!p || p.quote_only || p.coming || !p.vars || !p.vars.length) return null;
  const ps = p.vars.map(v => v.p).filter(n => n > 0);
  if (!ps.length) return null;
  const min = Math.min(...ps), max = Math.max(...ps);
  const sv = p.vars.map(v => saleFor(p, v)).filter(x => x != null);
  return {min, max, fromSale: sv.length ? Math.min(...sv) : null, toSale: sv.length ? Math.max(...sv) : null};
}
function saleChip(offPk){
  return offPk > 0 ? `<span class="save-chip">SAVE ${amt(offPk)}</span>` : '';
}

/* ---------- money ---------- */
function fmtNum(n){ return Number(n).toLocaleString('en-US'); }
function fmtPKR(n){ return 'PKR ' + Math.round(n).toLocaleString('en-US'); }
function fmtPKRshort(n){ return '₨ ' + Math.round(n).toLocaleString('en-US'); }
function rateUSD(){ const r = +(S && S.ratePKRtoUSD); return (isFinite(r) && r > 0) ? r : RATE_USD; }
function usdHint(pkr){ return SHOW_CONVERT ? ` · ≈ $${(pkr/rateUSD()).toFixed(0)}` : ''; }
const pct = (sale, base) => Math.max(0, Math.round((1 - sale / base) * 100));

/* ---------- cart math ---------- */
function cartCount(){ return S.cart.reduce((a, c) => a + c.qty, 0); }
function cartLines(){
  return S.cart.map(c => {
    const r = varOf(c.vid); if (!r) return null;
    const sp = saleFor(r.p, r.v);
    const unit = sp != null ? sp : r.v.p;
    return {vid: c.vid, qty: c.qty, p: r.p, v: r.v, unit, line: unit * c.qty, origUnit: r.v.p};
  }).filter(Boolean);
}
function cartSubtotal(){ return cartLines().reduce((a, l) => a + l.line, 0); }
function couponInfo(){
  if (!S.coupon) return null;
  const c = (typeof couponDef === 'function' ? couponDef(S.coupon) : DATA.COUPONS[S.coupon]); if (!c) return null;
  const base = cartSubtotal();
  return {code: S.coupon, label: c.label, off: Math.round(base * c.pct / 100)};
}
function cartTotals(){ const sub = cartSubtotal(); const ci = couponInfo(); const off = ci ? ci.off : 0; return {sub, off, total: Math.max(0, sub - off), n: cartCount()}; }

/* ---------- cart actions ---------- */
function addToCart(vid, qty=1, opts={}){
  if (!varOf(vid)) return;
  const ex = S.cart.find(c => c.vid === vid);
  if (ex) ex.qty = Math.min(99, ex.qty + qty); else S.cart.push({vid, qty});
  saveState();
  if (opts.silent) return;
  renderHeader();
  if (opts.modal !== false) showAddedModal(vid, qty);
  else if (!opts.noToast) toast('Added to cart', 'ok');
}
function setQty(vid, qty){
  const it = S.cart.find(c => c.vid === vid); if (!it) return;
  it.qty = Math.max(1, Math.min(99, qty));
  saveState();
}
function removeLine(vid){
  S.cart = S.cart.filter(c => c.vid !== vid);
  if (!S.cart.length) S.coupon = null;
  saveState();
}
function toggleWish(pid){
  const i = S.wishlist.indexOf(pid);
  if (i >= 0) S.wishlist.splice(i, 1); else S.wishlist.push(pid);
  saveState();
  toast(i >= 0 ? 'Removed from wishlist' : 'Saved to wishlist', 'ok');
}

/* ---------- orders ---------- */
function makeOrderCode(){
  const seg = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CD-${new Date().getFullYear()}-${seg()}${seg()}`;
}
function voucherCodeLetters(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () => Array.from({length:4}, () => chars[Math.floor(Math.random()*chars.length)]).join('');
  return `${part()}-${part()}-${part()}`;
}
function maskCode(code){ return code.slice(0, 4) + '••••-••••-' + code.slice(-4); }

/* ---------- toast ---------- */
let toastTimer = [];
function toast(msg, kind='', icon){
  let host = document.querySelector('.toasts');
  if (!host){ host = document.createElement('div'); host.className = 'toasts'; document.getElementById('overlays').appendChild(host); }
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = (IC(icon || (kind === 'ok' ? 'checkCircle' : kind === 'err' ? 'alert' : 'info'), 18)) + `<span>${msg}</span>`;
  host.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 2600);
}

/* ---------- route-change progress indicator ----------
   A thin brand-coloured bar runs along the top of the screen while a page
   transition is in flight. It is skipped entirely for reduced-motion users. */
let ROUTE_BAR_TIMER = null;
function routeBarPulse(){
  const bar = document.getElementById('route-bar');
  if (!bar) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.clearTimeout(ROUTE_BAR_TIMER);
  bar.classList.remove('done');
  bar.style.width = '0%'; void bar.offsetWidth;
  bar.classList.add('on');
  bar.style.width = '62%';
  ROUTE_BAR_TIMER = window.setTimeout(() => { bar.style.width = '100%'; }, 200);
}
function routeBarDone(){
  const bar = document.getElementById('route-bar');
  if (!bar) return;
  window.clearTimeout(ROUTE_BAR_TIMER);
  bar.style.width = '100%';
  ROUTE_BAR_TIMER = window.setTimeout(() => { bar.classList.add('done'); }, 260);
}

/* ---------- router ---------- */
function parseHash(){
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  const q = new URLSearchParams(qs || '');
  return {path: path || '/', q};
}
function go(path){ if (('#' + path) === location.hash) render(); else location.hash = path; }
function href(path){ return '#' + path; }
const ROUTES = []; // filled by views: {re, name, fn}

let LAST_RENDER_ROUTE = null, ROUTE_TRANSITION_TOKEN = 0;
function render(skipRouteExit=false){
  resolveRedirect();  // 301-style: legacy slug/id URLs land on the canonical URL
  const routeKey=location.hash||'#/';
  const app=document.getElementById('app');
  if(!app)return;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!skipRouteExit && LAST_RENDER_ROUTE && routeKey!==LAST_RENDER_ROUTE && app.innerHTML && !reducedMotion){
    routeBarPulse();
    const token=++ROUTE_TRANSITION_TOKEN;
    app.classList.add('page-leave');
    window.setTimeout(()=>{
      if(token!==ROUTE_TRANSITION_TOKEN)return;
      app.classList.remove('page-leave');
      LAST_RENDER_ROUTE=location.hash||'#/';
      render(true);
    },225);
    return;
  }
  LAST_RENDER_ROUTE=routeKey;
  ROUTE_TRANSITION_TOKEN++;
  const {path,q}=parseHash();
  let view=null;
  for(const r of ROUTES){const m=path.match(r.re);if(m){view=r.fn(m,q);break;}}
  if(!view)view=view404();
  app.classList.remove('page-leave');
  /* views can declare bare:true — no site header/footer, dashboard only */
  const bare = !!view.bare;
  document.body.classList.toggle('admin-mode', bare);
  app.innerHTML = view.main + (bare ? '' : (typeof footerHTML==='function'?footerHTML():''));
  app.classList.remove('page-enter');void app.offsetWidth;app.classList.add('page-enter');
  routeBarDone();
  HDR.q='';HDR.hl=-1;
  renderHeader();
  if(!view.keepScroll)window.scrollTo(0,0);
  if(view.after)view.after();
  bindGlobal();
  observeReveals();
  const seo = view && view.seo ? view.seo : null;
  applyHeadSeo(view, seo);
}
/* reveal-on-scroll */
let io = null;
function observeReveals(){
  if (io) io.disconnect();
  if (!('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')); return; }
  io = new IntersectionObserver(ents => ents.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .08, rootMargin: '0px 0px -6% 0px'});
  document.querySelectorAll('.reveal').forEach(e => io.observe(e));
}

/* ---------- SEO ---------- */
const SITE_BASE = 'https://codesdukaan.pk';
const DEFAULT_META_DESC = 'Buy PlayStation, Xbox, Steam, Nintendo, iTunes gift cards, PUBG UC, Robux, game top-ups and software keys in Pakistan. Instant delivery, best rates.';
const DEFAULT_TITLE_TEMPLATE = '{title} | CodesDukaan.pk';
function defaultRobotsText(){
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /account',
  ].join('\n');
}
function slugify(s){
  return String(s == null ? '' : s)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
function defaultSeoSettings(){
  return {
    tpl: DEFAULT_TITLE_TEMPLATE,
    ogImage: 'codesdukaan-banner-1',
    ogTitle: '',
    ogDescription: '',
    robots: defaultRobotsText(),
    gsc: '', ga4: '', pixel: '',
  };
}
function seoSettings(){ return Object.assign(defaultSeoSettings(), S.seo || {}); }
function seoRedirects(){ return Array.isArray(S.redirects) ? S.redirects : []; }

/* -- global helpers: current effective slug, urls, alt text -- */
function effectiveProductSlug(p){
  if (!p) return '';
  const ov = S.padmin && S.padmin[p.id] && S.padmin[p.id].seo;
  const src = ov || p.seo || {};
  const s = src && src.slug;
  if (typeof s === 'string' && s.trim()) return s.trim();
  return p.slug || p.id || slugify(p.name) || 'product';
}
function effectiveCategorySlug(c){
  if (!c) return '';
  const ov = S.cadmin && S.cadmin[c.slug];
  const s = ov && ov.seo && ov.seo.slug;
  return (typeof s === 'string' && s.trim()) ? s.trim() : c.slug;
}
function productHref(p){ return '#/product/' + encodeURIComponent(effectiveProductSlug(p)); }
function categoryHref(c){ return '#/category/' + encodeURIComponent(effectiveCategorySlug(c)); }
function productURL(p){ return SITE_BASE + '/products/' + effectiveProductSlug(p); }
function categoryURL(c){ return SITE_BASE + '/categories/' + effectiveCategorySlug(c); }
function defaultMediaUrl(key){ return SITE_BASE + '/images/' + encodeURIComponent(key); }
function mediaList(){ return Array.isArray(S.media) ? S.media : []; }
function mediaItem(key){ return (key && key.startsWith('m-')) ? (mediaList().find(x => x.key === key) || null) : null; }
function mediaDataUrl(key){
  if (!key) return '';
  if (key.startsWith('data:')) return key;
  if (key.startsWith('m-')){ const it = mediaItem(key); return it ? it.dataUrl : ''; }
  return IMG[key] || '';
}
function mediaMetaOf(key){
  if (!key || key.startsWith('data:')) return null;
  if (key.startsWith('m-')){
    const it = mediaItem(key);
    if (!it) return null;
    return { key: it.key, title: it.title || it.name, alt: it.alt || '', url: it.url || defaultMediaUrl(it.key), at: it.at || null, isUpload: true, item: it };
  }
  const ov = (S.mediaMeta || {})[key] || {};
  return { key, title: ov.title || key, alt: ov.alt || '', url: ov.url || defaultMediaUrl(key), at: null, isUpload: false };
}
function mediaUrl(key){ const m = mediaMetaOf(key); return m ? m.url : ''; }
function mediaAltFor(key, fb){
  const m = mediaMetaOf(key);
  const a = m && m.alt;
  return (typeof a === 'string' && a.trim()) ? a.trim() : (fb || '');
}
function cleanImageUrl(key){ const m = mediaMetaOf(key); return m ? m.url : (key ? defaultMediaUrl(key) : ''); }

function variantAlt(p, v){
  if (!p || !v) return '';
  const ov = S.padmin && S.padmin[p.id] && S.padmin[p.id].seo;
  const a = ov && ov.alts && ov.alts[v.id];
  if (typeof a === 'string' && a.trim()) return a.trim();
  const key = (S.padmin && S.padmin[p.id] && S.padmin[p.id].vimages || {})[v.id] || (p && p.vimages && p.vimages[v.id]) || '';
  const alt = mediaAltFor(key, '');
  if (alt && alt.trim()) return alt.trim();
  let label = typeof VLABEL === 'function' ? VLABEL(p, v) : (v.n || '');
  return label ? 'Artwork for ' + label : (p.name || '');
}
function seoAlt(p){
  if (!p) return '';
  const ov = S.padmin && S.padmin[p.id] && S.padmin[p.id].seo;
  const s = ov && ov.alt;
  if (typeof s === 'string' && s.trim()) return s.trim();
  const src = Object.prototype.hasOwnProperty.call(S.padmin?.[p.id] || {}, 'image') ? S.padmin[p.id].image : (p.image || p.img);
  return mediaAltFor(src, p.name || '');
}
function categoryAlt(c){
  if (!c) return '';
  const ov = S.cadmin && S.cadmin[c.slug];
  const s = ov && ov.seo && ov.seo.alt;
  if (typeof s === 'string' && s.trim()) return s.trim();
  const img = c.image || (ov && ov.image) || '';
  return mediaAltFor(img, c ? c.name : '');
}

function tplTitle(tpl, v){
  const t = String(tpl || '').trim();
  if (!t) return v.title;
  const out = t.replace(/\{title\}/gi, v.title).replace(/\{store\}/gi, v.store);
  return (out || '').trim() || v.title;
}

/* -- product/category lookups (slug-first, id/original-slug as legacy fallback) -- */
function findProduct(param){
  const prods = CATALOG();
  return prods.find(p => effectiveProductSlug(p) === param) || prods.find(p => p.id === param) || null;
}
function findCategory(param){
  const cats = DATA.CATS.filter(c => !c.hidden);
  return cats.find(c => effectiveCategorySlug(c) === param) || cats.find(c => c.slug === param) || null;
}

/* -- canonical path for the current view -- */
function canonicalPathFor(view){
  const path = parseHash().path;
  const m = path.match(/^\/(product|category)\/([^/]+)$/);
  if (m) return m[1] === 'product' ? '/products/' + m[2] : '/categories/' + m[2];
  return path === '/' ? '/' : path;
}

/* -- 301-style redirect resolution (client side) --
   Rule records live in S.redirects ({from,to,type,at}). When a slug changes,
   a record is saved so an old slug URL lands on the new page — the demo
   equivalent of a server-side 301. */
function resolveRedirect(){
  const {path} = parseHash();
  const m = path.match(/^\/(product|category)\/([^/]+)$/);
  if (!m) return;
  const type = m[1];
  let param = m[2];
  try { param = decodeURIComponent(param); } catch(e){}
  const toHash = slug => ('#/' + type + '/' + encodeURIComponent(slug));
  if (type === 'product'){
    const p = findProduct(param);
    if (p && effectiveProductSlug(p) === param) return;
    if (p){ history.replaceState(null, '', toHash(effectiveProductSlug(p))); return; }
    const rule = seoRedirects().find(r => r.from === param && r.type === 'product');
    if (!rule) return;
    const tp = findProduct(rule.to);
    if (tp && effectiveProductSlug(tp) === rule.to) history.replaceState(null, '', toHash(rule.to));
    return;
  }
  const c = findCategory(param);
  if (c && effectiveCategorySlug(c) === param) return;
  if (c){ history.replaceState(null, '', toHash(effectiveCategorySlug(c))); return; }
  const rule = seoRedirects().find(r => r.from === param && r.type === 'category');
  if (!rule) return;
  if (findCategory(rule.to)) history.replaceState(null, '', toHash(rule.to));
}

/* -- head SEO injection: title, description, canonical, robots, OG, JSON-LD -- */
function setHeadLink(rel, href){
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!href){ if (el) el.remove(); return; }
  if (!el){ el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el); }
  el.setAttribute('href', href);
}
function setHeadMetaName(name, content){
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!content){ if (el) el.remove(); return; }
  if (!el){ el = document.createElement('meta'); el.setAttribute('name', name); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function setHeadProp(prop, content){
  let el = document.querySelector(`meta[property="${prop}"]`);
  if (!content){ if (el) el.remove(); return; }
  if (!el){ el = document.createElement('meta'); el.setAttribute('property', prop); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function productImageKey(p){
  if (!p) return null;
  const ov = S.padmin && S.padmin[p.id];
  const hasOv = ov && Object.prototype.hasOwnProperty.call(ov, 'image');
  const src = hasOv ? ov.image : (p.image || p.img);
  if (!src || src === '__original__') return p.img || null;
  if (src.startsWith('data:')) return null;
  return src;
}
function injectProductJsonLd(p){
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach(e => e.remove());
  if (!p) return;
  const seo = (typeof productSeo === 'function') ? productSeo(p) : null;
  const coming = !!p.coming || !!p.quote_only;
  const sale = (typeof productSale === 'function') ? productSale(p) : null;
  const price = (sale && sale.fromSale != null) ? sale.fromSale : (p.min != null ? p.min : 0);
  const desc = (seo && seo.description) || (p.blurb || '').trim().slice(0, 160) || DEFAULT_META_DESC;
  const key = productImageKey(p);
  const img = key ? cleanImageUrl(key) : '';
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': p.name,
    'description': desc,
    'sku': p.id,
    'url': productURL(p),
    'brand': {'@type': 'Brand', 'name': SITE.name},
  };
  if (img) data.image = [img];
  if (p.rc && p.rating){
    data.aggregateRating = {'@type': 'AggregateRating', 'ratingValue': p.rating, 'reviewCount': p.rc};
  }
  data.offers = {
    '@type': 'Offer',
    'price': Math.round(price || 0),
    'priceCurrency': 'PKR',
    'availability': coming ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
    'url': productURL(p),
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}
function applyHeadSeo(view, seo){
  const cfg = seoSettings();
  const store = SITE.name;
  const s = seo || {};
  // JSON-LD first (it manages its own stale-script cleanup)
  if (view && view.name === 'product' && view.product) injectProductJsonLd(view.product);
  else document.head.querySelectorAll('script[type="application/ld+json"]').forEach(e => e.remove());

  // title
  let title;
  if (s.custom && s.title) title = s.title;                                  // explicit custom title — never templated
  else title = tplTitle(cfg.tpl, { title: s.title || view.title || store, store });
  document.title = title;

  // description (custom > auto/default)
  const desc = (s.description && s.description.trim()) || DEFAULT_META_DESC;
  setHeadMetaName('description', desc);

  // canonical
  const canonical = SITE_BASE + canonicalPathFor(view);
  setHeadLink('canonical', canonical);

  // robots meta (noindex for admin-ish views + explicit noindex)
  const noindex = !!(view && view.noindex) || !!s.noindex;
  if (noindex) setHeadMetaName('robots', 'noindex,follow');
  else setHeadMetaName('robots', null);

  // keywords
  setHeadMetaName('keywords', s.keywords ? s.keywords : null);

  // OG tags
  const canonicalURL = canonical;
  // OG share previews: product/category pages keep their own page-specific share data;
  // everywhere else (home, statics, search…) the global OG defaults apply, falling back to the page's own title/description.
  const seoPage = !!(view && (view.name === 'product' || view.name === 'category'));
  const ogTitle = (s.custom && s.title) ? s.title : (seoPage ? title : (cfg.ogTitle || title));
  const ogDesc = (s.description && s.description.trim()) ? s.description : (seoPage ? desc : (cfg.ogDescription || desc));
  setHeadProp('og:title', ogTitle);
  setHeadProp('og:description', ogDesc);
  setHeadProp('og:type', 'website');
  setHeadProp('og:site_name', store);
  setHeadProp('og:url', canonicalURL);
  setHeadProp('og:image', ogImageURL(view));
  setHeadProp('og:locale', 'en_US');
  setHeadProp('twitter:card', 'summary_large_image');
  setHeadProp('twitter:title', title);
  setHeadProp('twitter:description', desc);

  // Search Console verification (global — injected when set)
  setHeadMetaName('google-site-verification', cfg.gsc ? cfg.gsc : null);
}
function ogImageURL(view){
  const cfg = seoSettings();
  const store = SITE.name;
  if (view && view.name === 'product' && view.product){
    const key = productImageKey(view.product);
    if (key) return cleanImageUrl(key);
  }
  if (view && view.name === 'category' && view.category){
    const c = view.category;
    const img = c && (c.image || (S.cadmin && S.cadmin[c.slug] && S.cadmin[c.slug].image));
    if (img && !img.startsWith('data:')) return cleanImageUrl(img);
  }
  if (cfg.ogImage && cfg.ogImage !== '__default__') return cleanImageUrl(cfg.ogImage);
  return '';
}

/* ---------- small UI atoms ---------- */
function stars(n, size=14){
  let s = '';
  for (let i=1;i<=5;i++) s += IC(i <= Math.round(n) ? 'star' : 'starO', size);
  return `<span class="stars" style="display:inline-flex;gap:1px;color:var(--brand)">${s}</span>`;
}
function crumbs(items){
  return `<nav class="crumbs" aria-label="Breadcrumb">` + items.map((it, i) =>
    (i ? `<span class="sep">${IC('chevR', 12)}</span>` : '') +
    (it.href ? `<a href="${it.href}">${it.label}</a>` : `<span class="cur">${it.label}</span>`)
  ).join('') + `</nav>`;
}
function payLogos(cls=''){
  return `<div class="pay-logos ${cls}" aria-label="Payment methods">
    <span class="pay-badge jc">JazzCash</span><span class="pay-badge ep">easypaisa</span>
    <span class="pay-badge visa">VISA</span><span class="pay-badge mc">● ●</span>
    <span class="pay-badge raast">Raast</span><span class="pay-badge bank">Bank<br>Transfer</span>
  </div>`;
}
function qtyControl(id, qty, attrs=''){
  return `<div class="qty" data-qty-control="${id}" ${attrs}>
    <button type="button" aria-label="Decrease quantity" data-qty-dec="${id}" ${qty<=1?'disabled':''}>${IC('minus',16)}</button>
    <output data-qty-out="${id}">${qty}</output>
    <button type="button" aria-label="Increase quantity" data-qty-inc="${id}" ${qty>=99?'disabled':''}>${IC('plus',16)}</button>
  </div>`;
}
function esc(s){ return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
