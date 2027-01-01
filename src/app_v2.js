/* ================= CodesDukaan demo · v2 =================
   Accounts & roles · wallet · payment confirmation · admin dashboard
   (products, licence-key pool, orders, coupons, customers)                */

/* ---------- small utils ---------- */
function uid(prefix){ return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
function todayStr(ts){ return new Date(ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); }
function timeStr(ts){ return new Date(ts).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }

/* ---------- pristine catalogue snapshot (lazy, before admin edits) ---------- */
var DATA_ORIG = null, DATA_CATS_ORIG = null;
function origData(){ if (!DATA_ORIG) DATA_ORIG=JSON.parse(JSON.stringify(DATA.PRODUCTS)); return DATA_ORIG; }
function origCats(){ if(!DATA_CATS_ORIG) DATA_CATS_ORIG=JSON.parse(JSON.stringify(DATA.CATS)); return DATA_CATS_ORIG; }

/* ---------- seed: users, wallets, licence keys, sample orders ---------- */
var SEED_USERS = [
  {id:'u-admin', name:'CodesDukaan Admin', email:'admin@codesdukaan.pk', pass:'admin123', role:'admin',    phone:'03247666222', city:'Karachi'},
  {id:'u-jon', name:'Jon Zaidi',          email:'demo@codesdukaan.pk',  pass:'demo123',  role:'customer', phone:'03001234567', city:'Karachi'},
  {id:'u-sara',  name:'Sara Ali',          email:'sara@codesdukaan.pk',  pass:'sara123',  role:'customer', phone:'03331234567', city:'Lahore'},
];

function seedHistory(){
  const dayMs = 86400000;
  const H = [
    {d:13, pid:'psn-usa',          vi:2, pay:'jazzcash',  name:'Hamza Tariq',  email:'hamza.tariq@example.com'},
    {d:12, pid:'steam-usa',        vi:3, pay:'easypaisa', name:'Ayesha Noor',  email:'ayesha.noor@example.com'},
    {d:10, pid:'google-play-usa',  vi:1, pay:'bank',      name:'Usman Ghani',  email:'usman.ghani@example.com'},
    {d:9,  pid:'roblox-robux',     vi:2, pay:'jazzcash',  name:'Bilal Raza',   email:'bilal.raza@example.com'},
    {d:7,  pid:'itunes-usa',       vi:3, pay:'easypaisa', name:'Hira Shahid',  email:'hira.shahid@example.com'},
    {d:6,  pid:'xbox-game-pass',   vi:2, pay:'card',      name:'Danish Ali',   email:'danish.ali@example.com'},
    {d:5,  pid:'steam-usa',        vi:1, pay:'jazzcash',  name:'Ayesha Noor',  email:'ayesha.noor@example.com'},
    {d:4,  pid:'pubg-uid',         vi:1, pay:'jazzcash',  name:'Zain Abbas',   email:'zain.abbas@example.com'},
    {d:3,  pid:'psn-usa',          vi:0, pay:'nayapay',   name:'Hamza Tariq',  email:'hamza.tariq@example.com'},
    {d:2,  pid:'nordvpn',          vi:1, pay:'card',      name:'Sana Malik',   email:'sana.malik@example.com'},
    {d:1,  pid:'razer-usa',        vi:1, pay:'easypaisa', name:'Bilal Raza',   email:'bilal.raza@example.com'},
  ];
  const names = {jazzcash:'JazzCash', easypaisa:'EasyPaisa', bank:'Bank Transfer', card:'Card', nayapay:'NayaPay', raast:'Raast QR'};
  const prefixes = {jazzcash:'JC', easypaisa:'EP', bank:'BT', card:'CARD', nayapay:'NP', raast:'RQ'};
  for (const h of H){
    const p = byId(h.pid); if (!p || !p.vars.length) continue;
    const v = p.vars[Math.min(h.vi, p.vars.length - 1)];
    const at = Date.now() - h.d * dayMs + 3600000 * (9 + (h.d % 5));
    const id = makeOrderCode();
    const key = (S.keys[v.id] || []).find(x => !x.usedBy);
    let code = voucherCodeLetters();
    if (key){ key.usedBy = id; key.usedAt = at + 900000; code = key.code; }
    S.orders.push({id, at, userId:null, paid:true, paidAt: at + 600000, approvedAt: at + 900000, approvedBy:'admin@codesdukaan.pk',
      txnRef: prefixes[h.pay] + '-' + String(1000000 + Math.floor(Math.random() * 8999999)),
      status:'Payment confirmed — codes released', payment:h.pay, paymentName:names[h.pay],
      customer:{name:h.name, email:h.email, phone:'03' + String(100000000 + Math.floor(Math.random()*899999999)), uid:'', acct:'', note:''},
      coupon:null, totals:{sub:v.p, off:0, total:v.p, n:1},
      items:[{pid:p.id, vid:v.id, name:p.name, region:p.region, label:VLABEL(p, v), qty:1, unit:v.p, line:v.p, img:p.img, code}]});
  }
}

function ensureSeed(){
  if (!Array.isArray(S.users)) S.users = [];
  if (!S.wallets) S.wallets = {};
  if (!S.keys) S.keys = {};
  if (!S.padmin) S.padmin = {};
  if (!S.pnew) S.pnew = [];
  if (!S.coupons) S.coupons = {};
  if (!S.removedCoupons) S.removedCoupons = [];

  if (!S.seeded){
    /* users */
    S.users = SEED_USERS.map(u => ({...u}));

    /* licence-key pool: 2 keys for every buyable variant */
    for (const p of origData()){
      for (const v of p.vars){
        if (p.coming || p.quote_only || !v.p) continue;
        S.keys[v.id] = [
          {code: voucherCodeLetters(), at: Date.now() - 86400000 * 3, usedBy: null, usedAt: null},
          {code: voucherCodeLetters(), at: Date.now() - 86400000 * 3, usedBy: null, usedAt: null},
        ];
      }
    }

    /* wallets */
    S.wallets = {
      'u-jon': {balance: 1900, txns: [
        {at: Date.now() - 86400000 * 2, amt: 5000, desc: 'Wallet top-up via JazzCash', ref: 'WT-2026-5K71', bal: 5000},
        {at: Date.now() - 86400000 * 2 + 3600000, amt: -3100, desc: 'Order payment CD-2026-DEMO01', ref: 'CD-2026-DEMO01', bal: 1900},
      ]},
      'u-sara': {balance: 1500, txns: [
        {at: Date.now() - 86400000, amt: 1500, desc: 'Wallet top-up via EasyPaisa', ref: 'WT-2026-1K50', bal: 1500},
      ]},
      'u-admin': {balance: 0, txns: []},
    };

    /* sample orders */
    const p1 = byId('psn-usa'), v1 = p1.vars.find(v => v.n === 10 && v.u === '$'); // USD 10 → 3100
    const p2 = byId('steam-usa'), v2 = p2.vars.find(v => v.n === 20 && v.u === '$'); // USD 20 → 6750
    const p3 = byId('itunes-usa'), v3 = p3.vars.find(v => v.n === 15 && v.u === '$'); // USD 15 → 5200

    const mkItem = (p, v, code) => ({pid:p.id, vid:v.id, name:p.name, region:p.region, label:VLABEL(p, v), qty:1, unit:v.p, line:v.p, img:p.img, code});
    const takeKey = (vid) => { const k = (S.keys[vid] || []).find(x => !x.usedBy); if (!k) return voucherCodeLetters(); k.usedBy = 'seed'; k.usedAt = Date.now() - 86400000 * 2; return k.code; };

    S.orders = [
      {id:'CD-2026-DEMO01', at: Date.now() - 86400000 * 2, userId:'u-jon', paid:true, paidAt: Date.now() - 86400000 * 2, approvedAt: Date.now() - 86400000 * 2 + 420000, approvedBy:'admin@codesdukaan.pk', txnRef:'WALLET-CD-2026-DEMO01',
       status:'Payment confirmed — codes released', payment:'wallet', paymentName:'Wallet balance',
       customer:{name:'Jon Zaidi', email:'demo@codesdukaan.pk', phone:'03001234567', uid:'', acct:'', note:''},
       coupon:null, totals:{sub:v1.p, off:0, total:v1.p, n:1},
       items:[mkItem(p1, v1, takeKey(v1.id))]},
      {id:'CD-2026-DEMO02', at: Date.now() - 3600000 * 5, userId:'u-jon', paid:false, paidAt:null, txnRef:'JC-9023881', proofAt: Date.now() - 3600000 * 4,
       status:'Awaiting admin approval', payment:'jazzcash', paymentName:'JazzCash',
       customer:{name:'Jon Zaidi', email:'demo@codesdukaan.pk', phone:'03001234567', uid:'', acct:'', note:''},
       coupon:null, totals:{sub:v2.p, off:0, total:v2.p, n:1},
       items:[mkItem(p2, v2, null)]},
      {id:'CD-2026-DEMO03', at: Date.now() - 86400000, userId:'u-sara', paid:true, paidAt: Date.now() - 86400000, approvedAt: Date.now() - 86400000 + 300000, approvedBy:'admin@codesdukaan.pk', txnRef:'EP-884102',
       status:'Payment confirmed — codes released', payment:'easypaisa', paymentName:'EasyPaisa',
       customer:{name:'Sara Ali', email:'sara@codesdukaan.pk', phone:'03331234567', uid:'', acct:'', note:''},
       coupon:null, totals:{sub:v3.p, off:0, total:v3.p, n:1},
       items:[mkItem(p3, v3, takeKey(v3.id))]},
    ];
    /* DEMO04 — a fresh order still waiting for the customer to pay */
    const p4 = byId('xbox-usa'), v4 = p4.vars[0];
    S.orders.push({id:'CD-2026-DEMO04', at: Date.now() - 3600000 * 2, userId:'u-jon', paid:false, paidAt:null, txnRef:null,
       status:'Awaiting payment confirmation', payment:'jazzcash', paymentName:'JazzCash',
       customer:{name:'Jon Zaidi', email:'demo@codesdukaan.pk', phone:'03001234567', uid:'', acct:'', note:''},
       coupon:null, totals:{sub:v4.p, off:0, total:v4.p, n:1},
       items:[mkItem(p4, v4, null)]});

    /* guest history over the past two weeks — feeds the admin analytics charts */
    seedHistory();
    S.orders.sort((a, b) => b.at - a.at);

    S.seeded = true;
    S.v3Mig = true;
    saveState();
  }

  /* rename migration: seeded customer was “Ahmed Khan” in the first v2 build */
  if (S.seeded && !S.renamedJon){
    const jon = (S.users || []).find(u => u.id === 'u-jon') || (S.users || []).find(u => u.email === 'demo@codesdukaan.pk');
    if (jon && jon.name === 'Ahmed Khan') jon.name = 'Jon Zaidi';
    if (jon) jon.id = 'u-jon';
    for (const o of (S.orders || [])){
      if (o.userId === 'u-ahmed') o.userId = 'u-jon';
      if (o.customer && o.customer.name === 'Ahmed Khan') o.customer.name = 'Jon Zaidi';
    }
    if (S.wallets && S.wallets['u-ahmed'] && !S.wallets['u-jon']){ S.wallets['u-jon'] = S.wallets['u-ahmed']; delete S.wallets['u-ahmed']; }
    if (S.user && S.user.id === 'u-ahmed'){ S.user.id = 'u-jon'; if (S.user.name === 'Ahmed Khan') S.user.name = 'Jon Zaidi'; }
    if (S.user && S.user.name === 'Ahmed Khan') S.user.name = 'Jon Zaidi';
    S.renamedJon = true;
    saveState();
  }

  /* v2 → v3: approval-gate demo data (awaiting-approval order + analytics history) */
  if (S.seeded && !S.v3Mig){
    const d2 = (S.orders || []).find(o => o.id === 'CD-2026-DEMO02');
    if (d2 && !d2.paid && d2.status !== 'Rejected'){
      d2.status = 'Awaiting admin approval';
      d2.txnRef = d2.txnRef || 'JC-9023881';
      d2.proofAt = d2.proofAt || Date.now() - 3600000 * 4;
    }
    if (!(S.orders || []).some(o => o.id === 'CD-2026-DEMO04')){
      const p4 = byId('xbox-usa');
      if (p4 && p4.vars.length){
        const v4 = p4.vars[0];
        S.orders.push({id:'CD-2026-DEMO04', at: Date.now() - 3600000 * 2, userId:'u-jon', paid:false, paidAt:null, txnRef:null,
          status:'Awaiting payment confirmation', payment:'jazzcash', paymentName:'JazzCash',
          customer:{name:'Jon Zaidi', email:'demo@codesdukaan.pk', phone:'03001234567', uid:'', acct:'', note:''},
          coupon:null, totals:{sub:v4.p, off:0, total:v4.p, n:1},
          items:[{pid:p4.id, vid:v4.id, name:p4.name, region:p4.region, label:VLABEL(p4, v4), qty:1, unit:v4.p, line:v4.p, img:p4.img, code:null}]});
      }
    }
    if (!(S.orders || []).some(o => o.paid && o.userId == null)) seedHistory();
    S.orders.sort((a, b) => b.at - a.at);
    S.v3Mig = true;
    saveState();
  }

  /* v1 → v2 migrations for an existing browser session */
  if (S.user && !S.user.id){
    const u = S.users.find(x => x.email.toLowerCase() === (S.user.email || '').toLowerCase());
    S.user = u ? {id:u.id, name:u.name, email:u.email, role:u.role, phone:S.user.phone || u.phone, city:S.user.city || u.city}
               : {id: uid('u'), name: S.user.name || 'Player', email: S.user.email, role:'customer', phone:S.user.phone || '', city:S.user.city || 'Karachi'};
    saveState();
  }
}

/* ---------- admin catalogue edits ---------- */
/* ---------- variant list helpers (full replacement list, or legacy per-field) ---------- */
function mergeVariantList(baseVars, ov, baseFallbacks){
  if (ov.variants !== undefined && Array.isArray(ov.variants)){
    const baseById = Object.fromEntries((baseVars || []).map(v => [v.id, v]));
    return ov.variants.map(rv => {
      const b = baseById[rv.id] || {};
      const price = Math.max(0, +rv.p || 0);
      const sale = (rv.sale != null && rv.sale !== '' && isFinite(+rv.sale) && +rv.sale > 0 && +rv.sale < price) ? Math.round(+rv.sale) : null;
      return {
        id: rv.id,
        k: b.k || rv.k || 's',
        n: rv.n != null ? rv.n : (b.n != null ? b.n : ''),
        d: rv.d != null ? rv.d : (b.d != null ? b.d : ''),
        u: rv.u != null ? rv.u : (b.u != null ? b.u : ''),
        p: price,
        sale,
        o: b.o ? 1 : 0,
      };
    });
  }
  return (baseVars || []).map(v => {
    const nv = Object.assign({}, v);
    if (ov.prices){ if (ov.prices[nv.id] !== undefined && ov.prices[nv.id] !== '') nv.p = Math.max(0, +ov.prices[nv.id] || 0); }
    nv.sale = normVarSale(ov, nv.id);
    return nv;
  });
}

function applyAdminEdits(){
  const base = JSON.parse(JSON.stringify(origData()));
  const pa = S.padmin || {};
  for (const p of base){
    const ov = pa[p.id] || {};
    if (ov.name) p.name = ov.name;
    if (ov.cat) p.cat = ov.cat;
    if (ov.image) p.image = ov.image;
    if (ov.vimages) p.vimages = Object.assign({}, ov.vimages);
    if (ov.seo) p.seo = Object.assign({}, ov.seo);
    if (ov.hidden !== undefined) p.hidden = !!ov.hidden;
    if (ov.coming !== undefined) p.coming = !!ov.coming;
    p.sale = normalizeSale(ov.sale);
    p.vars = mergeVariantList(p.vars, ov, null);
    if (!p.coming && !p.quote_only && p.vars.length){
      const ps = p.vars.map(v => v.p).filter(n => n > 0);
      if (ps.length){ p.min = Math.min(...ps); p.max = Math.max(...ps); }
      else { p.min = 0; p.max = 0; }
    } else if (!p.vars.length && p.min !== null){
      p.min = null; p.max = null;
    }
  }
  const cats = JSON.parse(JSON.stringify(origCats()));
  for (const c of cats){ const ov=(S.cadmin||{})[c.slug]; if(ov){ if(ov.name)c.name=ov.name; if(ov.blurb!==undefined)c.blurb=ov.blurb; if(ov.image!==undefined)c.image=ov.image; if(ov.hidden!==undefined)c.hidden=!!ov.hidden; if(ov.seo)c.seo=Object.assign({},ov.seo); } }
  for (const c of (S.cnew||[])) cats.push(JSON.parse(JSON.stringify(c)));
  for (const c of cats){ const ov=(S.cadmin||{})[c.slug]; if(ov){ if(ov.name)c.name=ov.name; if(ov.blurb!==undefined)c.blurb=ov.blurb; if(ov.image!==undefined)c.image=ov.image; if(ov.hidden!==undefined)c.hidden=!!ov.hidden; if(ov.seo)c.seo=Object.assign({},ov.seo); } }
  DATA.CATS.length=0; DATA.CATS.push(...cats);
  for (const np of (S.pnew || [])){
    const cp = JSON.parse(JSON.stringify(np)); const ov=pa[cp.id]||{};
    if(ov.name)cp.name=ov.name; if(ov.cat)cp.cat=ov.cat; if(ov.image)cp.image=ov.image;
    if(ov.hidden!==undefined)cp.hidden=!!ov.hidden; if(ov.coming!==undefined)cp.coming=!!ov.coming;
    cp.sale = normalizeSale(ov.sale);
    cp.vars = mergeVariantList(cp.vars, ov, null);
    if(ov.vimages)cp.vimages=Object.assign({},ov.vimages); if(ov.seo)cp.seo=Object.assign({},ov.seo);
    if (!cp.hidden && cp.vars.length){
      const ps = cp.vars.map(v => v.p).filter(n => n > 0);
      if (ps.length){ cp.min = Math.min(...ps); cp.max = Math.max(...ps); }
      else { cp.min = 0; cp.max = 0; }
    } else if (!cp.vars.length && cp.min !== null && cp.min !== undefined){
      cp.min = null; cp.max = null;
    }
    base.push(cp);
  }
  DATA.PRODUCTS.length = 0; DATA.PRODUCTS.push(...base);
}

/* ---------- coupons (base + admin additions − admin deletions) ---------- */
function couponsAll(){
  const m = Object.assign({}, DATA.COUPONS, S.coupons || {});
  for (const c of (S.removedCoupons || [])) delete m[c];
  return m;
}
function couponDef(code){ return couponsAll()[code]; }

/* ---------- wallet ---------- */
function walletOf(id){
  if (!S.wallets) S.wallets = {};
  if (!S.wallets[id]) S.wallets[id] = {balance: 0, txns: []};
  return S.wallets[id];
}
function walletBal(){ return S.user ? walletOf(S.user.id).balance : 0; }
function walletTxn(id, amt, desc, ref){
  const w = walletOf(id);
  w.balance = Math.max(0, w.balance + amt);
  w.txns.unshift({at: Date.now(), amt, desc, ref: ref || '', bal: w.balance});
  if (w.txns.length > 60) w.txns.length = 60;
}

/* ---------- per-user order helpers ---------- */
function myOrders(){
  if (!S.user) return [];
  const em = (S.user.email || '').toLowerCase();
  return S.orders.filter(o => o.userId === S.user.id || (o.userId == null && o.customer && (o.customer.email || '').toLowerCase() === em));
}
function orderState(o){
  if (o.paid) return 'paid';
  if (o.status === 'Rejected') return 'rejected';
  if (o.status === 'Awaiting admin approval') return 'review';
  if (o.status === 'Cancelled') return 'cancelled';
  return 'pending';
}
function myPaidCodes(){
  return myOrders().filter(o => o.paid).flatMap(o => o.items.map((it, i) => ({order:o, it, i}))).filter(c => c.it.code);
}

/* ---------- licence-key pool ---------- */
function poolList(vid){
  if (!S.keys) S.keys = {};
  if (!S.keys[vid]) S.keys[vid] = [];
  return S.keys[vid];
}
function poolTake(vid, orderId){
  const arr = poolList(vid);
  const k = arr.find(x => !x.usedBy);
  if (!k) return null;
  k.usedBy = orderId; k.usedAt = Date.now();
  return k.code;
}
function poolStats(){
  let avail = 0, used = 0;
  for (const vid of Object.keys(S.keys || {})) for (const k of S.keys[vid]){ if (k.usedBy) used++; else avail++; }
  return {avail, used};
}

/* ---------- payment settlement (admin approval gate) ----------
   Lifecycle:  Awaiting payment  →  Awaiting admin approval  →  Paid (codes released)
                                      (customer submits proof)     (admin approves)
                                                              ↘  Rejected (wallet refunded)
   Licence keys are ONLY assigned inside releaseOrder(), which is called exclusively
   by the admin Approve action (or the wallet order path, which still needs approval). */
function submitPayment(order, ref){
  if (!order || order.paid || order.status === 'Rejected') return;
  order.txnRef = ref || order.txnRef || null;
  order.proofAt = Date.now();
  order.status = 'Awaiting admin approval';
  saveState();
}
function releaseOrder(order, ref, by){
  if (!order || order.paid) return;
  order.paid = true;
  order.paidAt = Date.now();
  order.approvedAt = Date.now();
  order.approvedBy = by || 'admin@codesdukaan.pk';
  order.txnRef = ref || order.txnRef || ('MANUAL-' + order.id);
  order.status = 'Payment confirmed — codes released';
  delete order.rejectReason;
  for (const it of order.items){
    if (it.code) continue;
    const code = poolTake(it.vid, order.id);
    it.code = code || voucherCodeLetters();
  }
  saveState();
}
function rejectOrder(order, reason){
  if (!order || order.paid) return;
  order.paid = false;
  order.rejectedAt = Date.now();
  order.rejectReason = reason || 'Payment could not be verified';
  order.status = 'Rejected';
  /* wallet-paid orders are refunded automatically */
  if (order.payment === 'wallet' && order.userId){
    walletTxn(order.userId, order.totals.total, `Refund — rejected order ${order.id}`, 'REFUND-' + order.id);
    order.refunded = true;
  }
  saveState();
}
/* legacy alias: any old call path that expected instant settlement now goes through admin approval */
function settleOrder(order, ref){ submitPayment(order, ref); }

/* ---------- auth ---------- */
function quickLogin(email){
  const u = (S.users || []).find(x => x.email.toLowerCase() === email.toLowerCase());
  if (!u){ toast('Test account not found', 'err'); return; }
  S.user = {id:u.id, name:u.name, email:u.email, role:u.role, phone:u.phone, city:u.city, avatar:u.avatar||''};
  walletOf(u.id);
  AUTH_MODE = 'login';
  saveState();
  closeOverlays();
  toast(`Signed in as ${u.name}${u.role === 'admin' ? ' (admin)' : ''}`, 'ok');
  go('/account');
  render();
}

/* ================= VIEW: AUTH — paired customer login / registration ================= */
function viewAuth(tab){
  const accs=[
    {email:'demo@codesdukaan.pk',pass:'demo123',label:'Customer · Jon Zaidi',note:'Sample orders, wallet & codes'},
    {email:'admin@codesdukaan.pk',pass:'admin123',label:'Admin · Demo dashboard',note:'Approvals, analytics & catalogue'},
  ];
  const main=`<div class="wrap cd-auth-page">
    <div class="cd-auth-hero"><span class="cd-auth-mark">${IC('lock',24)}</span><div><p class="cd-auth-kicker">CodesDukaan account</p><h1>Sign in or create an account</h1><p>Sign in to track orders, manage your profile and access approved codes — or create an account to get started.</p></div></div>
    <div class="cd-auth-columns">
      <section class="cd-auth-card" aria-labelledby="cd-login-title">
        <div class="cd-auth-card-head"><span class="cd-auth-card-icon">${IC('user',20)}</span><div><h2 id="cd-login-title">Login</h2><p>Sign in to view your orders and codes.</p></div></div>
        <form class="auth-form cd-auth-form" id="auth-form" data-mode="login" autocomplete="on">
          <div><label class="field-label" for="login-email">Username or email *</label><input class="field" id="login-email" name="email" type="email" placeholder="you@example.com" autocomplete="username" required></div>
          <div><label class="field-label" for="login-pass">Password *</label><input class="field" id="login-pass" name="password" type="password" placeholder="Your password" autocomplete="current-password" required></div>
          <label class="cd-remember"><input type="checkbox" class="checkbox" checked><span>Remember me</span></label>
          <div class="err-msg" data-auth-error style="display:none"></div>
          <button class="btn btn-block" type="submit">Log in ${IC('arrowR',16)}</button>
        </form>
        <button type="button" class="cd-forgot" data-act="forgot">Lost your password?</button>
        <div class="auth-or"><span>or continue with</span></div>
        <button class="google-btn" data-act="google-login"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66 2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg> Continue with Google <span class="cd-demo-tag">Demo</span></button>
      </section>
      <section class="cd-auth-card cd-register-card" aria-labelledby="cd-register-title">
        <div class="cd-auth-card-head"><span class="cd-auth-card-icon">${IC('plus',20)}</span><div><h2 id="cd-register-title">Create an account</h2><p>Join CodesDukaan for a smoother checkout.</p></div></div>
        <form class="auth-form cd-auth-form" id="register-form" data-mode="register" autocomplete="on">
          <div><label class="field-label" for="reg-name">Full name *</label><input class="field" id="reg-name" name="name" placeholder="e.g. Jon Zaidi" autocomplete="name" required></div>
          <div><label class="field-label" for="reg-email">Email address *</label><input class="field" id="reg-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required></div>
          <div><label class="field-label" for="reg-phone">WhatsApp number</label><input class="field" id="reg-phone" name="phone" type="tel" placeholder="03xx xxxxxxx" autocomplete="tel"></div>
          <div><label class="field-label" for="reg-pass">Create password *</label><input class="field" id="reg-pass" name="password" type="password" placeholder="At least 6 characters" autocomplete="new-password" minlength="6" required></div>
          <div class="err-msg" data-auth-error style="display:none"></div>
          <button class="btn btn-block" type="submit">Create account ${IC('arrowR',16)}</button>
        </form>
        <p class="cd-privacy-note">Your details stay in this browser demo and help manage your account, orders and code history.</p>
      </section>
    </div>
    <details class="testbox cd-test-accounts" open><summary class="tb-head">${IC('key',15)} Demo quick sign-in accounts</summary>
      ${accs.map(a=>`<div class="tacc"><div class="tacc-i"><b>${a.label}</b><span>${a.email} · ${a.pass}</span><em>${a.note}</em></div><button class="btn btn-sm ${a.email.startsWith('admin')?'btn-outline':''}" data-act="quick-login" data-email="${a.email}">Use</button></div>`).join('')}
      <div class="tb-note">“Continue with Google” is simulated as the Jon Zaidi customer account in this offline demo.</div>
    </details>
  </div>`;
  return {name:'auth',title:'My account · Login',main,noindex:true,after(){
    document.querySelectorAll('.cd-auth-form').forEach(form=>form.addEventListener('submit',e=>{
      e.preventDefault();const mode=form.dataset.mode,errEl=form.querySelector('[data-auth-error]');errEl.style.display='none';
      const email=form.querySelector('[name=email]').value.trim().toLowerCase();const pass=form.querySelector('[name=password]').value;
      if(!email||!pass){errEl.textContent='Please enter your email and password.';errEl.style.display='block';return;}
      if(mode==='register'){
        const name=form.querySelector('[name=name]').value.trim()||email.split('@')[0].replace(/[._-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
        const phone=form.querySelector('[name=phone]').value.trim();
        if((S.users||[]).some(u=>u.email.toLowerCase()===email)){errEl.textContent='An account with this email already exists — log in instead.';errEl.style.display='block';return;}
        if(pass.length<6){errEl.textContent='Password must be at least 6 characters.';errEl.style.display='block';return;}
        const u={id:uid('u'),name,email,pass,role:'customer',phone,city:'Karachi'};S.users.push(u);walletOf(u.id);S.user={id:u.id,name,email,role:u.role,phone,city:u.city};
        saveState();toast(`Welcome, ${name.split(' ')[0]}! Account created.`,'ok');closeOverlays();go('/account');render();return;
      }
      const u=(S.users||[]).find(x=>x.email.toLowerCase()===email);
      if(!u||u.pass!==pass){errEl.textContent=!u?'No account found for that email — register first, or use a demo account below.':'Incorrect password. Please try again or use a demo account below.';errEl.style.display='block';return;}
      S.user={id:u.id,name:u.name,email:u.email,role:u.role,phone:u.phone,city:u.city,avatar:u.avatar||''};walletOf(u.id);saveState();toast(`Welcome back, ${u.name.split(' ')[0]}!`,'ok');closeOverlays();go('/account');render();
    }));
  }};
}

/* ================= VIEW: ORDER SUCCESS (override) ================= */
function statusChip(o){
  const st = orderState(o);
  if (st === 'paid') return '<span class="chip chip-ok">Paid — codes released</span>';
  if (st === 'review') return '<span class="chip chip-warn">Awaiting admin approval</span>';
  if (st === 'rejected') return '<span class="chip chip-danger">Rejected</span>';
  if (st === 'cancelled') return '<span class="chip chip-meta">Cancelled</span>';
  return '<span class="chip chip-meta">Awaiting payment</span>';
}
function viewOrderSuccess(m){
  const order = S.orders.find(o => o.id === m[1]);
  if (!order) return view404();
  const t = order.totals;
  const st = orderState(order);
  const paid = st === 'paid';
  const isAdmin = S.user && S.user.role === 'admin';
  const heroTitle = paid ? 'Payment <span class="accent">confirmed!</span>'
    : st === 'review' ? 'Awaiting <span class="accent">approval</span>'
    : st === 'rejected' ? 'Payment <span class="accent">rejected</span>'
    : st === 'cancelled' ? 'Order <span class="accent">cancelled</span>'
    : 'Order <span class="accent">received!</span>';
  const heroText = !order.payment && st === 'pending'
      ? `Your order is reserved. Choose a payment method below when you're ready; no payment has been taken yet. Your codes stay locked until payment approval.`
    : paid
      ? `Thanks ${esc(order.customer.name.split(' ')[0])} — your payment${order.txnRef ? ` (ref <b style="color:#ddd">${esc(order.txnRef)}</b>)` : ''} was approved by our team and your codes are ready below. They're also saved in <b style="color:#ddd">My Account → My Codes</b>.`
    : st === 'review'
      ? `Thanks ${esc(order.customer.name.split(' ')[0])} — your payment${order.txnRef ? ` (ref <b style="color:#ddd">${esc(order.txnRef)}</b>)` : ''} has been submitted for verification. <b style="color:#ddd">Codes are released as soon as an admin approves the order</b> — usually within 5–15 minutes.`
    : st === 'rejected'
      ? `Sorry ${esc(order.customer.name.split(' ')[0])} — our team could not verify this payment.${order.rejectReason ? ` Reason: <b style="color:#ddd">${esc(order.rejectReason)}</b>.` : ''} ${order.refunded ? 'The amount has been refunded to your wallet.' : ''} Contact support on WhatsApp and we'll sort it out.`
    : st === 'cancelled'
      ? `This order was cancelled by the store. If you already sent a payment, contact support with order <b style="color:#ddd">${order.id}</b>.`
      : `Thanks ${esc(order.customer.name.split(' ')[0])} — your order is saved. Send your ${esc(order.paymentName)} payment using the details below, then submit it for approval — <b style="color:#ddd">codes are released after admin approval</b> (usually within 5–15 minutes).`;
  const lockLabel = st === 'review' ? `${IC('clock',13)} Awaiting approval` : st === 'rejected' ? `${IC('x',13)} Not released` : `${IC('lock',13)} Locked until payment`;
  const codesLede = paid ? 'Payment approved — reveal, copy and redeem your codes. Keep them private.'
    : st === 'review' ? 'Payment submitted. Your licence keys stay locked until an admin approves the order — they unlock here automatically.'
    : st === 'rejected' ? 'No licence keys were delivered for this order. If you believe this is a mistake, contact support with your order number.'
    : 'These unlock after you pay <b>and</b> an admin approves the order. Submit your payment below to start verification.';

  const main = `
  <div class="wrap">
    <div class="os-hero">
      <span class="os-check">${paid ? IC('check',34) : st === 'rejected' || st === 'cancelled' ? IC('x',34) : st === 'review' ? IC('clock',34) : IC('check',34)}</span>
      <h1>${heroTitle}</h1>
      <p>${heroText}</p>
      <div class="os-meta">
        <span class="chip">${IC('package',14)} Order <b style="margin-left:4px">${order.id}</b></span>
        <span class="chip">${IC('clock',14)} ${new Date(order.at).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
        ${paid
          ? `<span class="chip chip-ok">${IC('checkCircle',14)} Payment approved — codes released</span>`
          : st === 'review'
            ? `<span class="chip chip-warn">${IC('clock',14)} Awaiting admin approval</span>`
            : st === 'rejected'
              ? `<span class="chip chip-danger">${IC('x',14)} Rejected${order.refunded ? ' · wallet refunded' : ''}</span>`
              : st === 'cancelled' ? `<span class="chip chip-meta">${IC('x',14)} Cancelled</span>`
              : `<span class="chip chip-warn">${IC('info',14)} ${esc(order.status)}</span>`}
      </div>
    </div>

    <div class="co-layout" style="margin-top:26px">
      <div>
        ${isAdmin && !paid && st !== 'cancelled' ? `
        <div class="co-card" style="border-color:rgba(176,84,240,.45)">
          <h3>${IC('shieldCheck',20)} Admin controls <span class="chip chip-tag" style="margin-left:6px">Staff only</span></h3>
          <p class="muted" style="font-size:14px;margin-top:6px">Approve releases the licence keys to the customer immediately. Reject cancels the order${order.payment === 'wallet' ? ' and refunds the wallet amount automatically' : ''}.</p>
          <div class="tag-row" style="margin-top:12px">
            <button class="btn" data-act="adm-approve" data-id="${order.id}">${IC('checkCircle',16)} Approve — release keys</button>
            <button class="btn btn-danger" data-act="adm-reject-open" data-id="${order.id}">${IC('x',16)} Reject</button>
          </div>
        </div>` : ''}
        <div class="co-card">
          <h3>${IC('ticket',20)} Your codes ${paid ? '' : `<span class="chip ${st === 'rejected' ? 'chip-danger' : 'chip-warn'}" style="margin-left:6px">${lockLabel}</span>`}</h3>
          <p class="muted" style="font-size:14.5px;margin-top:6px">${codesLede}</p>
          <div style="display:flex;flex-direction:column;gap:12px;margin-top:14px">
            ${order.items.map((it, idx) => voucherHTML(order, it, idx)).join('')}
          </div>
          <div class="scam-note">${IC('alert',18)}<div><b>Scam Prevention Notice:</b> sharing your code may result in unauthorized use or fraud. CodesDukaan staff will never ask you to share a code — only your order number.</div></div>
        </div>

        ${paid ? `
        <div class="co-card">
          <h3>${IC('checkCircle',20)} Payment receipt</h3>
          <div class="pay-panel" style="margin-top:12px">
            <dl style="margin-top:8px">
              <dt>Method</dt><dd>${esc(order.paymentName)}</dd>
              <dt>Reference</dt><dd>${esc(order.txnRef || '—')}</dd>
              <dt>Amount</dt><dd>${amt(t.total)}</dd>
              <dt>Approved</dt><dd>${new Date(order.approvedAt || order.paidAt || order.at).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</dd>
              <dt>Status</dt><dd style="color:var(--ok)">Paid · approved · codes released</dd>
            </dl>
          </div>
          <p class="muted" style="font-size:13.5px;margin-top:12px">Need help redeeming? WhatsApp <b style="color:#ddd">${SITE.phone}</b> with order <b style="color:#ddd">${order.id}</b>.</p>
          <a class="btn btn-ghost" style="margin-top:12px" href="${SITE.waLink}?text=${encodeURIComponent('Hi CodesDukaan! I need help with order ' + order.id)}" target="_blank" rel="noopener">${IC('whatsapp',17)} WhatsApp support</a>
        </div>` : st === 'review' ? `
        <div class="co-card">
          <h3>${IC('clock',20)} Payment submitted — under review</h3>
          <div class="pay-panel" style="margin-top:12px">
            <dl style="margin-top:8px">
              <dt>Method</dt><dd>${esc(order.paymentName)}</dd>
              <dt>Reference</dt><dd>${esc(order.txnRef || '—')}</dd>
              <dt>Amount</dt><dd>${amt(t.total)}</dd>
              <dt>Submitted</dt><dd>${new Date(order.proofAt || order.at).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</dd>
              <dt>Status</dt><dd style="color:var(--warn)">Awaiting admin approval — keys not released yet</dd>
            </dl>
          </div>
          <p class="muted" style="font-size:13.5px;margin-top:12px">${order.payment === 'wallet'
            ? `${amt(t.total)} was deducted from your wallet and held for this order. If the order is rejected, the amount is refunded to your wallet automatically.`
            : 'Our team is verifying your payment. You can speed this up by sending the payment screenshot on WhatsApp — quote your order number.'}</p>
          <div class="tag-row" style="margin-top:12px">
            <a class="btn btn-ghost" href="${SITE.waLink}?text=${encodeURIComponent('Hi CodesDukaan! Payment sent for order ' + order.id + ' — please verify.')}" target="_blank" rel="noopener">${IC('whatsapp',17)} Send proof on WhatsApp</a>
            ${isAdmin ? '' : `<a class="btn btn-outline" href="#/account?tab=orders">${IC('package',15)} My orders</a>`}
          </div>
          ${isAdmin ? '' : `<p class="muted" style="font-size:13px;margin-top:10px">${IC('info',13)} Demo note: sign in as the admin testing account to approve this order and release the licence keys.</p>`}
        </div>` : (st === 'rejected' || st === 'cancelled') ? `
        <div class="co-card">
          <h3>${IC('alert',20)} ${st === 'rejected' ? 'Why was this rejected?' : 'Order cancelled'}</h3>
          <div class="pay-panel" style="margin-top:12px">
            <dl style="margin-top:8px">
              <dt>Reason</dt><dd>${esc(order.rejectReason || 'Cancelled by the store')}</dd>
              <dt>Amount</dt><dd>${amt(t.total)}</dd>
              ${order.refunded ? `<dt>Refund</dt><dd style="color:var(--ok)">${amt(t.total)} refunded to your wallet</dd>` : ''}
              <dt>Keys</dt><dd style="color:var(--danger)">Not released</dd>
            </dl>
          </div>
          <p class="muted" style="font-size:13.5px;margin-top:12px">If you already sent a payment, WhatsApp us with order <b style="color:#ddd">${order.id}</b> and a screenshot — we'll re-check it.</p>
          <div class="tag-row" style="margin-top:12px">
            <a class="btn btn-ghost" href="${SITE.waLink}?text=${encodeURIComponent('Hi CodesDukaan! My order ' + order.id + ' was rejected — please re-check.')}" target="_blank" rel="noopener">${IC('whatsapp',17)} Contact support</a>
            <a class="btn btn-outline" href="#/">Continue shopping</a>
          </div>
        </div>` : !order.payment ? `
        <div class="co-card">
          <h3>${IC('wallet',20)} Choose a payment method</h3>
          <p class="muted" style="font-size:14px;margin:6px 0 12px">Your order is reserved; payment is not collected until you select a method.</p>
          <label class="field-label" for="reserved-payment">Payment method</label>
          <select class="field" id="reserved-payment">
            <option value="">Select a method…</option>
            ${PAYMENT_METHODS.filter(x=>x.id!=='wallet').map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}
            ${S.user?`<option value="wallet">Wallet balance (${money(walletBal())})</option>`:''}
          </select>
          <div id="reserved-payment-error" class="err-msg" style="display:none"></div>
          <button class="btn" style="margin-top:12px" data-act="save-order-payment" data-id="${order.id}">${IC('arrowR',16)} Continue to payment</button>
        </div>` : `
        <div class="co-card">
          <h3>${IC('wallet',20)} Pay with ${esc(order.paymentName)}</h3>
          ${orderPayInstructions(order)}
          <p class="muted" style="font-size:13.5px;margin-top:12px">After paying, enter your transaction ID and submit below. Your codes are then released <b style="color:#ddd">once an admin approves the payment</b>.</p>
          <div class="pay-confirm">
            <input class="field" id="txn-ref" placeholder="Transaction ID / reference (optional in demo)" style="flex:1 1 240px">
            <button class="btn" data-act="confirm-paid" data-id="${order.id}">${IC('checkCircle',17)} ${order.payment === 'card' ? 'Pay now by card (demo)' : 'I have paid — submit for approval'}</button>
          </div>
          <p class="muted" style="font-size:13px;margin-top:8px">${IC('info',13)} Demo: submitting marks the order “Awaiting admin approval”. Sign in as the admin account to approve it — licence keys are assigned from the pool only at that moment.</p>
          <a class="btn btn-ghost" style="margin-top:12px" href="${SITE.waLink}?text=${encodeURIComponent('Hi CodesDukaan! Payment sent for order ' + order.id)}" target="_blank" rel="noopener">${IC('whatsapp',17)} Send payment proof on WhatsApp</a>
        </div>`}
      </div>

      <aside class="co-summary">
        <h3>Order summary</h3>
        <div class="co-items">
          ${order.items.map(it => `<div class="co-item"><img src="${mediaDataUrl(it.img)}" alt="">
            <div class="ci-b"><b>${esc(it.name)}</b><span>${esc(it.label)} × ${it.qty}</span></div>
            <span class="ci-p">${amt(it.line)}</span></div>`).join('')}
        </div>
        <div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>
        ${t.off ? `<div class="t-row"><span class="discount">Coupon ${order.coupon}</span><b class="discount">− ${amt(t.off)}</b></div>` : ''}
        <div class="t-row total"><span>${paid ? 'Total paid' : 'Payable'}</span><b>${amt(t.total)}</b></div>
        <a class="btn btn-ghost btn-block" href="#/" style="margin-top:12px">Continue shopping</a>
        <a class="btn btn-outline btn-block" href="#/account?tab=orders" style="margin-top:9px">View my orders</a>
      </aside>
    </div>
  </div>`;
  return {name:'order', title:'Order ' + order.id, main, noindex:true, after(){ bindVouchers(); }};
}

function voucherHTML(order, it, idx){
  if (!order.paid){
    const st = orderState(order);
    const lbl = st === 'review' ? `${IC('clock',13)} Awaiting approval` : st === 'rejected' ? `${IC('x',13)} Not released` : st === 'cancelled' ? `${IC('x',13)} Cancelled` : `${IC('lock',13)} Locked until payment`;
    return `<div class="voucher locked">
      <span class="v-img"><img src="${mediaDataUrl(it.img)}" alt=""></span>
      <div class="v-body">
        <b>${esc(it.name)}</b>
        <div class="v-tags"><span class="chip chip-meta">${esc(it.label)}</span>${it.qty>1?`<span class="chip chip-meta">× ${it.qty}</span>`:''}</div>
      </div>
      <div class="code-box masked"><code>••••-••••-••••</code></div>
      <div class="v-actions"><span class="chip ${st === 'rejected' || st === 'cancelled' ? 'chip-danger' : 'chip-warn'}">${lbl}</span></div>
    </div>`;
  }
  return `<div class="voucher">
    <span class="v-img"><img src="${mediaDataUrl(it.img)}" alt=""></span>
    <div class="v-body">
      <b>${esc(it.name)}</b>
      <div class="v-tags"><span class="chip chip-meta">${esc(it.region)}</span><span class="chip chip-meta">${esc(it.label)}</span>${it.qty>1?`<span class="chip chip-meta">× ${it.qty}</span>`:''}</div>
    </div>
    <div class="code-box masked" data-codebox="${idx}">
      <code>${maskCode(it.code)}</code>
    </div>
    <div class="v-actions">
      <button class="btn btn-sm" data-act="reveal-code" data-idx="${idx}">${IC('eye',15)} Reveal</button>
      <button class="btn btn-ghost btn-sm" data-act="copy-code" data-idx="${idx}">${IC('copy',15)}</button>
    </div>
  </div>`;
}

/* ================= VIEW: CHECKOUT helpers (override) ================= */
function payMethods(){
  const base = PAYMENT_METHODS.filter(m => m.id !== 'wallet');
  if (S.user) return [{id:'wallet', name:'Wallet balance', sub:`Instant — ${amt(walletBal())} available`, badge:'₨', cls:'np'}, ...base];
  return base;
}
function payPanelHTML(id){
  const t = cartTotals();
  if (id === 'wallet'){
    const bal = walletBal();
    const short = bal < t.total;
    return `<div class="pay-panel"><div class="pp-title">${IC('wallet',16)} Wallet payment</div>
      Pay <b>${amt(t.total)}</b> from your CodesDukaan wallet (balance: <b>${amt(bal)}</b>). The amount is held immediately; licence keys are released as soon as an admin approves the order.
      ${short ? `<div class="pp-note" style="color:var(--warn)">Insufficient balance — top up ${amt(t.total - bal)} or choose another method. <a href="#/account?tab=wallet" style="color:var(--brand);font-weight:700">Top up wallet →</a></div>` : ''}
      </div>`;
  }
  const m = PAYMENT_METHODS.find(x => x.id === id);
  const panel = {
    jazzcash: `<div class="pp-title">${IC('phone',16)} JazzCash payment</div>After you press <b>Place order</b>, send <b>${amt(t.total)}</b> to the JazzCash merchant account shown on your order page (Merchant: <b>CodesDukaan</b>). Send the transaction ID on WhatsApp — your code is delivered within minutes of confirmation.`,
    easypaisa: `<div class="pp-title">${IC('phone',16)} EasyPaisa payment</div>After you press <b>Place order</b>, send <b>${amt(t.total)}</b> to the EasyPaisa account shown on your order page and share the transaction ID on WhatsApp. Codes are released within minutes of confirmation.`,
    nayapay: `<div class="pp-title">${IC('wallet',16)} NayaPay merchant payment</div>Open the NayaPay app → Merchants → search <b>CodesDukaan</b> and pay <b>${amt(t.total)}</b>. Add your order number in the note. Share the receipt on WhatsApp for instant release.`,
    bank: `<div class="pp-title">${IC('wallet',16)} Bank transfer / Raast</div>Transfer <b>${amt(t.total)}</b> to:<dl>
      <dt>Title</dt><dd>DICE GAMES</dd>
      <dt>UBL</dt><dd>PK77UNIL0109000324303092</dd>
      <dt>Raast</dt><dd>03247666222 · PK03ALFH0303001007274922</dd>
      </dl><div class="pp-note">Share the transfer screenshot on WhatsApp (${SITE.phone}) with your order number.</div>`,
    card: `<div class="pp-title">${IC('lock',16)} Card payment (Visa / Mastercard)</div>You'll be redirected to our secure payment page to pay <b>${amt(t.total)}</b> by card. 3-D Secure is enforced by your bank; we never see or store your card details.`,
    raast: `<div class="pp-title">${IC('wallet',16)} Raast QR</div>A Raast QR for <b>${amt(t.total)}</b> will be shown on your order page. Scan with any Pakistani bank app (Raast ID: <b>03247666222</b>). Share the confirmation screenshot on WhatsApp.`,
  }[id] || '';
  return `<div class="pay-panel">${panel}</div>`;
}

function placeOrder(){
  const name = document.getElementById('co-name').value.trim();
  const email = document.getElementById('co-email').value.trim();
  const phone = document.getElementById('co-phone').value.trim();
  const uidv = document.getElementById('co-uid')?.value.trim() || '';
  const acct = document.getElementById('co-acct')?.value.trim() || '';
  const note = document.getElementById('co-note').value.trim();
  const errEl = document.getElementById('co-contact-err');
  errEl.style.display = 'none';
  const lines = cartLines();
  const needsUid = lines.some(l => l.p.needs_uid);
  const needsAcct = lines.some(l => l.p.needs_acct);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const phoneOk = phone.replace(/[^\d+]/g, '').length >= 10;
  if (!name || !emailOk || !phoneOk || (needsUid && !uidv) || (needsAcct && !acct)){
    errEl.style.display = 'block';
    errEl.textContent = !name ? 'Please enter your full name.' : !emailOk ? 'Please enter a valid email address — your codes are also emailed to you.' : !phoneOk ? 'Please enter a valid WhatsApp number (03xx xxxxxxx).' : needsUid ? 'Please enter your PUBG Character ID (UID).' : 'Please enter your game account details for this top-up.';
    errEl.scrollIntoView({behavior:'smooth', block:'center'});
    return;
  }
  const payErr = document.getElementById('co-pay-err');
  if (!CO.pay){ payErr.style.display = 'block'; payErr.textContent = 'Please select a payment method above to continue.'; payErr.scrollIntoView({behavior:'smooth', block:'center'}); return; }
  payErr.style.display = 'none';
  const terms = document.getElementById('co-terms');
  const termsErr = document.getElementById('co-terms-err');
  if (!terms.checked){ termsErr.style.display = 'block'; termsErr.textContent = 'Please accept the Terms & Conditions to place your order.'; termsErr.scrollIntoView({behavior:'smooth', block:'center'}); return; }
  termsErr.style.display = 'none';

  const t = cartTotals();
  if (CO.pay === 'wallet' && walletBal() < t.total){
    payErr.style.display = 'block'; payErr.textContent = `Wallet balance is ${money(walletBal())} — top up ${money(t.total - walletBal())} or choose another payment method.`; payErr.scrollIntoView({behavior:'smooth', block:'center'}); return;
  }
  const order = {
    id: makeOrderCode(), at: Date.now(), status: 'Awaiting payment confirmation', paid: false, paidAt: null, txnRef: null,
    userId: S.user ? S.user.id : null,
    customer: {name, email, phone, uid: uidv, acct, note},
    payment: CO.pay, paymentName: CO.pay === 'wallet' ? 'Wallet balance' : PAYMENT_METHODS.find(x => x.id === CO.pay).name,
    coupon: S.coupon, totals: t,
    items: lines.map(l => ({
      pid: l.p.id, vid: l.vid, name: l.p.name, region: l.p.region, label: VLABEL(l.p, l.v),
      qty: l.qty, unit: l.unit, line: l.line, img: l.p.img, code: null,
    })),
  };
  S.orders.unshift(order);
  if (S.user){ S.user = {...S.user, name, email, phone}; const u = (S.users||[]).find(x => x.id === S.user.id); if (u){ u.name = name; u.email = email; u.phone = phone; } }
  S.cart = []; S.coupon = null;
  if (CO.pay === 'wallet'){
    walletTxn(S.user.id, -t.total, `Order payment ${order.id}`, order.id);
    order.status = 'Awaiting admin approval'; order.txnRef = 'WALLET-' + order.id; order.proofAt = Date.now(); order.held = true;
  }
  saveState();
  closeOverlays();
  go('/order/' + order.id);
}

/* ================= VIEW: ACCOUNT (override — dashboard + wallet) ================= */
function viewAccount(m, q){
  const tab = q.get('tab') || 'dashboard';
  if (!S.user) return viewAuth(tab);
  ACC_TAB = tab;
  const codes = myPaidCodes();
  const ords = myOrders();
  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:'My account'}])}
    <div class="page-head" style="padding-top:14px">
      <div><h1 class="h-sec">My <span class="accent">account</span></h1>
      <p class="sec-lede"><b style="color:#ddd">${esc(S.user.name)}</b> · ${esc(S.user.email)} ${S.user.role === 'admin' ? '<span class="chip chip-tag" style="margin-left:6px">Admin</span>' : ''}</p></div>
      <div class="tag-row">
        ${S.user.role === 'admin' ? `<a class="btn btn-outline btn-sm" href="#/admin">${IC('settings',15)} Admin dashboard</a>` : ''}
        <button class="btn btn-ghost btn-sm" data-act="logout">${IC('logout',15)} Sign out</button>
      </div>
    </div>
    <div class="acc-layout">
      <aside class="acc-sidebar">
        <div class="acc-user-card">
          <div class="acc-avatar-wrap">
            ${S.user.avatar?`<img class="acc-avatar" src="${S.user.avatar}" alt="${esc(S.user.name)}">`:`<span class="acc-avatar acc-avatar-placeholder">${IC('user',30)}</span>`}
            <label class="acc-avatar-edit" for="acc-avatar-file" title="Upload profile photo">${IC('edit',14)}</label>
            <input id="acc-avatar-file" class="acc-avatar-input" type="file" accept="image/*" data-image-upload="account-avatar" aria-label="Upload profile photo">
          </div>
          <b>${esc(S.user.name)}</b><span>${esc(S.user.email)}</span>
          <small>${S.user.role==='admin'?'CodesDukaan staff account':'CodesDukaan customer'}</small>
        </div>
        <nav class="acc-nav" aria-label="Account tabs">
          <button class="${tab==='dashboard'?'on':''}" data-act="acc-tab" data-tab="dashboard">${IC('home',18)} Dashboard</button>
          <button class="${tab==='orders'?'on':''}" data-act="acc-tab" data-tab="orders">${IC('package',18)} View orders ${ords.length?`<span class="acc-nav-count">${ords.length}</span>`:''}</button>
          <button class="${tab==='codes'?'on':''}" data-act="acc-tab" data-tab="codes">${IC('ticket',18)} Licence keys ${codes.length?`<span class="acc-nav-count">${codes.length}</span>`:''}</button>
          <button class="${tab==='wallet'?'on':''}" data-act="acc-tab" data-tab="wallet">${IC('wallet',18)} Wallet</button>
          <button class="${tab==='wishlist'?'on':''}" data-act="acc-tab" data-tab="wishlist">${IC('heart',18)} Wishlist ${S.wishlist.length?`<span class="acc-nav-count">${S.wishlist.length}</span>`:''}</button>
          <button class="${tab==='profile'?'on':''}" data-act="acc-tab" data-tab="profile">${IC('user',18)} Account details</button>
          <button class="acc-logout-link" data-act="logout">${IC('logout',18)} Logout</button>
        </nav>
      </aside>
      <div class="acc-panel">
        ${tab === 'dashboard' ? accDashboard(ords, codes) : tab === 'profile' ? accProfile() : tab === 'orders' ? accOrders() : tab === 'codes' ? accCodes(codes) : tab === 'wallet' ? accWallet() : accWish()}
      </div>
    </div>
  </div>`;
  return {name:'account', title:'My account', main, noindex:true};
}
function accDashboard(ords, codes){
  const paidOrders = ords.filter(o => o.paid);
  const pending = ords.filter(o => orderState(o) === 'pending');
  const review = ords.filter(o => orderState(o) === 'review');
  const spent = paidOrders.reduce((a, o) => a + o.totals.total, 0);
  return `<h3>Dashboard</h3>
  <div class="stat-grid">
    <div class="stat-card"><span class="sc-ico">${IC('wallet',19)}</span><b>${amt(walletBal())}</b><span>Wallet balance</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('package',19)}</span><b>${ords.length}</b><span>Orders (${pending.length} to pay · ${review.length} in review)</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('ticket',19)}</span><b>${codes.length}</b><span>Codes owned</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('heart',19)}</span><b>${S.wishlist.length}</b><span>Wishlist items</span></div>
  </div>
  <div class="dash-row">
    <div>
      <h4>Recent orders</h4>
      ${ords.length ? ords.slice(0, 3).map(orderRowHTML).join('') : `<p class="muted" style="margin-top:8px">No orders yet — <a href="#/" style="color:var(--brand);font-weight:700">start shopping →</a></p>`}
    </div>
    <div>
      <h4>Quick actions</h4>
      <div class="quick-col">
        <button class="btn btn-ghost btn-sm" data-act="acc-tab" data-tab="wallet">${IC('plus',15)} Top up wallet</button>
        <button class="btn btn-ghost btn-sm" data-act="acc-tab" data-tab="codes">${IC('ticket',15)} View my codes</button>
        <button class="btn btn-ghost btn-sm" data-act="acc-tab" data-tab="orders">${IC('package',15)} Order history</button>
        <a class="btn btn-ghost btn-sm" href="#/">${IC('cart',15)} Continue shopping</a>
      </div>
      ${pending.length ? `<div class="pending-note">${IC('alert',15)} You have ${pending.length} order${pending.length === 1 ? '' : 's'} awaiting payment — <a href="#/order/${pending[0].id}" style="color:var(--brand);font-weight:700">complete payment →</a></div>` : ''}
      ${review.length ? `<div class="pending-note" style="margin-top:8px">${IC('clock',15)} ${review.length} payment${review.length === 1 ? ' is' : 's are'} awaiting admin approval — keys release automatically once approved. <a href="#/order/${review[0].id}" style="color:var(--brand);font-weight:700">view →</a></div>` : ''}
      ${spent ? `<p class="muted" style="font-size:14px;margin-top:12px">Lifetime spend: <b style="color:#ddd">${amt(spent)}</b></p>` : ''}
    </div>
  </div>`;
}
function orderRowHTML(o){
  const st = orderState(o);
  const chip = st === 'paid' ? '<span class="chip chip-ok">Paid — codes released</span>'
    : st === 'review' ? '<span class="chip chip-warn">Awaiting admin approval</span>'
    : st === 'rejected' ? '<span class="chip chip-danger">Rejected</span>'
    : st === 'cancelled' ? '<span class="chip chip-meta">Cancelled</span>'
    : '<span class="chip chip-meta">Awaiting payment</span>';
  return `<div class="order-row">
    <div><div class="or-id">${o.id}</div><div class="or-info">${todayStr(o.at)} · ${o.items.length} item${o.items.length===1?'':'s'} · ${esc(o.paymentName)}</div></div>
    ${chip}
    <div class="or-total">${amt(o.totals.total)}</div>
    <a href="#/order/${o.id}">View order →</a>
  </div>`;
}
function accOrders(){
  const ords = myOrders();
  if (!ords.length) return `<h3>Orders</h3><div class="acc-empty"><span class="ic-box">${IC('package',24)}</span><b>No orders yet</b><p>When you place an order it will appear here with its codes.</p><a class="btn btn-sm" href="#/">Start shopping</a></div>`;
  return `<h3>Orders</h3>${ords.map(orderRowHTML).join('')}`;
}
function accCodes(codes){
  if (!codes.length) return `<h3>My codes</h3><div class="acc-empty"><span class="ic-box">${IC('ticket',24)}</span><b>No codes yet</b><p>Codes are released here after an order's payment is confirmed.</p><a class="btn btn-sm" href="#/">Browse codes</a></div>`;
  return `<h3>My codes</h3>
  <div style="display:flex;flex-direction:column;gap:12px;margin-top:6px">
    ${codes.map(c => `<div class="voucher">
      <span class="v-img"><img src="${mediaDataUrl(c.it.img)}" alt=""></span>
      <div class="v-body"><b>${esc(c.it.name)}</b>
        <div class="v-tags"><span class="chip chip-meta">${esc(c.it.label)}</span><span class="chip chip-meta">Order ${c.order.id}</span></div></div>
      <div class="code-box masked" data-codebox="acct-${c.order.id}-${c.i}"><code>${maskCode(c.it.code)}</code></div>
      <div class="v-actions">
        <button class="btn btn-sm" data-act="reveal-code" data-idx="acct-${c.order.id}-${c.i}" data-code="${c.it.code}">${IC('eye',15)} Reveal</button>
        <button class="btn btn-ghost btn-sm" data-act="copy-code" data-idx="acct-${c.order.id}-${c.i}" data-copy="${c.it.code}" aria-label="Copy">${IC('copy',15)}</button>
      </div>
    </div>`).join('')}
  </div>`;
}
function accWallet(){
  const w = walletOf(S.user.id);
  const methods = [['jazzcash','JazzCash'],['easypaisa','EasyPaisa'],['nayapay','NayaPay'],['card','Card (demo)']];
  return `<h3>Wallet</h3>
  <div class="wallet-card">
    <div class="wc-l">
      <span class="wc-lbl">${IC('wallet',16)} Available balance</span>
      <span class="w-bal-big" id="w-bal-big">${amt(w.balance)}</span>
      <span class="wc-sub">Use your wallet at checkout for one-click payment — keys are released once an admin approves the order (held amounts are refunded if rejected).</span>
    </div>
    <div class="wc-r">
      <label class="field-label" for="wt-amount">Add money</label>
      <div class="wt-chips">
        ${[500, 1000, 2000, 5000].map(a => `<button type="button" class="chip click wt-chip" data-act="wt-amt" data-amt="${a}">+ ${fmtNum(a)}</button>`).join('')}
      </div>
      <div class="wt-row">
        <input class="field" id="wt-amount" type="number" min="100" step="50" placeholder="Amount in PKR">
        <select class="field" id="wt-method" style="max-width:170px">${methods.map(([v,l]) => `<option value="${v}">${l}</option>`).join('')}</select>
        <button class="btn" data-act="wallet-topup">${IC('plus',16)} Top up</button>
      </div>
      <span class="wc-sub">Demo: top-ups are credited instantly. Live store credits after the JazzCash/EasyPaisa/bank payment confirms.</span>
    </div>
  </div>
  <h4 style="margin-top:4px">Transactions</h4>
  ${w.txns.length ? `<div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Date</th><th>Description</th><th>Reference</th><th class="r">Amount</th><th class="r">Balance</th></tr></thead>
    <tbody>${w.txns.map(t => `<tr>
      <td style="white-space:nowrap">${timeStr(t.at)}</td>
      <td>${esc(t.desc)}</td>
      <td><span class="code-pill">${esc(t.ref || '—')}</span></td>
      <td class="r" style="font-family:var(--ff-heading);font-weight:700;color:${t.amt >= 0 ? 'var(--ok)' : 'var(--danger)'};white-space:nowrap">${t.amt >= 0 ? '+' : '−'} ${amt(Math.abs(t.amt))}</td>
      <td class="r" style="white-space:nowrap">${amt(t.bal)}</td>
    </tr>`).join('')}</tbody>
  </table></div>` : `<p class="muted" style="margin-top:8px">No transactions yet — top up to get started.</p>`}`;
}

/* ================= VIEW: ADMIN DASHBOARD ================= */
function adminGate(){
  const main = `<div class="wrap">
    <div class="empty-wrap" style="margin-top:40px">
      <span class="ic-box">${IC('lock',28)}</span>
      <b>Admin access required</b>
      <p>This dashboard is for CodesDukaan staff. Sign in with the admin testing account to manage products, licence keys, orders and coupons.</p>
      <div class="tag-row" style="justify-content:center">
        <button class="btn" data-act="quick-login" data-email="admin@codesdukaan.pk">${IC('key',16)} Sign in as admin (demo)</button>
        <a class="btn btn-ghost" href="#/account">Go to login</a>
      </div>
      <p class="muted" style="font-size:13.5px">admin@codesdukaan.pk · admin123</p>
    </div>
  </div>`;
  return {name:'admin', title:'Admin', main, bare:true, noindex:true};
}

function viewAdmin(m, q){
  if (!S.user || S.user.role !== 'admin') return adminGate();
  /* Ops dashboard (src/app_ops.js) — ops sections + store management under one shell */
  const main = opsDashboard(q);
  return {name:'admin', title:'Operations dashboard', main, bare:true, noindex:true, after(){ updateSeoPreview(); }};
}

function admOverview(){
  const paid = S.orders.filter(o => o.paid);
  const review = S.orders.filter(o => orderState(o) === 'review');
  const pending = S.orders.filter(o => orderState(o) === 'pending');
  const revenue = paid.reduce((a, o) => a + o.totals.total, 0);
  const ps = poolStats();
  const walletLiab = Object.values(S.wallets || {}).reduce((a, w) => a + (w.balance || 0), 0);
  const lowStock = [];
  for (const p of CATALOG()) for (const v of p.vars) if ((!p.coming && !p.quote_only) && v.p) { const arr = S.keys[v.id] || []; if (!arr.some(k => !k.usedBy)) lowStock.push(`${p.name} — ${VLABEL(p, v)}`); }
  const lowStockPlain = [];
  for (const p of CATALOG()) for (const v of p.vars) if ((!p.coming && !p.quote_only) && v.p) { const st = variantStock(v.id); if (st.total && st.avail <= 1) lowStockPlain.push({p, v, st}); }
  lowStockPlain.sort((a, b) => a.st.avail - b.st.avail);
  return `<h3>Overview</h3>
  <div class="stat-grid">
    <div class="stat-card"><span class="sc-ico">${IC('coins',19)}</span><b>${amt(revenue)}</b><span>Confirmed revenue</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('cart',19)}</span><b>${S.orders.length}</b><span>Orders (${review.length} awaiting approval · ${pending.length} unpaid)</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('user',19)}</span><b>${(S.users || []).filter(u => u.role === 'customer').length}</b><span>Customers</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('key',19)}</span><b>${ps.avail} <span style="font-size:14px;color:var(--muted)">/ ${ps.used} used</span></b><span>Licence keys in stock</span></div>
  </div>
  ${review.length ? `<div class="pending-note" style="margin-bottom:14px">${IC('clock',15)} <b>${review.length} payment${review.length === 1 ? '' : 's'} waiting for your approval</b> — licence keys are not released until you approve. <a href="#/admin?tab=approvals" style="color:var(--brand);font-weight:700">Review now →</a></div>` : ''}
  <div class="dash-row">
    <div>
      <h4>Recent orders</h4>
      ${S.orders.slice(0, 5).map(o => { const st = orderState(o); return `<div class="order-row">
        <div><div class="or-id">${o.id}</div><div class="or-info">${todayStr(o.at)} · ${esc(o.customer.name)} · ${esc(o.paymentName)}</div></div>
        <span class="chip ${st === 'paid' ? 'chip-ok' : st === 'rejected' ? 'chip-danger' : st === 'cancelled' ? 'chip-meta' : 'chip-warn'}">${st === 'paid' ? 'Paid' : st === 'review' ? 'Awaiting approval' : st === 'rejected' ? 'Rejected' : st === 'cancelled' ? 'Cancelled' : 'Awaiting payment'}</span>
        <div class="or-total">${amt(o.totals.total)}</div>
        <a href="#/order/${o.id}">Open →</a>
      </div>`; }).join('')}
    </div>
    <div>
      <h4>Health</h4>
      <div class="quick-col">
        <div class="health-line">${IC('wallet',15)} Wallet liability: <b>${amt(walletLiab)}</b></div>
        <div class="health-line">${IC('key',15)} Keys available: <b>${ps.avail}</b> · used: <b>${ps.used}</b></div>
        <div class="health-line">${IC('tag',15)} Active coupons: <b>${Object.keys(couponsAll()).length}</b></div>
        <div class="health-line">${IC('package',15)} Products live: <b>${CATALOG().filter(p => !p.coming).length}</b> · hidden: <b>${DATA.PRODUCTS.filter(p => p.hidden).length}</b></div>
      </div>
      ${lowStockPlain.length ? `<div class="ky-head" style="margin-top:12px;margin-bottom:0">
        <label class="field-label" style="margin:0">Lowest stock variants</label>
        <div class="pe-stock">${lowStockPlain.slice(0, 5).map(x => `<a class="pe-stock-row" href="#/admin?tab=keys&p=${x.p.id}&v=${x.v.id}" style="text-decoration:none;color:inherit"><span>${esc(x.p.name)} — ${esc(VLABEL(x.p, x.v))}</span>${x.st.avail === 0 ? '<span class="chip chip-warn">Out of stock</span>' : `<span class="chip chip-ok">${x.st.avail} left</span>`}</a>`).join('')}</div>
      </div>` : ''}
      ${lowStock.length ? `<div class="pending-note" style="margin-top:12px">${IC('alert',15)} ${lowStock.length} variant${lowStock.length === 1 ? ' has' : 's have'} no keys left in the pool — orders will use fallback codes until you add keys. <a href="#/admin?tab=keys" style="color:var(--brand);font-weight:700">Manage keys →</a></div>` : ''}
    </div>
  </div>`;
}

/* ----- analytics ----- */
function dayKey(ts){ const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function admAnalytics(){
  const paid = S.orders.filter(o => o.paid);
  const all = S.orders;
  const now = Date.now(), dayMs = 86400000;
  const rev = paid.reduce((a, o) => a + o.totals.total, 0);
  const rev7 = paid.filter(o => (o.paidAt || o.at) > now - 7 * dayMs).reduce((a, o) => a + o.totals.total, 0);
  const revPrev7 = paid.filter(o => { const t = o.paidAt || o.at; return t > now - 14 * dayMs && t <= now - 7 * dayMs; }).reduce((a, o) => a + o.totals.total, 0);
  const growth = revPrev7 ? Math.round((rev7 - revPrev7) / revPrev7 * 100) : null;
  const aov = paid.length ? Math.round(rev / paid.length) : 0;
  const review = all.filter(o => orderState(o) === 'review');
  const rejected = all.filter(o => orderState(o) === 'rejected');
  const pendingP = all.filter(o => orderState(o) === 'pending');

  /* revenue per day, last 14 days */
  const days = [];
  for (let i = 13; i >= 0; i--){
    const d = new Date(now - i * dayMs);
    days.push({key: dayKey(d.getTime()), label: d.toLocaleDateString('en-GB', {day:'numeric', month:'short'}), lbl: d.getDate(), rev: 0, n: 0});
  }
  const idx = Object.fromEntries(days.map((d, i) => [d.key, i]));
  for (const o of paid){
    const k = dayKey(o.paidAt || o.at); if (k in idx){ days[idx[k]].rev += o.totals.total; days[idx[k]].n++; }
  }
  const maxRev = Math.max(1, ...days.map(d => d.rev));
  const bars = days.map(d => {
    const h = Math.round(d.rev / maxRev * 100);
    return `<div class="an-col" title="${d.label}: ${money(d.rev)} (${d.n} order${d.n === 1 ? '' : 's'})">
      <span class="an-val">${d.rev ? '<i>' + fmtNum(Math.round(d.rev / 1000)) + 'k</i>' : ''}</span>
      <span class="an-bar" style="height:${Math.max(3, h)}%"></span>
      <span class="an-day">${d.lbl}</span>
    </div>`;
  }).join('');

  /* payment mix */
  const byPay = {};
  for (const o of paid){ const k = o.paymentName || o.payment || 'Other'; byPay[k] = (byPay[k] || 0) + o.totals.total; }
  const payRows = Object.entries(byPay).sort((a, b) => b[1] - a[1]);
  const payTotal = payRows.reduce((a, r) => a + r[1], 0) || 1;

  /* top products by revenue */
  const byProd = {};
  for (const o of paid) for (const it of o.items){
    const k = it.pid || it.name;
    if (!byProd[k]) byProd[k] = {name: it.name, img: it.img, rev: 0, units: 0};
    byProd[k].rev += it.line; byProd[k].units += it.qty || 1;
  }
  const top = Object.values(byProd).sort((a, b) => b.rev - a.rev).slice(0, 6);
  const topMax = Math.max(1, ...top.map(t => t.rev));

  /* customers */
  const byCust = {};
  for (const o of paid){
    const k = (o.customer.email || o.customer.name || 'guest').toLowerCase();
    if (!byCust[k]) byCust[k] = {name: o.customer.name, email: o.customer.email, rev: 0, n: 0};
    byCust[k].rev += o.totals.total; byCust[k].n++;
  }
  const topCust = Object.values(byCust).sort((a, b) => b.rev - a.rev).slice(0, 5);

  /* funnel */
  const funnel = [
    ['Orders received', all.length, ''],
    ['Awaiting customer payment', pendingP.length, 'warn'],
    ['Awaiting admin approval', review.length, 'warn'],
    ['Approved & released', paid.length, 'ok'],
    ['Rejected / cancelled', rejected.length + all.filter(o => orderState(o) === 'cancelled').length, 'danger'],
  ];
  const conv = all.length ? Math.round(paid.length / all.length * 100) : 0;
  const ps = poolStats();

  return `<h3>Analytics</h3>
  <p class="muted" style="font-size:14px;margin-top:-4px">Live figures from this browser's demo data — confirmed revenue only counts orders you have approved.</p>
  <div class="stat-grid">
    <div class="stat-card"><span class="sc-ico">${IC('coins',19)}</span><b>${amt(rev)}</b><span>Confirmed revenue (all time)</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('trend',19)}</span><b>${amt(rev7)}</b><span>Last 7 days${growth === null ? '' : ` · <span style="color:${growth >= 0 ? 'var(--ok)' : 'var(--danger)'}">${growth >= 0 ? '▲' : '▼'} ${Math.abs(growth)}%</span> vs prior week`}</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('cart',19)}</span><b>${aov ? amt(aov) : '—'}</b><span>Average order value (${paid.length} paid)</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('shieldCheck',19)}</span><b>${conv}%</b><span>Orders approved (${paid.length}/${all.length}) · ${review.length} in queue</span></div>
  </div>

  <div class="dash-row" style="margin-top:4px">
    <div>
      <h4>Revenue — last 14 days</h4>
      <div class="an-chart">${bars}</div>
      <div class="an-legend"><span>${IC('trend',13)} Peak day: <b>${amt(maxRev === 1 ? 0 : maxRev)}</b></span><span>Bars show confirmed revenue per day (PKR thousands)</span></div>
    </div>
    <div>
      <h4>Order funnel</h4>
      <div class="fun-list">
        ${funnel.map(([lbl, n, cls]) => `<div class="fun-row"><span class="fun-lbl">${lbl}</span><span class="fun-bar"><i class="${cls}" style="width:${all.length ? Math.max(4, Math.round(n / all.length * 100)) : 4}%"></i></span><b>${n}</b></div>`).join('')}
      </div>
      <h4 style="margin-top:18px">Stock health</h4>
      <div class="quick-col">
        <div class="health-line">${IC('key',15)} Keys available: <b>${ps.avail}</b> · used: <b>${ps.used}</b></div>
        <div class="health-line">${IC('wallet',15)} Wallet liability: <b>${amt(Object.values(S.wallets || {}).reduce((a, w) => a + (w.balance || 0), 0))}</b></div>
        <div class="health-line">${IC('user',15)} Customers: <b>${(S.users || []).filter(u => u.role === 'customer').length}</b></div>
      </div>
    </div>
  </div>

  <div class="dash-row" style="margin-top:20px">
    <div>
      <h4>Top products by revenue</h4>
      <div class="fun-list">
        ${top.length ? top.map(t => `<div class="fun-row"><span class="fun-lbl tp-l">${t.img ? `<img src="${mediaDataUrl(t.img) || ''}" alt="">` : ''}${esc(t.name)}</span><span class="fun-bar"><i class="ok" style="width:${Math.max(4, Math.round(t.rev / topMax * 100))}%"></i></span><b>${amt(t.rev)}</b><span class="tp-u">${t.units} unit${t.units === 1 ? '' : 's'}</span></div>`).join('') : '<p class="muted">No paid orders yet.</p>'}
      </div>
    </div>
    <div>
      <h4>Payment methods</h4>
      <div class="fun-list">
        ${payRows.length ? payRows.map(([k, val]) => `<div class="fun-row"><span class="fun-lbl">${esc(k)}</span><span class="fun-bar"><i class="warn" style="width:${Math.max(4, Math.round(val / payTotal * 100))}%"></i></span><b>${Math.round(val / payTotal * 100)}%</b><span class="tp-u">${amt(val)}</span></div>`).join('') : '<p class="muted">No paid orders yet.</p>'}
      </div>
    </div>
  </div>

  <h4 style="margin-top:20px">Top customers</h4>
  <div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Customer</th><th>Email</th><th class="r">Paid orders</th><th class="r">Lifetime value</th></tr></thead>
    <tbody>${topCust.length ? topCust.map(c => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.email || '—')}</td><td class="r">${c.n}</td><td class="r" style="font-family:var(--ff-heading);font-weight:700">${amt(c.rev)}</td></tr>`).join('') : `<tr><td colspan="4" class="muted">No paid orders yet.</td></tr>`}</tbody>
  </table></div>`;
}

/* ----- approvals queue ----- */
function admApprovals(){
  const queued = S.orders.filter(o => orderState(o) === 'review');
  return `<h3>Approvals <span class="chip chip-warn" style="margin-left:6px">${queued.length} waiting</span></h3>
  <p class="muted" style="font-size:14px;margin-top:-4px">Licence keys are delivered <b style="color:#ddd">only after you approve</b>. Approving assigns a key per item from the pool and reveals the codes to the customer instantly. Rejecting cancels the order${' '}— wallet payments are refunded automatically.</p>
  ${queued.length ? `<div class="appr-list">${queued.map(o => `<div class="appr-card">
    <div class="appr-h">
      <div>
        <b class="or-id">${o.id}</b>
        <div class="or-info">${timeStr(o.proofAt || o.at)} · ${esc(o.customer.name)} · ${esc(o.customer.email)}${o.customer.phone ? ' · ' + esc(o.customer.phone) : ''}</div>
      </div>
      <span class="chip chip-warn">${IC('clock',13)} Awaiting approval</span>
    </div>
    <div class="appr-b">
      <div>
        ${o.items.map(it => `<div class="appr-item"><span>${esc(it.name)} — ${esc(it.label)}${it.qty > 1 ? ' × ' + it.qty : ''}</span><b>${amt(it.line)}</b></div>`).join('')}
        <div class="appr-tot"><span>${esc(o.paymentName)}${o.txnRef ? ` · ref <span class="code-pill">${esc(o.txnRef)}</span>` : ' · no transaction ref supplied'}</span><b>${amt(o.totals.total)}</b></div>
        ${o.held ? `<div class="muted" style="font-size:13px;margin-top:6px">${IC('wallet',13)} Wallet payment — amount already held. Rejecting refunds it automatically.</div>` : ''}
      </div>
      <div class="appr-acts">
        <button class="btn" data-act="adm-approve" data-id="${o.id}">${IC('checkCircle',16)} Approve — release keys</button>
        <button class="btn btn-danger" data-act="adm-reject-open" data-id="${o.id}">${IC('x',16)} Reject</button>
        <a class="btn btn-ghost btn-sm" href="#/order/${o.id}">Open order →</a>
      </div>
    </div>
  </div>`).join('')}</div>` : `<div class="acc-empty"><span class="ic-box">${IC('checkCircle',24)}</span><b>Queue is clear</b><p>No payments are waiting for approval. New submissions from customers will appear here.</p><a class="btn btn-sm" href="#/admin?tab=orders">View all orders</a></div>`}`;
}


/* ---------- stock & seo helpers ---------- */
function variantStock(vid){
  const arr = S.keys[vid] || [];
  const used = arr.filter(k => k.usedBy).length;
  return {avail: arr.length - used, used, total: arr.length};
}
function productStock(p){
  let avail = 0, used = 0, total = 0;
  for (const v of (p.vars || [])){ const s = variantStock(v.id); avail += s.avail; used += s.used; total += s.total; }
  return {avail, used, total};
}
function stockChip(s, small){
  if (!s.total) return `<span class="chip chip-meta">${IC('key',12)} No keys yet</span>`;
  if (s.avail > 0) return `<span class="chip chip-ok">${s.avail} available</span>`;
  return `<span class="chip chip-warn">Out of stock</span>`;
}
function stockCell(p){
  const s = productStock(p);
  if (!s.total) return `<div class="stock-cell"><span class="chip chip-meta">${IC('key',12)} No keys yet</span><span class="muted">Add keys in Licence keys tab</span></div>`;
  if (s.avail > 0) return `<div class="stock-cell"><span class="chip chip-ok">${s.avail} available</span><span class="muted">${s.used} sold · ${s.total} in pool</span></div>`;
  return `<div class="stock-cell"><span class="chip chip-warn">0 in stock</span><span class="muted stock-empty">${s.used} sold · ${s.total} in pool</span></div>`;
}
function productSeo(p){
  const ov = (S.padmin && S.padmin[p.id] && S.padmin[p.id].seo) || p.seo || {};
  const t = (ov.title || '').trim();
  const d = (ov.description || '').trim();
  const k = (ov.keywords || '').trim();
  const slug = effectiveProductSlug(p);
  const defTitle = tplTitle(seoSettings().tpl, { title: p.name, store: SITE.name });
  const defDesc = (p.blurb || p.desc || '').trim().replace(/\s+/g, ' ').slice(0, 160) || ('Buy ' + p.name + ' in Pakistan from CodesDukaan with instant delivery and best rates.');
  const alts = (ov.alts && typeof ov.alts === 'object') ? ov.alts : {};
  return {
    title: t || p.name,
    description: d || defDesc,
    keywords: k,
    slug,
    custom: !!(t || d || k),
    noindex: !!ov.noindex,
    alt: (ov.alt || '').trim(),
    alts,
    defTitle, defDesc,
  };
}
function categorySeo(c){
  if (!c) return null;
  const ov = S.cadmin && S.cadmin[c.slug];
  const seo = (ov && ov.seo) || {};
  const t = (seo.title || '').trim();
  const d = (seo.description || '').trim();
  const k = (seo.keywords || '').trim();
  const slug = effectiveCategorySlug(c);
  const defTitle = tplTitle(seoSettings().tpl, { title: c.name, store: SITE.name });
  const defDesc = (c.blurb || '').trim().replace(/\s+/g, ' ').slice(0, 160) || ('Browse ' + c.name + ' products at CodesDukaan — best rates in Pakistan.');
  return {
    title: t || c.name,
    description: d || defDesc,
    keywords: k,
    slug,
    custom: !!(t || d || k),
    noindex: !!seo.noindex,
    alt: (seo.alt || '').trim(),
    defTitle, defDesc,
  };
}
function seoSlug(p){ return effectiveProductSlug(p); }
function seoPreviewHTML(title, desc, kw, slug){
  const u = 'https://codesdukaan.pk/products/' + encodeURIComponent(slug || 'product');
  return `<div class="seo-preview"><span class="seo-prev-url">${esc(u)}</span><span class="seo-prev-title">${esc(title)}</span><span class="seo-prev-desc">${esc(desc)}</span>${kw ? `<div class="seo-prev-kw">Keywords: <b>${esc(kw)}</b></div>` : ''}</div>`;
}
function syncSeoPreview(prefix, p, customTitle, customDesc, customKw){
  const tI = document.getElementById(prefix + '-seo-title');
  const dI = document.getElementById(prefix + '-seo-desc');
  const kI = document.getElementById(prefix + '-seo-keywords');
  const slugEl = document.getElementById(prefix + '-slug');
  const nameEl = document.getElementById(prefix + '-name');
  const blurbEl = document.getElementById(prefix + '-blurb');
  const nameVal = nameEl && nameEl.value.trim() ? nameEl.value.trim() : '';
  const blurbVal = blurbEl && blurbEl.value.trim() ? blurbEl.value.trim() : '';
  const slug = (slugEl && slugEl.value.trim()) ? slugify(slugEl.value.trim()) : seoSlug(p);
  const baseTitle = nameVal || (p.name || '');
  const t = (tI && tI.value.trim()) ? tI.value.trim() : tplTitle(seoSettings().tpl, { title: baseTitle, store: SITE.name });
  const d = (dI && dI.value.trim()) || blurbVal || customDesc || ((p.blurb || p.desc || '').trim().slice(0, 160) || 'Add a short blurb for this product.');
  const k = kI && kI.value.trim() ? kI.value.trim() : '';
  const el = document.getElementById(prefix + '-seo-preview');
  if (el) el.innerHTML = seoPreviewHTML(t, d, k, slug);
  const prevEl = document.getElementById(prefix + '-slug-prev');
  if (prevEl) prevEl.textContent = slug;
  setSeoCount(prefix + '-seo-title', (tI ? tI.value : '').length, 60);
  setSeoCount(prefix + '-seo-desc', (dI ? dI.value : '').length, 160);
  setSeoCount(prefix + '-seo-keywords', (kI ? kI.value : '').length, 100);
}
function setSeoCount(id, len, max){
  const el = document.getElementById(id + '-count');
  if (!el) return;
  el.textContent = len + ' / ' + max;
  el.classList.toggle('warn', len > max);
}
function wireSeoBlock(prefix, p, customTitle, customDesc, customKw){
  const ids = ['seo-title', 'seo-desc', 'seo-keywords', 'slug', 'alt', 'name', 'blurb'].map(x => prefix + '-' + x);
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('input', () => syncSeoPreview(prefix, p, customTitle, customDesc, customKw)); });
  syncSeoPreview(prefix, p, customTitle, customDesc, customKw);
}
function syncBannerPreview(){
  const sel = document.getElementById('np-img');
  const uploaded = sel && sel.dataset.uploadedImage ? sel.dataset.uploadedImage : '';
  const url = uploaded || (sel && sel.value ? mediaDataUrl(sel.value) : '');
  for (const id of ['np-banner-preview','np-hero-img']){
    const el = document.getElementById(id);
    if (!el) continue;
    if (id === 'np-hero-img'){ el.src = url; el.onerror = () => { el.style.display = 'none'; }; el.style.display = url ? 'block' : 'none'; continue; }
    el.innerHTML = url ? `<img src="${url}" alt="">` : `<div class="ph">${IC('image',24)}</div>`;
  }
}
/* ---------- sale chip helper ---------- */
function saleChipFor(p, ov){
  const legacyCount = ov.varSale ? Object.keys(ov.varSale).length : 0;
  const listCount = ov.variants ? ov.variants.filter(v => v && v.sale != null).length : 0;
  const total = legacyCount + listCount;
  const saleParts = [];
  if (ov.sale) saleParts.push('whole product · ' + saveSaleLabel(p));
  if (total) saleParts.push(total + ' variant' + (total === 1 ? '' : 's') + ' overridden');
  if (!saleParts.length) return '';
  return ` <span class="chip chip-tag" style="font-size:10.5px;padding:1px 6px">Sale · ${esc(saleParts.join(' + '))}</span>`;
}
/* ----- products & categories ----- */
/* ----- media library ----- */
function addMediaItem(file, dataUrl, title, alt){
  if (!S.media) S.media = [];
  const name = (file && file.name) ? file.name : 'image.webp';
  const key = 'm-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cleanTitle = (title || name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_\s]+/g, ' ').trim()) || 'Image';
  const it = { key, name, dataUrl, title: cleanTitle, alt: (alt || '').trim(), url: null, at: new Date().toISOString() };
  S.media.push(it);
  saveState();
  return it;
}
function mediaGridHTML(){
  const uploaded = mediaList();
  const builtins = Object.keys(IMG).filter(k=>k!=='icon'&&k!=='logo');
  const cards = uploaded.map(it => {
    const url = it.url || defaultMediaUrl(it.key);
    return `<div class="media-card" data-media="${it.key}">
      <div class="media-thumb"><img src="${it.dataUrl}" alt="${esc(it.alt || it.title || it.name)}" loading="lazy"><span class="media-chip media-chip-upload">Uploaded</span></div>
      <div class="media-card-body">
        <b class="media-name">${esc(it.title || it.name)}</b>
        <span class="media-meta-line" title="${esc(url)}">${esc(maskUrl(url))}</span>
        <span class="media-meta-line" title="${esc(it.alt || '')}">${it.alt ? esc(it.alt) : '<em>no alt text</em>'}</span>
        <div class="media-actions">
          <button class="btn btn-sm btn-ghost" data-act="media-edit" data-key="${it.key}">${IC('settings',13)} Edit</button>
        </div>
      </div>
    </div>`;
  }).join('');
  const builtinCards = builtins.map(k => {
    const ov = (S.mediaMeta||{})[k] || {};
    const url = ov.url || defaultMediaUrl(k);
    return `<div class="media-card" data-media="${k}">
      <div class="media-thumb"><img src="${IMG[k]}" alt="${esc(ov.alt || k)}" loading="lazy"><span class="media-chip media-chip-builtin">Built-in</span></div>
      <div class="media-card-body">
        <b class="media-name">${esc(ov.title || k)}</b>
        <span class="media-meta-line" title="${esc(url)}">${esc(maskUrl(url))}</span>
        <span class="media-meta-line" title="${esc(ov.alt || '')}">${ov.alt ? esc(ov.alt) : '<em>no alt text</em>'}</span>
        <div class="media-actions">
          <button class="btn btn-sm btn-ghost" data-act="media-edit" data-key="${k}">${IC('settings',13)} Edit</button>
        </div>
      </div>
    </div>`;
  }).join('');
  return (uploaded.length + builtins.length === 0) ? `<p class="muted">No images yet — upload one above.</p>` : cards + builtinCards;
}
function maskUrl(u){ if (!u) return ''; if (u.length <= 46) return u; const head = u.slice(0, 26); const tail = u.slice(-14); return head + ' … ' + tail; }
function admMedia(){
  const n = mediaList().length;
  return `<div class="media-page">
    <div class="media-head">
      <div>
        <h3>Media library</h3>
        <p class="sec-lede" style="margin-top:-2px">Images uploaded here are available everywhere in the store — product banners, variants, categories and the OG share card. Set <b>title</b>, <b>URL</b> and <b>alt text</b> per image — the alt text is used for SEO on the storefront.</p>
      </div>
      <div class="tag-row" style="margin:6px 0 0">
        <button class="btn" data-act="media-upload-open">${IC('upload',15)} Upload images</button>
      </div>
    </div>
    <div class="media-drop" data-media-drop role="button" tabindex="0" data-act="media-upload-open">${IC('upload',20)}<b>Drop images here</b><span>or click to choose files · PNG / JPG / WebP</span></div>
    <input type="file" id="media-file-input" accept="image/*" multiple hidden aria-label="Upload images" data-image-upload="media-upload">
    <div class="media-count"><span class="chip chip-ok">${n} uploaded</span><span class="chip chip-meta">${Object.keys(IMG).filter(k=>k!=='icon'&&k!=='logo').length} built-in</span></div>
    <div class="media-grid">${mediaGridHTML()}</div>
  </div>`;
}
function mediaEditModal(key){
  const it = mediaItem(key);
  const ov = (S.mediaMeta || {})[key] || {};
  const title = it ? (it.title || it.name) : (ov.title || key);
  const alt = it ? (it.alt || '') : (ov.alt || '');
  const url = it ? (it.url || defaultMediaUrl(it.key)) : (ov.url || defaultMediaUrl(key));
  const img = it ? it.dataUrl : (IMG[key] || '');
  const isUpload = !!it;
  return `<div class="modal-wrap show" role="dialog" aria-modal="true" aria-label="Edit media">
    <div class="m-back" data-act="close-ov"></div>
    <div class="modal" style="width:min(560px,100%)">
      <button class="icon-btn modal-x" data-act="close-ov" aria-label="Close">${IC('x',16)}</button>
      <div class="adm-modal">
        <h3 class="adm-mtitle">${isUpload ? 'Uploaded' : 'Built-in'} image</h3>
        <div class="media-edit-preview"><img src="${img}" alt="${esc(title)}"></div>
        <div class="media-field" data-field-group="media">
          <label class="field-label" for="media-title">Title</label>
          <input class="field" id="media-title" value="${esc(title)}" maxlength="120" placeholder="Image title">
        </div>
        <div class="media-field" data-field-group="media">
          <label class="field-label" for="media-url">Image URL</label>
          <input class="field" id="media-url" value="${esc(url)}" maxlength="300" spellcheck="false" placeholder="https://…/images/img.webp">
          <p class="muted" style="font-size:11.5px;margin:4px 0 0">Used in OG share cards, JSON-LD and copy actions.</p>
        </div>
        <div class="media-field" data-field-group="media">
          <label class="field-label" for="media-alt">Alt text <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:500">(SEO)</span></label>
          <input class="field" id="media-alt" value="${esc(alt)}" maxlength="200" placeholder="What the image shows — used for search engines and screen readers">
          <p class="muted" style="font-size:11.5px;margin:4px 0 0">Shown on the storefront for products and categories using this image.</p>
        </div>
        <div class="tag-row" style="margin-top:14px">
          <button class="btn" data-act="media-save" data-key="${key}">${IC('check',15)} Save</button>
          <button class="btn btn-ghost" data-act="media-copy" data-key="${key}">${IC('copy',14)} Copy URL</button>
          ${isUpload ? `<button class="btn btn-ghost" data-act="media-del" data-key="${key}" style="margin-left:auto;color:#ff9d9d">${IC('trash',14)} Delete</button>` : ``}
        </div>
      </div>
    </div>
  </div>`;
}
function mediaCopyUrl(key){
  const url = mediaUrl(key) || (mediaItem(key) ? mediaItem(key).url : (S.mediaMeta?.[key]?.url) || defaultMediaUrl(key));
  if (url){ _clip(url); toast('Image URL copied', 'ok'); }
}

function imageOptions(selected){
  const builtins = Object.keys(IMG).filter(k=>k!=='icon'&&k!=='logo').map(k=>`<option value="${k}" ${selected===k?'selected':''}>${esc(k.replace(/^live-/,'Live site · '))}</option>`).join('');
  const uploads = mediaList().map(it => `<option value="${it.key}" ${selected===it.key?'selected':''}>${esc(it.title || it.name || 'Uploaded image')}</option>`).join('');
  const orphanUpload = (selected && selected.startsWith('m-') && !mediaList().some(x => x.key === selected)) ? `<option value="${esc(selected)}" selected>Deleted image (${esc(selected)})</option>` : '';
  return [`<option value="">Use live product default</option>`,
    uploads ? `<optgroup label="Media library · Uploaded">${uploads}</optgroup>` : '',
    builtins ? `<optgroup label="Built-in artwork">${builtins}</optgroup>` : '',
    (selected && selected.startsWith('data:')) ? `<option value="${esc(selected)}" selected>Uploaded image</option>` : '',
    orphanUpload].join('');
}
function productImage(p){ const ov=S.padmin?.[p.id]||{}; const src=Object.prototype.hasOwnProperty.call(ov,'image')?ov.image:(p.image||p.img); return src==='__original__'?mediaDataUrl(p.img):(src?mediaDataUrl(src):(mediaDataUrl(p.img)||'')); }
function vImage(p,v){ return (S.padmin?.[p.id]?.vimages||{})[v.id]||p.vimages?.[v.id]||''; }
function imageSrc(src,p){ return src?mediaDataUrl(src):productImage(p); }
function admProducts(){
  const prods = DATA.PRODUCTS;
  return `<h3>Products <button class="btn btn-sm" style="margin-left:auto" data-act="adm-np-open">${IC('plus',15)} Add product</button></h3>
  <div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Product</th><th>Category</th><th class="r">Variants</th><th class="r">Price range</th><th class="r">Stock (keys)</th><th>Status</th><th class="r">Actions</th></tr></thead>
    <tbody>
      ${prods.map(p => {
        const cat = catOf(p.cat);
        const ov = S.padmin[p.id] || {};
        const isNew = !!p.custom;
        const seo = productSeo(p);
        return `<tr>
          <td><div class="ot-prod"><img src="${productImage(p)}" alt="">
            <div><b>${esc(p.name)}</b>${isNew ? ' <span class="chip chip-tag" style="font-size:10.5px;padding:1px 6px">New</span>' : ''}${ov.name || ov.prices || ov.sale || ov.variants ? ' <span class="chip chip-meta" style="font-size:10.5px;padding:1px 6px">Edited</span>' : ''}${saleChipFor(p, ov)}${seo.custom ? ' <span class="chip chip-meta" style="font-size:10.5px;padding:1px 6px" title="SEO details customized for this product">SEO</span>' : ''}
            <div class="ot-tags"><span class="muted" style="font-size:12.5px">${esc(p.platform || '')} · ${esc(p.region || '')}</span></div></div></div></td>
          <td>${esc(cat ? cat.name : p.cat)}</td>
          <td class="r">${p.vars.length}</td>
          <td class="r" style="white-space:nowrap">${(function(){
            if (p.quote_only) return 'Quote';
            if (p.coming || !p.vars.length) return '—';
            const lbl = p.min === p.max ? amt(p.min) : amt(p.min) + ' – ' + amt(p.max);
            const sale = productSale(p);
            if (sale && sale.fromSale != null && sale.fromSale < p.min) {
              const slbl = p.min === p.max ? amt(sale.fromSale) : amt(sale.fromSale) + ' – ' + amt(sale.toSale);
              return `${slbl} <s class="was" style="font-size:12px">${lbl}</s>`;
            }
            return lbl;
          })()}</td>
          <td class="r">${stockCell(p)}</td>
          <td>${p.hidden ? '<span class="chip chip-meta">Hidden</span>' : p.coming ? '<span class="chip chip-warn">Coming soon</span>' : p.quote_only ? '<span class="chip chip-meta">Quote only</span>' : '<span class="chip chip-ok">Live</span>'}</td>
          <td class="r" style="white-space:nowrap">
            <button class="btn btn-sm btn-ghost" data-act="adm-p-edit" data-pid="${p.id}">${IC('settings',14)} Edit</button>
            <button class="btn btn-sm btn-ghost" data-act="adm-p-hide" data-pid="${p.id}" title="${p.hidden ? 'Show in store' : 'Hide from store'}">${p.hidden ? IC('eye',14) : IC('eyeOff',14)}</button>
            ${isNew ? `<button class="btn btn-sm btn-ghost" data-act="adm-p-del" data-pid="${p.id}" title="Delete product">${IC('trash',14)}</button>` : ''}
          </td>
        </tr>`;
      }).join('')}
    </tbody>
  </table></div>
  <p class="muted" style="font-size:13px;margin-top:10px">Stock shows the keys available in this browser's licence pool — not a fixed quantity. Add keys under <b style="color:#ddd">Licence keys</b> per variant. Artwork, pricing, visibility and SEO details are edited per product. Changes save in this browser and reset with the demo reset control.</p>
  ${admCategories()}`;
}
function admCategories(){
 return `<section class="content-sec" style="margin-top:34px"><div class="sec-head"><h3>Categories <button class="btn btn-sm" style="margin-left:auto" data-act="adm-cat-new">${IC('plus',15)} Add category</button></h3></div><div class="pgrid">${DATA.CATS.map(c=>`<article class="pcard" style="padding:14px"><div style="display:flex;gap:12px;align-items:center">${c.image?`<img src="${imageSrc(c.image)}" style="width:56px;height:56px;object-fit:cover;border-radius:var(--radius-md)" alt="">`:`<span class="cd-platform-logo cd-mark-${c.slug}">${cdPlatformMark(c.slug)}</span>`}<div><b>${esc(c.name)}</b><div class="muted">${esc(c.slug)} · ${CATALOG().filter(p=>p.cat===c.slug).length} products ${c.hidden?'· hidden':''}</div></div></div><div class="tag-row" style="margin-top:12px"><button class="btn btn-sm btn-ghost" data-act="adm-cat-edit" data-slug="${c.slug}">Edit</button><button class="btn btn-sm btn-ghost" data-act="adm-cat-hide" data-slug="${c.slug}">${c.hidden?'Show':'Hide'}</button>${c.custom?`<button class="btn btn-sm btn-ghost" data-act="adm-cat-del" data-slug="${c.slug}">Delete</button>`:''}</div></article>`).join('')}</div></section>`;
}
function admOpenCategory(slug){
 const c=DATA.CATS.find(x=>x.slug===slug); const edit=!!c; const x=c||{slug:'',name:'',blurb:'',image:''};
 const seo=(c && S.cadmin[c.slug] && S.cadmin[c.slug].seo) || {};
 ovRoot().innerHTML=`<div class="modal-wrap show" role="dialog" aria-modal="true"><div class="m-back" data-act="close-ov"></div><div class="modal" style="width:min(720px,100%)"><button class="icon-btn modal-x" data-act="close-ov">${IC('x',16)}</button><div class="adm-modal"><h3 class="adm-mtitle">${edit?'Edit':'Add'} category</h3><label class="field-label">Category name *</label><input class="field" id="cat-name" value="${esc(x.name)}" placeholder="PlayStation"><label class="field-label" style="margin-top:10px">Description</label><input class="field" id="cat-blurb" value="${esc(x.blurb||'')}"><label class="field-label" style="margin-top:10px">Live-site category/product artwork</label><select class="field" id="cat-image">${imageOptions(x.image||'')}</select><label class="field-label">Or upload image<input class="field" type="file" accept="image/*" data-image-upload="category" data-slug="${esc(x.slug)}"></label>
<h3 class="adm-msubtitle">SEO</h3>
<div class="seo-grid" style="margin-top:6px">
  <div><label class="field-label" for="cat-seo-title">SEO title</label><input class="field" id="cat-seo-title" value="${esc(seo.title||'')}" placeholder="${esc(c ? tplTitle(seoSettings().tpl, { title: c.name, store: SITE.name }) : 'e.g. PlayStation — CodesDukaan.pk')}" maxlength="120"><div class="seo-count" id="cat-seo-title-count">0 / 60</div></div>
  <div><label class="field-label" for="cat-seo-keywords">Keywords</label><input class="field" id="cat-seo-keywords" value="${esc(seo.keywords||'')}" placeholder="${esc(c ? c.name : 'PlayStation, PSN')}, digital code, ..." maxlength="200"><div class="seo-count" id="cat-seo-keywords-count">0 / 100</div></div>
  <div style="grid-column:1/-1"><label class="field-label" for="cat-seo-desc">Meta description</label><textarea class="field" id="cat-seo-desc" rows="3" maxlength="200" placeholder="Short SEO-friendly summary shown in search results">${esc(seo.description||'')}</textarea><div class="seo-count" id="cat-seo-desc-count">0 / 160</div></div>
  <div style="grid-column:1/-1">
    <label class="field-label" for="cat-slug">Custom URL slug</label>
    <div class="slug-row">
      <input class="field" id="cat-slug" value="${esc(seo.slug||'')}" placeholder="${esc(c ? effectiveCategorySlug(c) : 'e.g. playstation')}" autocomplete="off" spellcheck="false">
      <button class="btn btn-ghost btn-sm" id="cat-slug-gen" type="button" title="Generate from the category name">${IC('refresh',14)} Generate</button>
    </div>
    <p class="muted" style="font-size:11.5px;margin:4px 0 0">URL path: <b>/categories/</b><span id="cat-slug-prev">${esc(c ? effectiveCategorySlug(c) : '')}</span> — changing the slug keeps the old URL as a redirect.</p>
  </div>
  <div style="grid-column:1/-1"><label class="field-label" for="cat-alt">Image alt text</label><input class="field" id="cat-alt" value="${esc(seo.alt||'')}" placeholder="${esc(c ? c.name : 'Category image description')}" maxlength="200"></div>
  <label class="seo-noindex"><input type="checkbox" class="checkbox" id="cat-noindex" ${seo.noindex ? 'checked' : ''}><span><b>Hide from search engines</b><small>noindex — keeps this category out of the sitemap and search results.</small></span></label>
</div>
<div id="cat-seo-preview"></div>
<div class="tag-row" style="margin-top:16px"><button class="btn" data-act="adm-cat-save" data-slug="${esc(x.slug)}" data-edit="${edit?'1':'0'}">Save category</button><button class="btn btn-ghost" data-act="close-ov">Cancel</button></div></div></div></div>`;
 document.body.style.overflow='hidden';
 document.getElementById('cat-slug-gen')?.addEventListener('click', () => {
   const name = (document.getElementById('cat-name')?.value || '').trim() || (c ? c.name : '') || '';
   const inp = document.getElementById('cat-slug');
   if (inp){ inp.value = slugify(name); inp.dispatchEvent(new Event('input', { bubbles: true })); }
 });
 // live SERP-style preview
 const syncCatPreview = () => {
   const slug = (document.getElementById('cat-slug')?.value || '').trim() ? slugify(document.getElementById('cat-slug').value.trim()) : (c ? effectiveCategorySlug(c) : slugify(document.getElementById('cat-name')?.value || ''));
   const name = (document.getElementById('cat-name')?.value || '').trim() || (c ? c.name : '');
   const tI = document.getElementById('cat-seo-title');
   const dI = document.getElementById('cat-seo-desc');
   const kI = document.getElementById('cat-seo-keywords');
   const title = (tI && tI.value.trim()) ? tI.value.trim() : tplTitle(seoSettings().tpl, { title: name, store: SITE.name });
   const desc = (dI && dI.value.trim()) ? dI.value.trim() : (document.getElementById('cat-blurb')?.value.trim() || '') || (c ? (c.blurb || '').slice(0,160) : 'Short summary shown in search results');
   const k = kI && kI.value.trim() ? kI.value.trim() : '';
   const el = document.getElementById('cat-seo-preview');
   if (el) el.innerHTML = `<div class="seo-preview"><span class="seo-prev-url">${esc('https://codesdukaan.pk/categories/' + slug)}</span><span class="seo-prev-title">${esc(title)}</span><span class="seo-prev-desc">${esc(desc)}</span>${k ? `<div class="seo-prev-kw">Keywords: <b>${esc(k)}</b></div>` : ''}</div>`;
   const prev = document.getElementById('cat-slug-prev'); if (prev) prev.textContent = slug;
   setSeoCount('cat-seo-title', (tI ? tI.value : '').length, 60);
   setSeoCount('cat-seo-desc', (dI ? dI.value : '').length, 160);
   setSeoCount('cat-seo-keywords', (kI ? kI.value : '').length, 100);
 };
 ['cat-name','cat-blurb','cat-seo-title','cat-seo-desc','cat-seo-keywords','cat-slug'].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('input', syncCatPreview); });
 syncCatPreview();
}
function admSaveCategory(slug,edit){
 const name=document.getElementById('cat-name').value.trim(), blurb=document.getElementById('cat-blurb').value.trim(), image=document.getElementById('cat-image').value;
 if(!name){toast('Enter a category name','err');return;}
 if(edit){
   const prev = effectiveCategorySlug(DATA.CATS.find(x=>x.slug===slug) || {slug});
   const seoP = { title: (document.getElementById('cat-seo-title')?.value || '').trim(), description: (document.getElementById('cat-seo-desc')?.value || '').trim(), keywords: (document.getElementById('cat-seo-keywords')?.value || '').trim(), alt: (document.getElementById('cat-alt')?.value || '').trim() };
   const slugIn = (document.getElementById('cat-slug')?.value || '').trim();
   const newSlug = slugIn ? slugify(slugIn) : '';
   if (newSlug) seoP.slug = newSlug;
   if (document.getElementById('cat-noindex')?.checked) seoP.noindex = true;
   const seoClean = Object.fromEntries(Object.entries(seoP).filter(([,v]) => v));
   const c=S.cadmin[slug]||{}; c.name=name; c.blurb=blurb; c.image=image;
   if (Object.keys(seoClean).length) c.seo=seoClean; else delete c.seo;
   S.cadmin[slug]=c;
   // auto 301: remember the old URL
   const targetSlug = newSlug || slug;
   if (prev && targetSlug && prev !== targetSlug){
     S.redirects = seoRedirects().filter(r => !(r.cslug === slug && r.type === 'category'));
     S.redirects.push({ from: prev, to: targetSlug, type: 'category', cslug: slug, at: new Date().toISOString() });
   }
 } else {
   const newSlug = (document.getElementById('cat-slug')?.value || '').trim() ? slugify(document.getElementById('cat-slug').value.trim()) : slugify(name) || ('custom-'+Date.now().toString(36));
   const seoOut = {};
   const t = (document.getElementById('cat-seo-title')?.value || '').trim();
   const d = (document.getElementById('cat-seo-desc')?.value || '').trim();
   const k = (document.getElementById('cat-seo-keywords')?.value || '').trim();
   const alt = (document.getElementById('cat-alt')?.value || '').trim();
   if (t) seoOut.title = t; if (d) seoOut.description = d; if (k) seoOut.keywords = k; if (alt) seoOut.alt = alt;
   if (document.getElementById('cat-noindex')?.checked) seoOut.noindex = true;
   const key = newSlug;
   S.cnew.push({slug: key, name, blurb: blurb || 'Browse products in this category.', icon: 'software', image, custom: true, ...(Object.keys(seoOut).length ? { seo: seoOut } : {})});
   // persist the slug explicitly so applyAdminEdits keeps it
   S.cadmin[key] = Object.assign({}, S.cadmin[key] || {}, { seo: Object.assign({}, seoOut, { slug: newSlug }) });
 }
 saveState();applyAdminEdits();closeOverlays();toast('Category saved','ok');render();
}
function admOpenEdit(pid){
  const p = DATA.PRODUCTS.find(x => x.id === pid); if (!p) return;
  const ov = S.padmin[pid] || {};
  const seo = productSeo(p);
  const ovOpt = (ov.image ?? p.image ?? p.img) === '__original__' ? p.img : (ov.image ?? p.image ?? p.img);
  const sale = p.sale && p.sale.on ? p.sale : null;
  const catName = catOf(p.cat)?.name || p.cat;
  const hasSale = !!sale;
  const seoTitleN = seo.custom ? (ov.seo?.title || p.seo?.title || '') : '';
  const seoDescN = seo.custom ? (ov.seo?.description || p.seo?.description || '') : '';
  const seoKwN = seo.custom ? (ov.seo?.keywords || p.seo?.keywords || '') : '';
  ovRoot().innerHTML = `<div class="modal-wrap show" role="dialog" aria-modal="true" aria-label="Edit product">
    <div class="m-back" data-act="close-ov"></div>
    <div class="modal modal-tabs">
      <button class="icon-btn modal-x" data-act="close-ov" aria-label="Close">${IC('x',16)}</button>
      <div class="vt-shell">
        <aside class="vt-side">
          <div class="vt-hero">
            <img src="${productImage(p)}" alt="">
            <div><b>${esc(p.name)}</b><small>${esc(catName)} · ${p.vars.length} variation${p.vars.length === 1 ? '' : 's'}</small></div>
          </div>
          <div class="vt-nav">
            <button class="vt-tab active" data-vtab="general">${IC('settings',15)} General settings</button>
            <button class="vt-tab" data-vtab="variations">${IC('layers',15)} Variations <span class="cnt" id="vt-vcount">${p.vars.length}</span></button>
            <button class="vt-tab" data-vtab="seo">${IC('eye',15)} SEO</button>
          </div>
          <div class="vt-status">
            <div class="vt-chip">${p.hidden ? `${IC('eyeOff',13)} Hidden from store` : p.coming ? `${IC('clock',13)} Coming soon` : p.quote_only ? `${IC('package',13)} Quote only` : `${IC('checkCircle',13)} Live in store`}</div>
            ${hasSale ? `<div class="vt-chip chip-sale">${IC('sparkles',13)} Sale · ${esc(saveSaleLabel(p))}</div>` : ''}
          </div>
        </aside>
        <div class="vt-body">
          <section class="vt-sec active" data-vsec="general">
            <h3 class="vt-title">General settings</h3>
            <p class="vt-sub">Identity, artwork, and availability.</p>
            <div class="vt-grid-2">
              <div><label class="field-label" for="pe-name">Product name</label><input class="field" id="pe-name" value="${esc(p.name)}"></div>
              <div><label class="field-label" for="pe-cat">Category</label><select class="field" id="pe-cat">${DATA.CATS.filter(c=>!c.hidden||c.slug===p.cat).map(c=>`<option value="${c.slug}" ${c.slug===p.cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
            </div>
            <label class="field-label" style="margin-top:12px">Banner image</label>
            <div class="form-grid"><select class="field" id="pe-image">${imageOptions(ovOpt)}</select><label class="field-label">Upload banner image <input class="field" type="file" accept="image/*" data-image-upload="product" data-pid="${p.id}"></label></div>
            <div class="adm-checks">
              <label><input type="checkbox" class="checkbox" id="pe-hidden" ${p.hidden ? 'checked' : ''} style="margin-top:0"> Hidden from store</label>
              <label><input type="checkbox" class="checkbox" id="pe-coming" ${p.coming ? 'checked' : ''} style="margin-top:0"> Coming soon (no buying)</label>
            </div>
          </section>
          <section class="vt-sec" data-vsec="variations">
            <div class="vt-head-row">
              <div><h3 class="vt-title">Variations</h3><p class="vt-sub">Full control per variation — drag a row to set the storefront order.</p></div>
              <button class="btn btn-sm" id="pe-add-var">${IC('plus',15)} Add variation</button>
            </div>
            <div class="sale-box">
              <label class="sale-enable"><input type="checkbox" class="checkbox" id="pe-sale-on" ${sale ? 'checked' : ''}> Enable whole-product sale</label>
              <div class="sale-fields" id="pe-sale-fields" style="display:${sale ? 'flex' : 'none'}">
                <div class="sale-mode" role="radiogroup" aria-label="Whole-product sale type">
                  <label class="sale-mode-opt"><input type="radio" name="pe-sale-type" value="fixed" ${sale && sale.type === 'fixed' ? 'checked' : ''}> Fixed price</label>
                  <label class="sale-mode-opt"><input type="radio" name="pe-sale-type" value="pct" ${!sale || sale.type !== 'fixed' ? 'checked' : ''}> Percent off</label>
                </div>
                <div class="sale-input-row">
                  <input class="field" id="pe-sale-value" type="number" min="0" step="1" value="${sale ? sale.value : ''}" placeholder="e.g. 20">
                  <span class="sale-suffix" id="pe-sale-suffix">${sale ? (sale.type === 'pct' ? '% off' : 'PKR') : '% off'}</span>
                </div>
                <div class="sale-preview" id="pe-sale-preview"></div>
              </div>
              <p class="sale-hint">Applies to every variation — a per-variation sale price (flat PKR) in the rows below overrides this for that variant.</p>
            </div>
            <div class="vrow-head" aria-hidden="true"><span></span><span>Artwork</span><span>Variation</span><span>Regular</span><span>Sale</span><span>Stock</span><span></span></div>
            <div id="pe-rows" class="vrows">${p.vars.map(v => variationRowHTML(p, v)).join('')}</div>
            ${p.vars.length === 0 ? `<p class="muted" style="margin-top:8px">No variations yet — use <b>Add variation</b> above.</p>` : ''}
          </section>
          <section class="vt-sec" data-vsec="seo">
            <h3 class="vt-title">SEO</h3>
            <p class="vt-sub">How this product appears in search engines and link previews. Leave blank to auto-generate from the product name and blurb.</p>
            <div class="seo-grid">
              <div><label class="field-label" for="pe-seo-title">SEO title</label><input class="field" id="pe-seo-title" value="${esc(seoTitleN)}" placeholder="${esc(seo.defTitle)}" maxlength="120"><div class="seo-count" id="pe-seo-title-count">0 / 60</div></div>
              <div><label class="field-label" for="pe-seo-keywords">Keywords</label><input class="field" id="pe-seo-keywords" value="${esc(seoKwN)}" placeholder="${esc(p.name)}, ${esc(catOf(p.cat)?.name || p.cat)}, digital code, ..." maxlength="200"><div class="seo-count" id="pe-seo-keywords-count">0 / 100</div></div>
              <div style="grid-column:1/-1"><label class="field-label" for="pe-seo-desc">Meta description</label><textarea class="field" id="pe-seo-desc" rows="3" maxlength="200" placeholder="${esc(seo.defDesc)}">${esc(seoDescN)}</textarea><div class="seo-count" id="pe-seo-desc-count">0 / 160</div></div>
              <div style="grid-column:1/-1">
                <label class="field-label" for="pe-slug">Custom URL slug</label>
                <div class="slug-row">
                  <input class="field" id="pe-slug" value="${esc(ov.seo && ov.seo.slug ? ov.seo.slug : '')}" placeholder="${esc(seoSlug(p))}" autocomplete="off" spellcheck="false">
                  <button class="btn btn-ghost btn-sm" id="pe-slug-gen" type="button" title="Generate from the product name">${IC('refresh',14)} Generate</button>
                </div>
                <p class="muted" style="font-size:11.5px;margin:4px 0 0">URL path: <b>/products/</b><span id="pe-slug-prev">${esc(seoSlug(p))}</span> — changing the slug keeps the old URL as a redirect.</p>
              </div>
              <div style="grid-column:1/-1"><label class="field-label" for="pe-alt">Main image alt text</label><input class="field" id="pe-alt" value="${esc(seo.alt || '')}" placeholder="${esc(p.name)}" maxlength="200"><p class="muted" style="font-size:11.5px;margin:4px 0 0">Used on the product card, the product page and in search previews. Leave blank to use the product name.</p></div>
              <div style="grid-column:1/-1">
                <label class="field-label">Variant artwork alt text</label>
                <div class="seo-alts">${p.vars.filter(v => vImage(p, v)).map(v => `<label class="seo-alt-row"><span class="seo-alt-label" title="${esc(VLABEL(p, v))}">${esc(VLABEL(p, v))}</span><input class="field" data-alt="${v.id}" value="${esc((seo.alts || {})[v.id] || '')}" placeholder="Alt text for this artwork" maxlength="200"></label>`).join('') || '<p class="muted" style="font-size:12px;margin-top:2px">No variant artworks yet — variants without custom artwork reuse the main image.</p>'}</div>
              </div>
              <label class="seo-noindex"><input type="checkbox" class="checkbox" id="pe-noindex" ${seo.noindex ? 'checked' : ''}><span><b>Hide from search engines</b><small>noindex — keeps the product out of the sitemap and search results.</small></span></label>
            </div>
            <div id="pe-seo-preview"></div>
            <button class="btn btn-ghost btn-sm seo-reset-btn" data-act="adm-p-seo-reset" data-pid="${p.id}">${IC('refresh',13)} Reset SEO to auto-generated</button>
          </section>
          <div class="vt-foot">
            <span class="vt-dirty" id="vt-dirty"></span>
            <button class="btn btn-ghost" data-act="adm-p-reset" data-pid="${p.id}">Reset to original</button>
            <button class="btn" data-act="adm-p-save" data-pid="${p.id}">${IC('check',16)} Save changes</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  document.body.style.overflow = 'hidden';
  wireSeoBlock('pe', p, seo.defTitle, seo.defDesc, seo.keywords);
  document.getElementById('pe-slug-gen')?.addEventListener('click', () => {
    const name = (document.getElementById('pe-name')?.value || '').trim() || p.name || '';
    const inp = document.getElementById('pe-slug');
    if (inp){ inp.value = slugify(name); inp.dispatchEvent(new Event('input', { bubbles: true })); }
  });
  wireSaleBlock('pe', p);
  wireVariations(p, ov);
}
function variationRowHTML(p, v){
  const s = variantStock(v.id);
  const isNumeric = v.k === 'n';
  const label = VLABEL(p, v);
  const editableLabel = !isNumeric;
  const labelField = editableLabel
    ? `<input class="field vlabel" data-vlabel="${v.id}" value="${esc(v.n != null ? v.n : '')}" placeholder="e.g. 1 Month, £10 Top-up" aria-label="Variation name" spellcheck="false">`
    : `<span class="vstatic" title="${esc(label)}">${esc(label)}</span>`;
  return `<div class="vrow" data-vvar="${v.id}" data-vk="${v.k}">
    <button class="vdrag" draggable="true" title="Drag to reorder — controls storefront order" aria-label="Drag to reorder">${IC('grip',15)}</button>
    <div class="vimg-wrap">
      <select class="field vimg" data-vimg="${v.id}" aria-label="Artwork">${imageOptions(vImage(p,v))}</select>
      <label class="vup" title="Upload artwork"><input type="file" accept="image/*" data-image-upload="variant" data-pid="${p.id}" data-vid="${v.id}" aria-label="Upload artwork">${IC('image',13)}</label>
    </div>
    ${labelField}
    <input class="field vprice" data-vprice="${v.id}" type="number" min="0" step="10" value="${v.p}" placeholder="Regular" aria-label="Regular price (PKR)">
    <input class="field vsale" data-vsale="${v.id}" type="number" min="0" step="10" value="${v.sale != null ? v.sale : ''}" placeholder="Sale" aria-label="Sale price (PKR)">
    <span class="vstock">${stockChip(s)}</span>
    <button class="vdel" data-vdel aria-label="Remove variation" title="Remove variation">${IC('trash',14)}</button>
  </div>`;
}
function wireVariations(p, ov){
  const modal = document.querySelector('.modal-tabs'); if (!modal) return;
  const rows = document.getElementById('pe-rows'); if (!rows) return;
  /* tab switching */
  modal.querySelectorAll('.vt-tab').forEach(btn => btn.addEventListener('click', () => {
    modal.querySelectorAll('.vt-tab').forEach(b => b.classList.toggle('active', b === btn));
    modal.querySelectorAll('.vt-sec').forEach(s => s.classList.toggle('active', s.dataset.vsec === btn.dataset.vtab));
  }));
  /* dirty indicator */
  function setDirty(d){ const el = document.getElementById('vt-dirty'); if (el) el.innerHTML = d ? '<span class="vt-dot"></span>Unsaved changes' : ''; }
  modal.querySelectorAll('.vt-body input, .vt-body textarea, .vt-body select').forEach(el => el.addEventListener('input', () => setDirty(true)));
  modal.addEventListener('click', e => {
    if (e.target.closest('.vt-tab')) return;
    const inner = e.target.closest('.modal-wrap');
    if (inner) setDirty(true);
  });
  /* add variation */
  const addBtn = document.getElementById('pe-add-var');
  if (addBtn) addBtn.addEventListener('click', () => {
    const nid = 'vx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,6);
    const v = {id: nid, k: 's', n: '', d: '', u: '', p: 0, sale: null};
    const wrap = document.createElement('div'); wrap.innerHTML = variationRowHTML(p, v);
    const row = wrap.firstElementChild;
    row.dataset.isnew = '1';
    rows.appendChild(row);
    syncVarCount();
    const lbl = row.querySelector('[data-vlabel]'); if (lbl) lbl.focus();
    setDirty(true);
  });
  /* row-level actions: delete */
  rows.addEventListener('click', e => {
    const del = e.target.closest('[data-vdel]');
    if (del){
      const row = del.closest('.vrow'); if (!row) return;
      const vid = row.dataset.vvar;
      const keys = S.keys[vid] || [];
      if (keys.length){ toast('Variation has licence keys in the pool — reassign or delete keys first', 'err'); return; }
      row.remove(); syncVarCount(); setDirty(true);
      return;
    }
  });
  function syncVarCount(){
    const c = document.getElementById('vt-vcount');
    if (c) c.textContent = String(rows.querySelectorAll('.vrow').length);
    const body = document.querySelector('.vt-sec[data-vsec="variations"]');
    if (body) body.dataset.empty = rows.querySelectorAll('.vrow').length ? '0' : '1';
  }
  /* drag & sort */
  let dragSrc = null;
  rows.addEventListener('dragstart', e => {
    const handle = e.target.closest('.vdrag'); if (!handle){ e.preventDefault(); return; }
    dragSrc = handle.closest('.vrow'); if (!dragSrc) return;
    dragSrc.classList.add('drag-src');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragSrc.dataset.vvar); } catch {}
  });
  rows.addEventListener('dragend', () => {
    if (dragSrc) dragSrc.classList.remove('drag-src');
    dragSrc = null;
    rows.querySelectorAll('.vrow').forEach(r => r.classList.remove('drag-over'));
    setDirty(true);
  });
  rows.addEventListener('dragover', e => {
    const row = e.target.closest('.vrow');
    if (!dragSrc || !row || row === dragSrc) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = row.getBoundingClientRect();
    const after = e.clientY > rect.top + rect.height / 2;
    if (after){ if (row.nextElementSibling !== dragSrc) row.parentNode.insertBefore(dragSrc, row.nextElementSibling); }
    else { if (row.previousElementSibling !== dragSrc) row.parentNode.insertBefore(dragSrc, row); }
    rows.querySelectorAll('.vrow').forEach(r => r.classList.toggle('drag-over', r === row));
  });
  syncVarCount();
}

function wireSaleBlock(prefix, p){
  const on = document.getElementById(prefix + '-sale-on');
  const fields = document.getElementById(prefix + '-sale-fields');
  const val = document.getElementById(prefix + '-sale-value');
  const suffix = document.getElementById(prefix + '-sale-suffix');
  const modes = document.querySelectorAll('input[name="' + prefix + '-sale-type"]');
  if (!on || !fields || !val) return;
  const syncPreview = () => {
    const isPct = (document.querySelector('input[name="' + prefix + '-sale-type"]:checked') || {}).value === 'pct';
    const n = +val.value;
    const has = on.checked && isFinite(n) && n > 0;
    suffix.textContent = isPct ? '% off' : 'PKR';
    const box = document.getElementById(prefix + '-sale-preview');
    if (!box) return;
    if (!has) { box.innerHTML = on.checked ? `<span class="muted">Enter a ${isPct ? 'percentage (1–99)' : 'fixed price'} to preview.</span>` : ''; return; }
    const firstRow = document.querySelector('#pe-rows .vrow');
    const v0p = firstRow ? +(firstRow.querySelector('[data-vprice]')?.value || 0) : (p.vars[0] ? p.vars[0].p : 0);
    const v0label = firstRow ? (firstRow.querySelector('[data-vlabel]')?.value?.trim() || VLABEL(p, p.vars[0] || {k:'s', n:'', d:'', u:'', p: v0p})) : (p.vars[0] ? VLABEL(p, p.vars[0]) : '');
    if (!v0p) { box.innerHTML = `<span class="muted">Add a variation with a price to preview.</span>`; return; }
    const pc = isPct ? Math.min(99, Math.max(1, n)) : 0;
    const sp = isPct ? Math.round(v0p * (1 - pc / 100)) : Math.round(n);
    if (sp >= v0p) {
      box.innerHTML = `<span style="color:var(--danger)">No sale applies — ${isPct ? 'this percentage' : 'fixed price'} must land below the regular price (${amt(v0p)}).</span>`;
      return;
    }
    const ratio = Math.round((1 - sp / v0p) * 100);
    box.innerHTML = `<b>${amt(v0p)}</b> → <b style="color:var(--brand)">${amt(sp)}</b> <span class="save-chip">SAVE ${amt(v0p - sp)} · ${ratio}% off</span><div class="muted" style="font-size:12px;margin-top:2px">First variation example: ${esc(v0label)} · all variants get the same rule</div>`;
  };
  const toggle = () => { fields.style.display = on.checked ? 'flex' : 'none'; syncPreview(); };
  on.addEventListener('change', toggle);
  modes.forEach(r => r.addEventListener('change', syncPreview));
  val.addEventListener('input', syncPreview);
  toggle();
}
function admOpenNew(){
  const cats = DATA.CATS.filter(c=>!c.hidden).map(c => `<option value="${c.slug}">${esc(c.name)}</option>`).join('');
  const imgOptions = Object.keys(IMG).filter(k => k !== 'icon' && k !== 'logo').map(k => `<option value="${k}">${esc(k.replace(/^live-/,'Live site · '))}</option>`).join('');
  ovRoot().innerHTML = `<div class="modal-wrap show" role="dialog" aria-modal="true" aria-label="Add product">
    <div class="m-back" data-act="close-ov"></div>
    <div class="modal modal-tabs">
      <button class="icon-btn modal-x" data-act="close-ov" aria-label="Close">${IC('x',16)}</button>
      <div class="vt-shell">
        <aside class="vt-side">
          <div class="vt-hero">
            <img id="np-hero-img" src="" alt="">
            <div><b id="np-hero-name">Untitled product</b><small>New product · <span id="np-hero-count">0</span> variation${'s'}</small></div>
          </div>
          <div class="vt-nav">
            <button class="vt-tab active" data-vtab="basics">${IC('settings',15)} Basics</button>
            <button class="vt-tab" data-vtab="variations">${IC('layers',15)} Variations <span class="cnt" id="np-vcount">0</span></button>
            <button class="vt-tab" data-vtab="seo">${IC('eye',15)} SEO</button>
          </div>
          <div class="vt-status">
            <div class="vt-chip">${IC('plus',13)} New product</div>
          </div>
        </aside>
        <div class="vt-body">
          <section class="vt-sec active" data-vsec="basics">
            <h3 class="vt-title">Basics</h3>
            <p class="vt-sub">Name, category and identity.</p>
            <div class="vt-grid-2">
              <div><label class="field-label" for="np-name">Name *</label><input class="field" id="np-name" placeholder="e.g. Valorant Points" autocomplete="off"></div>
              <div><label class="field-label" for="np-cat">Category *</label><select class="field" id="np-cat">${cats}</select></div>
              <div><label class="field-label" for="np-platform">Platform</label><input class="field" id="np-platform" placeholder="e.g. Riot Games" autocomplete="off"></div>
              <div><label class="field-label" for="np-region">Region</label><input class="field" id="np-region" placeholder="e.g. Pakistan" value="Pakistan" autocomplete="off"></div>
              <div><label class="field-label" for="np-tag">Badge</label><input class="field" id="np-tag" value="TOP-UP" placeholder="TOP-UP" autocomplete="off"></div>
            </div>
            <div><label class="field-label" for="np-blurb">Short blurb</label><input class="field" id="np-blurb" placeholder="One-line description shown on the product page" autocomplete="off"></div>
            <label class="field-label" style="margin-top:4px">Banner image</label>
            <div class="np-banner-grid">
              <div class="np-banner-preview" id="np-banner-preview"><div class="ph">${IC('image',24)}</div></div>
              <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:9px">
                <select class="field" id="np-img">${imgOptions}</select>
                <label class="np-upload" for="np-img-file">
                  <input type="file" id="np-img-file" accept="image/*" data-image-upload="new-product" data-target="np-banner-preview" aria-label="Upload banner image">
                  <span class="np-upload-ico">${IC('image',18)}</span>
                  <span class="np-upload-body"><b>Upload a custom image</b><small>Click to upload · PNG/JPG/WebP</small></span>
                </label>
              </div>
            </div>
          </section>
          <section class="vt-sec" data-vsec="variations">
            <div class="vt-head-row">
              <div><h3 class="vt-title">Variations</h3><p class="vt-sub">One row per variation — drag a row to set the storefront order.</p></div>
              <button class="btn btn-sm" id="np-add-var">${IC('plus',15)} Add variation</button>
            </div>
            <div class="vrow-head" aria-hidden="true"><span></span><span>Artwork</span><span>Variation</span><span>Regular</span><span></span></div>
            <div id="np-rows" class="vrows"></div>
            <p class="np-hint"><b>Stock & licence keys:</b> new products start empty — stock = keys available in the pool per variant. Add keys under <a href="#/admin?tab=keys" data-act="close-ov">Licence keys</a> after creating the product.</p>
          </section>
          <section class="vt-sec" data-vsec="seo">
            <h3 class="vt-title">SEO</h3>
            <p class="vt-sub">Optional · auto-generated when blank.</p>
            <div class="seo-grid">
              <div><label class="field-label" for="np-seo-title">SEO title</label><input class="field" id="np-seo-title" placeholder="e.g. Valorant Points in Pakistan" maxlength="120" autocomplete="off"><div class="seo-count" id="np-seo-title-count">0 / 60</div></div>
              <div><label class="field-label" for="np-seo-keywords">Keywords</label><input class="field" id="np-seo-keywords" placeholder="Valorant, Points, gift card, ..." maxlength="200" autocomplete="off"><div class="seo-count" id="np-seo-keywords-count">0 / 100</div></div>
              <div style="grid-column:1/-1"><label class="field-label" for="np-seo-desc">Meta description</label><textarea class="field" id="np-seo-desc" rows="3" maxlength="200" placeholder="Short SEO-friendly summary shown in search results"></textarea><div class="seo-count" id="np-seo-desc-count">0 / 160</div></div>
              <div style="grid-column:1/-1">
                <label class="field-label" for="np-slug">Custom URL slug</label>
                <div class="slug-row">
                  <input class="field" id="np-slug" placeholder="auto from name" autocomplete="off" spellcheck="false">
                  <button class="btn btn-ghost btn-sm" id="np-slug-gen" type="button" title="Generate from the product name">${IC('refresh',14)} Generate</button>
                </div>
                <p class="muted" style="font-size:11.5px;margin:4px 0 0">URL path: <b>/products/</b><span id="np-slug-prev">${esc(slugify('Product name'))}</span> — blank = generated from the name.</p>
              </div>
              <div style="grid-column:1/-1"><label class="field-label" for="np-alt">Main image alt text</label><input class="field" id="np-alt" placeholder="Describe the image for search engines" maxlength="200" autocomplete="off"></div>
              <label class="seo-noindex"><input type="checkbox" class="checkbox" id="np-noindex"><span><b>Hide from search engines</b><small>noindex — keeps this product out of the sitemap and search results.</small></span></label>
            </div>
            <div id="np-seo-preview"></div>
          </section>
          <div class="vt-foot">
            <span class="vt-dirty"></span>
            <button class="btn btn-ghost" data-act="close-ov">Cancel</button>
            <button class="btn" data-act="adm-np-save">${IC('check',16)} Create product</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  document.body.style.overflow = 'hidden';
  syncBannerPreview();
  const rowsWrap = document.getElementById('np-rows');
  /* seed two empty rows (no focus theft) */
  addNewVarRow(rowsWrap, false);
  addNewVarRow(rowsWrap, false);
  syncNewVarCount();
  syncBannerSide();
  const ta = document.getElementById('np-name');
  ta.addEventListener('input', () => { const h = document.getElementById('np-hero-name'); if (h) h.textContent = ta.value.trim() || 'Untitled product'; });
  document.getElementById('np-img').addEventListener('change', () => { const sel = document.getElementById('np-img'); delete sel.dataset.uploadedImage; syncBannerPreview(); syncBannerSide(); });
  wireNewEditor();
  wireSeoBlock('np', {name: 'Product name', desc: '', blurb: '', slug: null}, 'Product name — CodesDukaan.pk', 'Short SEO-friendly summary shown in search results');
  document.getElementById('np-slug-gen')?.addEventListener('click', () => {
    const name = (document.getElementById('np-name')?.value || '').trim();
    const inp = document.getElementById('np-slug');
    if (inp){ inp.value = slugify(name || 'Product name'); inp.dispatchEvent(new Event('input', { bubbles: true })); }
  });
}
function newVarRowHTML(vid){
  return `<div class="vrow" data-nv="${vid}">
    <button class="vdrag" draggable="true" title="Drag to reorder — controls storefront order" aria-label="Drag to reorder">${IC('grip',15)}</button>
    <div class="vimg-wrap">
      <select class="field vimg" data-nv-img="${vid}" aria-label="Artwork">${imageOptions('')}</select>
      <label class="vup" title="Upload artwork"><input type="file" accept="image/*" data-image-upload="new-variant" data-vid="${vid}" aria-label="Upload artwork">${IC('image',13)}</label>
    </div>
    <input class="field vlabel" data-nv-label="${vid}" value="" placeholder="e.g. 1 Month, £10 Top-up" aria-label="Variation name" spellcheck="false">
    <input class="field vprice" data-nv-price="${vid}" type="number" min="0" step="10" placeholder="Price" aria-label="Price (PKR)">
    <span class="vstock"><span class="chip chip-meta">${IC('key',12)} New</span></span>
    <button class="vdel" data-nv-del aria-label="Remove variation" title="Remove variation">${IC('trash',14)}</button>
  </div>`;
}
function addNewVarRow(wrap, focusLabel){
  const vid = 'nv-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,6);
  const tmp = document.createElement('div'); tmp.innerHTML = newVarRowHTML(vid);
  const row = tmp.firstElementChild;
  wrap.appendChild(row);
  syncNewVarCount();
  if (focusLabel !== false){ const lbl = row.querySelector('[data-nv-label]'); if (lbl) lbl.focus(); }
  return row;
}
function syncNewVarCount(){
  const c = document.getElementById('np-vcount'); const wrap = document.getElementById('np-rows');
  const n = wrap ? wrap.querySelectorAll('.vrow').length : 0;
  if (c) c.textContent = String(n);
  const h = document.getElementById('np-hero-count'); if (h) h.textContent = String(n);
}
function syncBannerSide(){
  const sel = document.getElementById('np-img');
  const url = sel ? (sel.dataset.uploadedImage ? mediaDataUrl(sel.dataset.uploadedImage) : (sel.value && sel.value !== '__original__' ? mediaDataUrl(sel.value) : '')) : '';
  const hero = document.getElementById('np-hero-img');
  if (hero){ hero.src = url; hero.style.display = url ? 'block' : 'none'; }
}
function wireNewEditor(){
  const modal = document.querySelector('.modal-tabs'); if (!modal) return;
  const rows = document.getElementById('np-rows'); if (!rows) return;
  modal.querySelectorAll('.vt-tab').forEach(btn => btn.addEventListener('click', () => {
    modal.querySelectorAll('.vt-tab').forEach(b => b.classList.toggle('active', b === btn));
    modal.querySelectorAll('.vt-sec').forEach(s => s.classList.toggle('active', s.dataset.vsec === btn.dataset.vtab));
  }));
  const addBtn = document.getElementById('np-add-var');
  if (addBtn) addBtn.addEventListener('click', () => { addNewVarRow(rows); });
  rows.addEventListener('click', e => {
    const del = e.target.closest('[data-nv-del]');
    if (!del) return;
    const row = del.closest('.vrow'); if (!row) return;
    row.remove(); syncNewVarCount();
  });
  rows.addEventListener('input', syncNewVarCount);
  let dragSrc = null;
  rows.addEventListener('dragstart', e => {
    const handle = e.target.closest('.vdrag'); if (!handle){ e.preventDefault(); return; }
    dragSrc = handle.closest('.vrow'); if (!dragSrc) return;
    dragSrc.classList.add('drag-src');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragSrc.dataset.nv); } catch {}
  });
  rows.addEventListener('dragend', () => {
    if (dragSrc) dragSrc.classList.remove('drag-src');
    dragSrc = null;
    rows.querySelectorAll('.vrow').forEach(r => r.classList.remove('drag-over'));
  });
  rows.addEventListener('dragover', e => {
    const row = e.target.closest('.vrow');
    if (!dragSrc || !row || row === dragSrc) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = row.getBoundingClientRect();
    const after = e.clientY > rect.top + rect.height / 2;
    if (after){ if (row.nextElementSibling !== dragSrc) row.parentNode.insertBefore(dragSrc, row.nextElementSibling); }
    else { if (row.previousElementSibling !== dragSrc) row.parentNode.insertBefore(dragSrc, row); }
    rows.querySelectorAll('.vrow').forEach(r => r.classList.toggle('drag-over', r === row));
  });
}
function admSaveProduct(pid){
  const p = DATA.PRODUCTS.find(x => x.id === pid); if (!p) return;
  const ov = S.padmin[pid] || {};
  const name = document.getElementById('pe-name').value.trim();
  ov.name = name && name !== origName(pid) ? name : undefined;
  const cat = document.getElementById('pe-cat').value; ov.cat = cat && cat !== origCatSlug(pid) ? cat : undefined;
  ov.hidden = document.getElementById('pe-hidden').checked;
  ov.coming = document.getElementById('pe-coming').checked;

  /* ----- variations: full list in storefront order ----- */
  const rows = [...document.querySelectorAll('#pe-rows .vrow')];
  const variants = [];
  let varError = null;
  rows.forEach(row => {
    const vid = row.dataset.vvar;
    const base = p.vars.find(x => x.id === vid);
    const k = row.dataset.vk || (base ? base.k : 's');
    const priceRaw = row.querySelector('[data-vprice]')?.value?.trim();
    const price = priceRaw ? Math.max(0, +priceRaw || 0) : 0;
    const labelInput = row.querySelector('[data-vlabel]');
    const label = labelInput ? labelInput.value.trim() : (base ? base.n : '');
    const d = base ? (base.d || '') : '';
    const u = base ? (base.u || '') : '';
    const saleRaw = row.querySelector('[data-vsale]')?.value?.trim();
    const saleNum = saleRaw ? +saleRaw : null;
    if (k !== 'n' && !label && !base){ varError = {label: 'Unnamed variation', price: 0}; return; }
    if (labelInput && !label && base){ varError = {label: 'Unnamed variation', price: price}; return; }
    if (saleNum !== null && (!isFinite(saleNum) || saleNum <= 0 || saleNum >= price)){
      varError = varError || {label: label || VLABEL(p, base || {k:'s', n:vid, d:'', u:'', p: 0}), regular: price};
      return;
    }
    variants.push({id: vid, k, n: label, d, u, p: price, sale: saleNum !== null && isFinite(saleNum) && saleNum > 0 && saleNum < price ? Math.round(saleNum) : null});
  });
  if (varError){ toast(varError.regular ? `Sale price for ${varError.label} must be a positive amount below the regular price (${money(varError.regular)})` : 'Give each variation a name — it shows in the storefront and admin table', 'err'); return; }
  if (rows.length && !variants.length){ toast('No variations left — add at least one variation', 'err'); return; }
  const sig = v => JSON.stringify([v.id, v.k, v.n, v.d || '', v.u || '', v.p, v.sale ?? null]);
  const baseSig = (p.vars || []).map(sig).join('|');
  const newSig = variants.map(sig).join('|');
  if (baseSig !== newSig) ov.variants = variants; else delete ov.variants;
  ov.prices = undefined; ov.varSale = undefined;

  const imageSel = document.getElementById('pe-image');
  const baseImg = (origData().find(x => x.id === pid) || {}).img || '';
  const selImg = imageSel ? imageSel.value : '';
  if (selImg && selImg !== baseImg) ov.image = selImg; else ov.image = undefined;
  const vimages = {}; document.querySelectorAll('[data-vimg]').forEach(el => { if (el.value) vimages[el.dataset.vimg] = el.value; });
  ov.vimages = Object.keys(vimages).length ? vimages : undefined;

  const prevSlug = productSeo(p).slug;
  const seo = {};
  const seoT = document.getElementById('pe-seo-title'); const seoD = document.getElementById('pe-seo-desc'); const seoK = document.getElementById('pe-seo-keywords');
  if (seoT && seoT.value.trim()) seo.title = seoT.value.trim();
  if (seoD && seoD.value.trim()) seo.description = seoD.value.trim();
  if (seoK && seoK.value.trim()) seo.keywords = seoK.value.trim();
  const slugEl = document.getElementById('pe-slug');
  const newSlug = slugEl && slugEl.value.trim() ? slugify(slugEl.value.trim()) : '';
  if (newSlug) seo.slug = newSlug;
  const altEl = document.getElementById('pe-alt');
  if (altEl && altEl.value.trim()) seo.alt = altEl.value.trim();
  const alts = {};
  document.querySelectorAll('[data-alt]').forEach(el => { if (el.value.trim()) alts[el.dataset.alt] = el.value.trim(); });
  if (Object.keys(alts).length) seo.alts = alts;
  const noindexEl = document.getElementById('pe-noindex');
  if (noindexEl && noindexEl.checked) seo.noindex = true;
  ov.seo = Object.keys(seo).length ? seo : undefined;
  // auto 301: if the slug changed (or was removed), keep the old URL as a redirect record
  const targetSlug = newSlug || (p.slug || p.id);
  if (prevSlug && targetSlug && prevSlug !== targetSlug){
    S.redirects = seoRedirects().filter(r => !(r.pid === pid && r.type === 'product'));
    S.redirects.push({ from: prevSlug, to: targetSlug, type: 'product', pid, at: new Date().toISOString() });
  }

  /* ----- whole-product sale ----- */
  const saleOnEl = document.getElementById('pe-sale-on');
  const saleValEl = document.getElementById('pe-sale-value');
  if (saleOnEl && saleOnEl.checked){
    const mode = document.querySelector('input[name="pe-sale-type"]:checked');
    const type = mode ? mode.value : 'pct';
    const n = saleValEl ? +saleValEl.value : 0;
    if (!isFinite(n) || n <= 0){ toast(type === 'pct' ? 'Enter a percentage (1–99) to enable the sale' : 'Enter a fixed sale price in PKR', 'err'); if (saleValEl) saleValEl.focus(); return; }
    if (type === 'pct' && n > 99){ toast('Percentage must be between 1 and 99', 'err'); if (saleValEl) saleValEl.focus(); return; }
    ov.sale = {on: true, type, value: type === 'pct' ? Math.round(n) : Math.round(n)};
  } else {
    ov.sale = undefined;
  }
  const np = (S.pnew || []).find(x => x.id === pid);
  if (np && ov.seo) np.seo = Object.assign({}, ov.seo);
  if (!ov.name && !ov.cat && !ov.hidden && !ov.coming && !ov.image && !ov.vimages && !ov.seo && !ov.sale && !ov.variants) delete S.padmin[pid]; else S.padmin[pid] = ov;
  saveState(); applyAdminEdits(); closeOverlays();
  toast('Product saved', 'ok'); render();
}
/* ---------- sale override helpers ---------- */
function normVarSale(ov, vid){
  if (!ov || !ov.varSale || typeof ov.varSale !== 'object') return null;
  const n = +ov.varSale[vid];
  if (!isFinite(n) || n <= 0) return null;
  return Math.round(n);
}
function normalizeSale(s){
  if (!s || !s.on) return null;
  const type = s.type === 'pct' ? 'pct' : s.type === 'fixed' ? 'fixed' : null;
  const n = +s.value;
  if (!type || !isFinite(n) || n <= 0) return null;
  const value = type === 'pct' ? Math.min(99, Math.max(1, Math.round(n))) : Math.round(n);
  return {on: true, type, value};
}
function saveSaleLabel(p){
  if (!p || !p.sale || !p.sale.on) return '';
  return p.sale.type === 'pct' ? `${p.sale.value}% off` : `Fixed: ${money(p.sale.value)}`;
}
function origName(pid){ const o = origData().find(x => x.id === pid); return o ? o.name : ''; }
function origCatSlug(pid){ const o=origData().find(x=>x.id===pid); return o?o.cat:''; }
function origVar(pid, vid){ const o = origData().find(x => x.id === pid); return o ? o.vars.find(v => v.id === vid) : null; }
function admCreateProduct(){
  const name = document.getElementById('np-name').value.trim();
  const cat = document.getElementById('np-cat').value;
  const platform = document.getElementById('np-platform').value.trim() || 'Digital';
  const region = document.getElementById('np-region').value.trim() || 'Pakistan';
  const tag = document.getElementById('np-tag').value.trim() || 'TOP-UP';
  const blurb = document.getElementById('np-blurb').value.trim();
  const img = document.getElementById('np-img').value;
  if (!name){ toast('Enter a product name', 'err'); return; }
  const id = 'cx-' + Date.now().toString(36);
  const rows = [...document.querySelectorAll('#np-rows .vrow')];
  const vars = [];
  const vimages = {};
  for (const row of rows){
    const label = row.querySelector('[data-nv-label]')?.value.trim() || '';
    const priceRaw = row.querySelector('[data-nv-price]')?.value?.trim();
    const price = priceRaw ? Math.max(0, +priceRaw || 0) : 0;
    const imgSel = row.querySelector('[data-nv-img]');
    const vimg = imgSel ? imgSel.value : '';
    if (!label && !priceRaw) continue;
    if (!label){ toast('Give each variation a name — it shows in the storefront and the admin table', 'err'); return; }
    const vid = `${id}-${vars.length}`;
    vars.push({id: vid, k: 's', n: label, d: '', u: '', p: price});
    if (vimg) vimages[vid] = vimg;
  }
  if (!vars.length){ toast('Add at least one variation — type a label and a price', 'err'); return; }
  const prices = vars.map(v => v.p).filter(n => n > 0);
  const seo = {};
  const npT = document.getElementById('np-seo-title'); const npD = document.getElementById('np-seo-desc'); const npK = document.getElementById('np-seo-keywords');
  if (npT && npT.value.trim()) seo.title = npT.value.trim();
  if (npD && npD.value.trim()) seo.description = npD.value.trim();
  if (npK && npK.value.trim()) seo.keywords = npK.value.trim();
  const npSlug = (document.getElementById('np-slug')?.value || '').trim();
  const npName = name;
  seo.slug = npSlug ? slugify(npSlug) : slugify(npName);
  const npAlt = (document.getElementById('np-alt')?.value || '').trim();
  if (npAlt) seo.alt = npAlt;
  if (document.getElementById('np-noindex')?.checked) seo.noindex = true;
  const prod = {
    id, cat, name, img, image: img, tag, platform, region,
    region_note: 'Region cannot be changed after purchase.',
    blurb: blurb || `${name} — added from the admin dashboard.`,
    rating: 5.0, rc: 0, vars,
    coming: false, quote_only: false, needs_uid: false, needs_acct: false,
    min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0,
    fam: 'custom', desc: blurb || `${name} — digital code delivered instantly from CodesDukaan.pk.`, redeem_url: '', redeem_steps: null,
    plat: platform, custom: true,
    vimages: Object.keys(vimages).length ? vimages : undefined,
    seo: Object.keys(seo).length ? seo : undefined,
  };
  S.pnew.push(prod);
  saveState(); applyAdminEdits(); closeOverlays();
  toast(`Product “${name}” added to the store`, 'ok'); render();
}

/* ----- licence keys ----- */
function admKeys(q){
  const prods = CATALOG().filter(p => p.vars.length && !p.coming && !p.quote_only);
  /* ---- inventory across the whole catalogue ---- */
  const inv = [];
  for (const p of prods) for (const v of p.vars){
    const arr = S.keys[v.id] || [];
    const avail = arr.filter(k => !k.usedBy).length;
    inv.push({p, v, arr, avail, used: arr.length - avail, total: arr.length});
  }
  const totalAvail = inv.reduce((a, x) => a + x.avail, 0);
  const totalUsed = inv.reduce((a, x) => a + x.used, 0);
  const totalKeys = totalAvail + totalUsed;
  const outStock = inv.filter(x => x.total > 0 && x.avail === 0).length;
  const empty = inv.filter(x => x.total === 0).length;

  /* ---- all-keys table (product + variation name, available vs sold) ---- */
  const allRows = [];
  for (const x of inv) for (const k of x.arr) allRows.push({p: x.p, v: x.v, k});
  allRows.sort((a, b) => b.k.at - a.k.at);
  const filt = q.get('f') || 'all';
  const shown = allRows.filter(r => filt === 'all' ? true : filt === 'avail' ? !r.k.usedBy : !!r.k.usedBy);
  const counts = {all: allRows.length, avail: allRows.filter(r => !r.k.usedBy).length, sold: allRows.filter(r => !!r.k.usedBy).length};

  const pid = q.get('p') || (prods[0] ? prods[0].id : '');
  const p = prods.find(x => x.id === pid) || prods[0];
  if (!p) return `<h3>Licence keys</h3><p class="muted">No buyable products in the catalogue.</p>`;
  const vid = q.get('v') || p.vars[0].id;
  const v = p.vars.find(x => x.id === vid) || p.vars[0];
  const arr = S.keys[v.id] || [];
  const avail = arr.filter(k => !k.usedBy).length;
  const ps = poolStats();
  return `<h3>Licence keys</h3>
  <p class="muted" style="font-size:14px;margin-top:-4px">Keys are assigned to orders automatically when a payment is approved. Stock shown is <b style="color:#ddd">available keys</b> — not a fixed physical quantity.</p>
  <div class="ky-summary">
    <div class="stat-card"><span class="sc-ico">${IC('key',19)}</span><b>${totalAvail}</b><span>Available keys</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('checkCircle',19)}</span><b>${totalUsed}</b><span>Sold / used keys</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('package',19)}</span><b>${inv.length - empty}</b><span>Variants stocked</span></div>
    <div class="stat-card"><span class="sc-ico">${IC('alert',19)}</span><b>${outStock + empty}</b><span>${outStock ? outStock + ' ' : ''}${empty ? empty + ' empty' : ''} variant${outStock + empty === 1 ? '' : 's'} need keys</span></div>
  </div>
  <h4 class="ky-sec-h4">All keys <span class="chip chip-meta" style="font-size:11px">${totalKeys} total</span></h4>
  <div class="tag-row" style="margin-bottom:12px">
    <a class="chip click ${filt === 'all' ? 'active' : ''}" href="#/admin?tab=keys&f=all${q.get('p') ? '&p=' + q.get('p') : ''}${q.get('v') ? '&v=' + q.get('v') : ''}">All · ${counts.all}</a>
    <a class="chip click ${filt === 'avail' ? 'active' : ''}" href="#/admin?tab=keys&f=avail${q.get('p') ? '&p=' + q.get('p') : ''}${q.get('v') ? '&v=' + q.get('v') : ''}">Available · ${counts.avail}</a>
    <a class="chip click ${filt === 'sold' ? 'active' : ''}" href="#/admin?tab=keys&f=sold${q.get('p') ? '&p=' + q.get('p') : ''}${q.get('v') ? '&v=' + q.get('v') : ''}">Sold · ${counts.sold}</a>
  </div>
  <div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Product</th><th>Variation</th><th>Key</th><th>Status</th><th class="r">Added</th></tr></thead>
    <tbody>
      ${shown.length ? shown.map(r => `<tr>
        <td><div class="ot-prod"><img src="${productImage(r.p)}" alt=""><div><b>${esc(r.p.name)}</b><div class="muted" style="font-size:12px">${esc(catOf(r.p.cat)?.name || r.p.cat)}</div></div></div></td>
        <td><span style="font-size:13px">${esc(VLABEL(r.p, r.v))}</span></td>
        <td><span class="code-pill">${esc(r.k.code)}</span></td>
        <td>${r.k.usedBy ? `<span class="chip chip-meta">Sold · ${esc(r.k.usedBy)}</span>` : `<span class="chip chip-ok">${IC('checkCircle',12)} Available</span>`}</td>
        <td class="r" style="white-space:nowrap">${todayStr(r.k.at)}</td>
      </tr>`).join('') : `<tr><td colspan="5" class="muted">No keys in this filter yet.</td></tr>`}
    </tbody>
  </table></div>
  <h4 class="ky-sec-h4" style="margin-top:26px">Pool by variant</h4>
  <div class="ky-head">
    <div>
      <label class="field-label" for="ky-prod">Product</label>
      <select class="field" id="ky-prod" style="max-width:420px" onchange="location.hash='#/admin?tab=keys&p='+this.value">${prods.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    </div>
    <div>
      <label class="field-label">Variant <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:500">(number = keys available)</span></label>
      <div class="ky-vars">${p.vars.map(x => { const a = (S.keys[x.id] || []); const av = a.filter(k => !k.usedBy).length; return `<a class="chip ${x.id === v.id ? 'active' : ''}" href="#/admin?tab=keys&p=${p.id}&v=${x.id}">${esc(VLABEL(p, x))} <span style="opacity:.75">· ${av}</span></a>`; }).join('')}</div>
    </div>
  </div>
  <div class="ky-grid">
    <div>
      <h4>${esc(p.name)} — ${esc(VLABEL(p, v))} <span class="chip ${avail ? 'chip-ok' : 'chip-warn'}" style="margin-left:6px">${avail} available</span></h4>
      <div style="overflow-x:auto"><table class="order-table">
        <thead><tr><th>Key</th><th>Status</th><th>Added</th><th class="r"></th></tr></thead>
        <tbody>
          ${arr.length ? arr.map((k, i) => `<tr>
            <td><span class="code-pill">${esc(k.code)}</span></td>
            <td>${k.usedBy ? `<span class="chip chip-meta">Used · ${esc(k.usedBy)}</span>` : `<span class="chip chip-ok">Available</span>`}</td>
            <td style="white-space:nowrap">${todayStr(k.at)}</td>
            <td class="r"><button class="btn btn-sm btn-ghost" data-act="adm-del-key" data-vid="${v.id}" data-code="${esc(k.code)}" ${k.usedBy ? 'disabled title="Used keys cannot be deleted"' : ''}>${IC('trash',14)}</button></td>
          </tr>`).join('') : `<tr><td colspan="4" class="muted">No keys in this pool yet — paste some on the right.</td></tr>`}
        </tbody>
      </table></div>
    </div>
    <div>
      <h4>Add keys to this pool</h4>
      <label class="field-label" for="ky-new">One key per line (e.g. XXXX-XXXX-XXXX or your supplier's format)</label>
      <textarea class="field" id="ky-new" placeholder="ABCD-EF12-3456&#10;WXYZ-7788-9900" style="min-height:130px;font-family:ui-monospace,Menlo,monospace;font-size:13.5px"></textarea>
      <button class="btn" style="margin-top:10px" data-act="adm-add-keys" data-vid="${v.id}">${IC('plus',16)} Add keys</button>
      <p class="muted" style="font-size:13px;margin-top:8px">Used keys stay on record for the order they were delivered to. Deleting a key only removes unused stock.</p>
    </div>
  </div>`;
}

/* ----- orders (admin) ----- */
function admOrders(q){
  if (!S.orders.length) return `<h3>Orders</h3><p class="muted">No orders yet.</p>`;
  const f = q.get('f') || 'all';
  const F = {
    all: o => true,
    review: o => orderState(o) === 'review',
    pending: o => orderState(o) === 'pending',
    paid: o => o.paid,
    rejected: o => orderState(o) === 'rejected' || orderState(o) === 'cancelled',
  };
  const counts = {all: S.orders.length, review: 0, pending: 0, paid: 0, rejected: 0};
  for (const o of S.orders){ const st = orderState(o); if (st === 'review') counts.review++; else if (st === 'pending') counts.pending++; else if (st === 'paid') counts.paid++; else counts.rejected++; }
  const rows = S.orders.filter(F[f] || F.all);
  return `<h3>Orders</h3>
  <div class="tag-row" style="margin-bottom:12px">
    ${[['all','All'],['review','Awaiting approval'],['pending','Unpaid'],['paid','Paid'],['rejected','Rejected / cancelled']].map(([id, lbl]) => `<a class="chip click ${f === id ? 'active' : ''}" href="#/admin?tab=orders&f=${id}">${lbl} · ${counts[id]}</a>`).join('')}
  </div>
  <div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th class="r">Total</th><th>Status</th><th class="r">Actions</th></tr></thead>
    <tbody>
      ${rows.map(o => { const st = orderState(o); return `<tr>
        <td><b style="font-family:var(--ff-heading);letter-spacing:.04em">${o.id}</b><div class="muted" style="font-size:12.5px">${timeStr(o.at)} · ${o.items.length} item${o.items.length===1?'':'s'}</div></td>
        <td>${esc(o.customer.name)}<div class="muted" style="font-size:12.5px">${esc(o.customer.email)}</div></td>
        <td>${esc(o.paymentName)}${o.txnRef ? `<div class="muted" style="font-size:12px">ref ${esc(o.txnRef)}</div>` : ''}</td>
        <td class="r" style="white-space:nowrap;font-family:var(--ff-heading);font-weight:700">${amt(o.totals.total)}</td>
        <td>${st === 'paid' ? '<span class="chip chip-ok">Paid — released</span>' : st === 'review' ? '<span class="chip chip-warn">Awaiting approval</span>' : st === 'rejected' ? `<span class="chip chip-danger">Rejected${o.refunded ? ' · refunded' : ''}</span>` : st === 'cancelled' ? '<span class="chip chip-meta">Cancelled</span>' : '<span class="chip chip-meta">Awaiting payment</span>'}</td>
        <td class="r" style="white-space:nowrap">
          ${st === 'review' || st === 'pending' ? `<button class="btn btn-sm" data-act="adm-approve" data-id="${o.id}">${IC('checkCircle',14)} Approve</button>` : ''}
          ${st === 'review' || st === 'pending' ? `<button class="btn btn-sm btn-danger" data-act="adm-reject-open" data-id="${o.id}">${IC('x',14)} Reject</button>` : ''}
          <a class="btn btn-sm btn-ghost" href="#/order/${o.id}">View</a>
        </td>
      </tr>`; }).join('') || `<tr><td colspan="6" class="muted">No orders with this filter.</td></tr>`}
    </tbody>
  </table></div>
  <p class="muted" style="font-size:13px;margin-top:10px">“Approve” is the only action that releases licence keys: it pulls a key per item from the pool, marks the order paid and unlocks the codes on the customer's order page and account. “Reject” cancels the order and refunds wallet payments.</p>`;
}

/* ----- customers ----- */
function admCustomers(){
  return `<h3>Customers</h3>
  <div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th class="r">Orders</th><th class="r">Wallet</th><th class="r">Adjust wallet</th><th>City</th></tr></thead>
    <tbody>
      ${(S.users || []).map(u => {
        const os = S.orders.filter(o => o.userId === u.id).length;
        const w = (S.wallets || {})[u.id];
        return `<tr>
          <td><b>${esc(u.name)}</b></td>
          <td>${esc(u.email)}</td>
          <td>${u.role === 'admin' ? '<span class="chip chip-tag">Admin</span>' : '<span class="chip chip-meta">Customer</span>'}</td>
          <td class="r">${os}</td>
          <td class="r" style="white-space:nowrap">${amt(w ? w.balance : 0)}</td>
          <td class="r" style="white-space:nowrap">
            <input class="field wadj-inp" id="wadj-${u.id}" type="number" placeholder="± PKR" style="width:100px;display:inline-block;padding:6px 8px;font-size:13px">
            <button class="btn btn-sm btn-ghost" data-act="adm-wallet-adj" data-uid="${u.id}" title="Add or subtract from this customer's wallet">${IC('plus',13)} Apply</button>
          </td>
          <td>${esc(u.city || '—')}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table></div>
  <p class="muted" style="font-size:13px;margin-top:10px">Wallet adjustments are recorded as manual credit/debit transactions on the customer's wallet ledger. Use negative amounts to deduct.</p>`;
}

/* ----- global SEO settings ----- */
function sitemapURLs(){
  const urls = [ { u: SITE_BASE + '/', priority: '1.0', freq: 'daily' } ];
  for (const c of DATA.CATS.filter(c => !c.hidden)){
    const s = categorySeo(c);
    if (s && s.noindex) continue;
    urls.push({ u: SITE_BASE + '/categories/' + effectiveCategorySlug(c), priority: '0.8', freq: 'weekly' });
  }
  for (const p of CATALOG()){
    const s = productSeo(p);
    if (s && s.noindex) continue;
    urls.push({ u: SITE_BASE + '/products/' + effectiveProductSlug(p), priority: '0.9', freq: 'weekly' });
  }
  return urls;
}
function sitemapXML(){
  const today = new Date().toISOString().slice(0, 10);
  const urls = sitemapURLs();
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => `  <url>\n    <loc>${esc(u.u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n') +
    '\n</urlset>\n';
}
function robotsPreview(){
  return seoSettings().robots.trim() || defaultRobotsText();
}
function _clip(text){
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text); return; }
  } catch(e){}
  const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch(e){}
  ta.remove();
}
function _dl(filename, text, type){
  const blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 800);
}
function admSeo(){
  const cfg = seoSettings();
  const urls = sitemapURLs();
  const reds = seoRedirects().slice().reverse();
  const today = new Date().toISOString().slice(0, 10);
  const gaSnippet = seoSnippetLines('ga4', cfg.ga4);
  const pixelSnippet = seoSnippetLines('pixel', cfg.pixel);
  const gscSnippet = seoSnippetLines('gsc', cfg.gsc);
  return `<h3>SEO</h3>
  <p class="sec-lede" style="margin-top:-6px">Store-wide search-visibility settings. Changes apply live to the storefront — titles, descriptions, canonical URLs, JSON-LD, sitemap and robots.txt all update instantly.</p>

  <div class="seo-section">
    <h4>Default title template</h4>
    <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">Applied to every page <b>without</b> a custom SEO title. Use <code>{title}</code> and <code>{store}</code> tokens.</p>
    <div class="seo-tpl-row">
      <input class="field" id="seo-tpl" value="${esc(cfg.tpl)}" placeholder="{title} | CodesDukaan.pk" maxlength="140" spellcheck="false">
      <button class="btn btn-ghost btn-sm" data-act="adm-seo-reset-tpl" type="button">${IC('refresh',13)} Default</button>
    </div>
    <div class="seo-tpl-preview" id="seo-tpl-preview"></div>
  </div>

  <div class="seo-section">
    <h4>Social share defaults (Open Graph)</h4>
    <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">Fallbacks used when a page leaves its share fields blank — WhatsApp, Instagram and Facebook all render the same card.</p>
    <div class="seo-og-grid">
      <div><label class="field-label" for="seo-og-image">Default share image</label><select class="field" id="seo-og-image">${imageOptions(cfg.ogImage || '')}</select></div>
      <div><label class="field-label" for="seo-og-title">Default share title</label><input class="field" id="seo-og-title" value="${esc(cfg.ogTitle)}" placeholder="Used when a page has no custom OG title" maxlength="120"></div>
      <div style="grid-column:1/-1"><label class="field-label" for="seo-og-desc">Default share description</label><textarea class="field" id="seo-og-desc" rows="2" maxlength="200" placeholder="Used when a page has no description yet">${esc(cfg.ogDescription)}</textarea></div>
    </div>
    <div class="seo-og-preview" id="seo-og-preview"></div>
  </div>

  <div class="seo-section">
    <h4>Tracking &amp; verification</h4>
    <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">IDs are stored in this browser and rendered into the page. Only the Search Console tag is injected automatically — GA4 and Meta Pixel are shown as copyable snippets (the demo makes no network calls).</p>
    <div class="seo-track-grid">
      <div><label class="field-label" for="seo-gsc">Google Search Console verification</label><input class="field" id="seo-gsc" value="${esc(cfg.gsc)}" placeholder="google-site-verification token" spellcheck="false"><p class="muted" style="font-size:11.5px;margin:4px 0 0">Auto-injected into the head of every page.</p></div>
      <div><label class="field-label" for="seo-ga4">Google Analytics 4 ID</label><input class="field" id="seo-ga4" value="${esc(cfg.ga4)}" placeholder="G-XXXXXXXXXX" spellcheck="false"></div>
      <div><label class="field-label" for="seo-pixel">Meta Pixel ID</label><input class="field" id="seo-pixel" value="${esc(cfg.pixel)}" placeholder="123456789012345" spellcheck="false"></div>
    </div>
    <div class="seo-snip-row">
      <div class="seo-snip"><b>Search Console meta</b><pre>${esc(gscSnippet)}</pre><button class="btn btn-ghost btn-sm" data-act="adm-seo-copy" data-out="gsc">${IC('copy',13)} Copy</button></div>
      <div class="seo-snip"><b>GA4 snippet</b><pre>${esc(gaSnippet)}</pre><button class="btn btn-ghost btn-sm" data-act="adm-seo-copy" data-out="ga4">${IC('copy',13)} Copy</button></div>
      <div class="seo-snip"><b>Meta Pixel snippet</b><pre>${esc(pixelSnippet)}</pre><button class="btn btn-ghost btn-sm" data-act="adm-seo-copy" data-out="pixel">${IC('copy',13)} Copy</button></div>
    </div>
  </div>

  <div class="seo-section">
    <h4>Robots.txt</h4>
    <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">Blocked by default: <code>/admin</code>, <code>/cart</code>, <code>/checkout</code>, <code>/account</code>. Edit as needed.</p>
    <textarea class="field seo-robots" id="seo-robots" rows="8" spellcheck="false">${esc(cfg.robots)}</textarea>
    <p class="muted" style="font-size:11.5px;margin:6px 0 0">This is a demo — the file is a copyable text block. Wire it to <code>robots.txt</code> at the site root when deploying.</p>
    <div class="tag-row" style="margin-top:10px">
      <button class="btn btn-ghost btn-sm" data-act="adm-seo-copy" data-out="robots">${IC('copy',13)} Copy robots.txt</button>
      <button class="btn btn-ghost btn-sm" data-act="adm-seo-download" data-out="robots">${IC('download',13)} Download robots.txt</button>
      <button class="btn btn-ghost btn-sm" data-act="adm-seo-reset-robots">${IC('refresh',13)} Reset to default</button>
    </div>
  </div>

  <div class="seo-section">
    <h4>Sitemap <span class="chip chip-ok" style="font-size:10.5px;padding:2px 8px">auto-updated</span></h4>
    <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">Generated live from the catalogue — add, edit or remove products and categories and the list changes instantly. Excluded: hidden products, noindex products and hidden categories.</p>
    <p class="muted" style="font-size:12px"><b>${urls.length}</b> URLs — home, ${urls.filter(u => u.u.includes('/products/')).length} products, ${urls.filter(u => u.u.includes('/categories/')).length} categories.</p>
    <pre class="seo-sitemap-xml" id="seo-sitemap-preview">${esc(sitemapXML())}</pre>
    <div class="tag-row" style="margin-top:10px">
      <button class="btn btn-ghost btn-sm" data-act="adm-seo-copy" data-out="sitemap">${IC('copy',13)} Copy XML</button>
      <button class="btn btn-ghost btn-sm" data-act="adm-seo-download" data-out="sitemap">${IC('download',13)} Download sitemap.xml</button>
    </div>
  </div>

  <div class="seo-section">
    <h4>Redirects <span class="chip chip-meta" style="font-size:10.5px;padding:2px 8px">old slugs</span></h4>
    <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">Kept automatically when a product or category slug changes — the client follows them like a server-side 301. Copy them into your host's redirect rules too, if you deploy.</p>
    ${reds.length ? `<div class="seo-red-list">${reds.map((r, i) => `<div class="seo-red-row"><span class="chip chip-meta" style="font-size:10px;padding:1px 7px">${r.type}</span><code class="seo-red-from">${esc(r.from)}</code><span class="seo-red-arrow">→</span><code class="seo-red-to">${esc(r.to)}</code><span class="muted" style="font-size:11px">${esc((r.at || '').slice(0, 10))}</span><button class="btn btn-sm btn-ghost" data-act="adm-seo-red-del" data-idx="${seoRedirects().length - 1 - i}" title="Delete redirect">${IC('trash',13)}</button></div>`).join('')}</div>
      <div class="tag-row" style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-act="adm-seo-copy" data-out="redirects">${IC('copy',13)} Copy all rules</button></div>`
      : `<p class="muted" style="font-size:13px">No redirects yet — change a slug in a product or category and the old URL is saved here automatically.</p>`}
  </div>

  <div class="tag-row" style="margin-top:14px;position:sticky;bottom:0;background:var(--page,#0e0714);padding:10px 0;border-top:1px solid var(--line-soft);z-index:2">
    <button class="btn" data-act="adm-seo-save">${IC('check',15)} Save SEO settings</button>
  </div>`;
}
function seoSnippetLines(kind, value){
  const v = (value || '').trim();
  if (kind === 'gsc') return '<meta name="google-site-verification" content="' + esc(v || 'verification-code') + '" />';
  if (kind === 'ga4') {
    const id = v || 'G-XXXXXXXXXX';
    return [
      '<!-- Google Analytics (GA4) -->',
      '<script async src="https://www.googletagmanager.com/gtag/js?id=' + id + '">' + '</' + 'script>',
      '<script>',
      '  window.dataLayer = window.dataLayer || [];',
      '  function gtag(){dataLayer.push(arguments);}',
      '  gtag("js", new Date());',
      '  gtag("config", "' + id + '");',
      '</' + 'script>',
    ].join('\n');
  }
  if (kind === 'pixel') {
    const id = v || '123456789012345';
    return [
      '<!-- Meta Pixel -->',
      '<script>',
      '  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;f.getElementsByTagName(e)[0].parentNode.insertBefore(t,f.getElementsByTagName(e)[0])}(window, document,"script","https://connect.facebook.net/en_US/fbevents.js");',
      '  fbq("init", "' + id + '");',
      '  fbq("track", "PageView");',
      '</' + 'script>',
    ].join('\n');
  }
  return '';
}
function seoSnippet(kind){
  const cfg = seoSettings();
  if (kind === 'gsc') return seoSnippetLines('gsc', cfg.gsc);
  if (kind === 'ga4') return seoSnippetLines('ga4', cfg.ga4);
  if (kind === 'pixel') return seoSnippetLines('pixel', cfg.pixel);
  if (kind === 'robots') return robotsPreview();
  if (kind === 'sitemap') return sitemapXML();
  if (kind === 'redirects') {
    const list = seoRedirects();
    if (!list.length) return '# No redirects yet';
    return list.map(r => `${r.type}: /${r.type === 'product' ? 'products' : 'categories'}/${r.from} -> /${r.type === 'product' ? 'products' : 'categories'}/${r.to}`).join('\n');
  }
  return '';
}
function seoSave(kind){
  const robotsRaw = (document.getElementById('seo-robots')?.value || '').trim();
  const cfg = Object.assign(seoSettings(), { tpl: (document.getElementById('seo-tpl')?.value || '').trim() || DEFAULT_TITLE_TEMPLATE, ogImage: (document.getElementById('seo-og-image')?.value || '').trim(), ogTitle: (document.getElementById('seo-og-title')?.value || '').trim(), ogDescription: (document.getElementById('seo-og-desc')?.value || '').trim(), robots: robotsRaw ? robotsRaw : defaultRobotsText(), gsc: (document.getElementById('seo-gsc')?.value || '').trim(), ga4: (document.getElementById('seo-ga4')?.value || '').trim(), pixel: (document.getElementById('seo-pixel')?.value || '').trim() });
  S.seo = cfg;
  saveState();
  return cfg;
}
/* ----- settings ----- */
function admSettings(){
  const rate = rateUSD();
  const isDefault = !(S.ratePKRtoUSD > 0) || S.ratePKRtoUSD === 276;
  const example = 3100;
  return `<h3>Settings</h3>
  <p class="sec-lede" style="margin-top:-6px">Manage storefront settings. Every change applies to the live demo store instantly.</p>
  <div class="ky-row" style="margin-top:10px">
    <div>
      <label class="field-label" for="rate-usd">PKR per 1 USD</label>
      <input class="field" id="rate-usd" type="number" min="1" max="10000" step="0.1" value="${rate}" style="max-width:240px">
      <p class="muted" style="font-size:12px;margin:6px 0 0">Default demo rate: PKR 276. Enter how many PKR equal 1 USD.</p>
    </div>
    <div style="display:flex;align-items:flex-end;gap:10px">
      <button class="btn" data-act="adm-set-rate">${IC('check',16)} Save rate</button>
      <button class="btn btn-ghost" data-act="adm-rate-reset" ${isDefault ? 'disabled style="opacity:.45"' : ''}>${IC('refresh',15)} Reset</button>
    </div>
  </div>
  <div class="ky-row" style="margin-top:14px;gap:16px;align-items:stretch;justify-content:center;border:1px solid var(--line-soft);border-radius:var(--radius-md);padding:18px;background:#160824">
    <b>Current effective rate</b>
    <div class="quick-col" style="margin-top:8px;gap:8px">
      <div class="health-line">${IC('globe',15)} 1 USD = <b>PKR ${fmtNum(rate)}</b> ${isDefault ? '<span class="chip chip-meta">default</span>' : '<span class="chip chip-ok">custom</span>'}</div>
      <div class="health-line">${IC('coins',15)} PKR 3,100 paid = <b>$${(example / rate).toFixed(2)} USD</b></div>
      <div class="health-line">${IC('info',15)} Applies everywhere USD is displayed: store prices, cart, checkout, orders — live on every page.</div>
    </div>
  </div>`;
}

function admCoupons(){
  const all = couponsAll();
  return `<h3>Coupons</h3>
  <div style="overflow-x:auto"><table class="order-table">
    <thead><tr><th>Code</th><th class="r">Discount</th><th>Label</th><th class="r"></th></tr></thead>
    <tbody>
      ${Object.entries(all).map(([code, c]) => `<tr>
        <td><span class="code-pill">${esc(code)}</span></td>
        <td class="r">${c.pct}%</td>
        <td>${esc(c.label || '')}</td>
        <td class="r"><button class="btn btn-sm btn-ghost" data-act="adm-del-coupon" data-code="${esc(code)}">${IC('trash',14)} Delete</button></td>
      </tr>`).join('') || `<tr><td colspan="4" class="muted">No coupons.</td></tr>`}
    </tbody>
  </table></div>
  <div class="ky-row" style="margin-top:16px">
    <div><label class="field-label" for="cp-code">New coupon code</label><input class="field" id="cp-code" placeholder="EID15" style="text-transform:uppercase"></div>
    <div><label class="field-label" for="cp-pct">Discount %</label><input class="field" id="cp-pct" type="number" min="1" max="90" placeholder="15"></div>
    <div style="display:flex;align-items:flex-end"><button class="btn" data-act="adm-add-coupon">${IC('plus',16)} Add coupon</button></div>
  </div>`;
}

/* ================= welcome modal (override) ================= */
function welcomeModal(){
  ovRoot().insertAdjacentHTML('beforeend', `<div class="modal-wrap show" id="welcome" style="z-index:95" role="dialog" aria-modal="true" aria-label="Demo intro">
    <div class="m-back" data-act="welcome-close"></div>
    <div class="modal" style="width:min(660px,100%)">
      <button class="icon-btn modal-x" data-act="welcome-close" aria-label="Close">${IC('x',16)}</button>
      <div style="padding:26px 26px 22px">
        <span class="eyebrow">${IC('sparkles',14)} Concept redesign · interactive demo v2</span>
        <h2 class="h-sec" style="margin-top:10px;font-size:34px">CodesDukaan <span class="accent">Digital Store</span></h2>
        <p class="muted" style="margin-top:10px;font-size:15.5px;line-height:1.6">A working demo of the new storefront — brand and catalogue stay <b style="color:#ddd">CodesDukaan's</b>. Now with full <b style="color:#ddd">accounts, wallet, order→payment flow</b>, a <b style="color:#ddd">licence-key approval gate</b> and an <b style="color:#ddd">admin dashboard</b> with analytics.</p>
        <div class="why-grid" style="margin-top:14px">
          <div class="why-card"><b>Wallet & checkout</b><p>Top up a wallet and pay from it, or pay by JazzCash / EasyPaisa / bank and submit the payment for approval.</p></div>
          <div class="why-card"><b>Approval gate</b><p>No licence key is delivered until an admin approves the payment — approve to release, reject to cancel (wallet refunds automatically).</p></div>
          <div class="why-card"><b>Admin dashboard</b><p>Analytics, approvals queue, products & prices, licence-key pool, orders, customers (wallet adjustments) and coupons.</p></div>
          <div class="why-card"><b>Testing accounts</b><p>Customer: demo@codesdukaan.pk · demo123<br>Admin: admin@codesdukaan.pk · admin123</p></div>
        </div>
        <div class="tag-row" style="margin-top:16px">
          <button class="btn" data-act="welcome-close">Explore the demo ${IC('arrowR',16)}</button>
          <button class="btn btn-outline" data-act="quick-login" data-email="demo@codesdukaan.pk">${IC('key',15)} Sign in as test customer</button>
          <button class="btn btn-ghost" data-act="quick-login" data-email="admin@codesdukaan.pk">${IC('settings',15)} Admin demo</button>
        </div>
      </div>
    </div>
  </div>`);
  document.body.style.overflow = 'hidden';
}

/* ---------- live SEO preview (title template + OG card) ---------- */
function updateSeoPreview(){
  const store = SITE.name;
  const tplEl = document.getElementById('seo-tpl');
  const tpl = (tplEl && tplEl.value.trim()) || DEFAULT_TITLE_TEMPLATE;
  const prev = document.getElementById('seo-tpl-preview');
  if (prev) prev.innerHTML = `<span style="opacity:.65">Example:</span> <b>${esc(tplTitle(tpl, { title: 'Valorant Points in Pakistan', store }))}</b>`;
  const imgKey = (document.getElementById('seo-og-image')?.value || '').trim();
  const img = imgKey ? mediaDataUrl(imgKey) : '';
  const ogTitle = (document.getElementById('seo-og-title')?.value || '').trim() || tplTitle(tpl, { title: 'Product name', store });
  const ogDesc = (document.getElementById('seo-og-desc')?.value || '').trim() || 'Share this link and show guests a clean card in WhatsApp, Instagram and Facebook.';
  const card = document.getElementById('seo-og-preview');
  if (card) card.innerHTML = `<div class="seo-card">${img ? `<img src="${img}" alt="">` : `<div class="seo-card-img-ph">${IC('image',22)}</div>`}<div class="seo-card-body"><span class="seo-card-domain">codesdukaan.pk</span><b>${esc(ogTitle)}</b><p>${esc(ogDesc)}</p></div></div>`;
}
document.addEventListener('input', e => {
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'seo-tpl' || t.id === 'seo-og-image' || t.id === 'seo-og-title' || t.id === 'seo-og-desc') updateSeoPreview();
});

/* ================= extra click handling (v2 acts) ================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  switch (act){
    case 'quick-login': quickLogin(el.dataset.email); break;
    case 'save-order-payment': {
      const order = S.orders.find(o => o.id === el.dataset.id);
      const select = document.getElementById('reserved-payment');
      const method = select?.value;
      if (!order || !method){ const err=document.getElementById('reserved-payment-error'); if(err){err.textContent='Choose a payment method to continue.';err.style.display='block';} break; }
      if (!PAYMENT_METHODS.some(x=>x.id===method&&x.id!=='wallet')){toast('That payment method is unavailable','err');break;}
      order.payment=method; order.paymentName=PAYMENT_METHODS.find(x=>x.id===method).name;
      order.status='Awaiting payment confirmation'; saveState(); toast('Payment method saved','ok'); render(); break;
    }
    case 'confirm-paid': {
      /* customer submits payment proof — order goes into the admin approval queue.
         Licence keys are NOT released here; only an admin Approve does that. */
      const order = S.orders.find(o => o.id === el.dataset.id);
      if (!order || order.paid) break;
      if (orderState(order) === 'review'){ toast('Already submitted — waiting for admin approval', 'info'); break; }
      const refInp = document.getElementById('txn-ref');
      const ref = (refInp && refInp.value.trim()) || (order.payment === 'card' ? 'CARD-DEMO-' + order.id.slice(-4) : 'MANUAL-' + order.id.slice(-4));
      submitPayment(order, ref);
      saveState();
      toast('Payment submitted — waiting for admin approval', 'ok');
      render();
      break;
    }
    /* ----- admin: approvals ----- */
    case 'adm-approve': {
      if (!S.user || S.user.role !== 'admin'){ toast('Admin access required', 'err'); break; }
      const order = S.orders.find(o => o.id === el.dataset.id);
      if (!order || order.paid) break;
      releaseOrder(order, order.txnRef, S.user.email);
      toast('Order approved — licence keys released', 'ok');
      render();
      break;
    }
    case 'adm-reject-open': {
      if (!S.user || S.user.role !== 'admin'){ toast('Admin access required', 'err'); break; }
      const order = S.orders.find(o => o.id === el.dataset.id);
      if (!order || order.paid) break;
      ovRoot().innerHTML = `<div class="modal-wrap show" role="dialog" aria-modal="true" aria-label="Reject order">
        <div class="m-back" data-act="close-ov"></div>
        <div class="modal" style="width:min(520px,100%)">
          <button class="icon-btn modal-x" data-act="close-ov" aria-label="Close">${IC('x',16)}</button>
          <div class="adm-modal">
            <h3 class="adm-mtitle">${IC('x',18)} Reject order ${order.id}?</h3>
            <p class="muted" style="font-size:14px;margin-top:6px">No licence keys will be delivered to the customer.${order.payment === 'wallet' ? ' The wallet amount is refunded automatically.' : ''}</p>
            <label class="field-label" for="rj-reason" style="margin-top:12px">Reason shown to the customer</label>
            <input class="field" id="rj-reason" placeholder="e.g. Payment not received in our account" value="Payment could not be verified">
            <div class="tag-row" style="margin-top:16px">
              <button class="btn btn-danger" data-act="adm-reject-do" data-id="${order.id}">${IC('x',16)} Reject order</button>
              <button class="btn btn-ghost" data-act="close-ov">Cancel</button>
            </div>
          </div>
        </div>
      </div>`;
      document.body.style.overflow = 'hidden';
      break;
    }
    case 'adm-reject-do': {
      if (!S.user || S.user.role !== 'admin'){ toast('Admin access required', 'err'); break; }
      const order = S.orders.find(o => o.id === el.dataset.id);
      if (!order || order.paid) break;
      const reason = (document.getElementById('rj-reason')?.value || '').trim() || 'Payment could not be verified';
      rejectOrder(order, reason);
      closeOverlays();
      toast(`Order rejected${order.refunded ? ' — wallet refunded' : ''}`, 'ok');
      render();
      break;
    }
    /* ----- admin: wallet adjust ----- */
    case 'adm-wallet-adj': {
      if (!S.user || S.user.role !== 'admin'){ toast('Admin access required', 'err'); break; }
      const uidv = el.dataset.uid;
      const inp = document.getElementById('wadj-' + uidv);
      const amt = Math.trunc(+inp.value || 0);
      if (!amt){ toast('Enter a positive or negative amount', 'err'); break; }
      const u = (S.users || []).find(x => x.id === uidv);
      if (!u) break;
      const w = walletOf(uidv);
      if (w.balance + amt < 0){ toast(`Cannot deduct more than the balance (${money(w.balance)})`, 'err'); break; }
      walletTxn(uidv, amt, `${amt > 0 ? 'Manual credit' : 'Manual debit'} by admin`, 'ADJ-' + Date.now().toString(36).toUpperCase());
      saveState();
      toast(`${money(Math.abs(amt))} ${amt > 0 ? 'credited to' : 'deducted from'} ${u.name}'s wallet`, 'ok');
      render();
      break;
    }
    case 'wt-amt': {
      const inp = document.getElementById('wt-amount'); if (inp){ inp.value = el.dataset.amt; inp.focus(); }
      break;
    }
    case 'wallet-topup': {
      if (!S.user) break;
      const amt = Math.floor(+document.getElementById('wt-amount').value || 0);
      const method = document.getElementById('wt-method').value;
      const names = {jazzcash:'JazzCash', easypaisa:'EasyPaisa', nayapay:'NayaPay', card:'Card'};
      if (amt < 100){ toast('Minimum top-up is PKR 100', 'err'); break; }
      if (amt > 500000){ toast('Demo limit: PKR 500,000 per top-up', 'err'); break; }
      walletTxn(S.user.id, amt, `Wallet top-up via ${names[method] || method}`, 'WT-' + Date.now().toString(36).toUpperCase());
      saveState(); toast(`${money(amt)} added to your wallet`, 'ok'); render();
      break;
    }
    /* ----- admin: settings ----- */
    case 'adm-set-rate': {
      const inp = document.getElementById('rate-usd');
      const v = Number(inp && inp.value);
      if (!isFinite(v) || v < 1 || v > 10000){ toast('Enter a valid rate — 1 to 10,000 PKR per USD', 'err'); break; }
      S.ratePKRtoUSD = Math.round(v * 100) / 100;
      saveState(); toast(`Rate saved — 1 USD = PKR ${fmtNum(S.ratePKRtoUSD)}`, 'ok'); render();
      break;
    }
    case 'adm-rate-reset': delete S.ratePKRtoUSD; saveState(); toast('Rate reset to default (PKR 276 / USD)', 'ok'); render(); break;
    /* ----- admin: global SEO ----- */
    case 'adm-seo-save': {
      seoSave('global');
      toast('SEO settings saved — storefront updated', 'ok');
      render(); break;
    }
    case 'adm-seo-reset-tpl': {
      const inp = document.getElementById('seo-tpl');
      if (inp){ inp.value = DEFAULT_TITLE_TEMPLATE; updateSeoPreview(); }
      break;
    }
    case 'adm-seo-reset-robots': {
      const inp = document.getElementById('seo-robots');
      if (inp) inp.value = defaultRobotsText();
      break;
    }
    case 'adm-seo-copy': {
      const k = el.dataset.out;
      if (k && seoSnippet(k)){ _clip(seoSnippet(k)); toast('Copied to clipboard', 'ok'); }
      else toast('Nothing to copy yet', 'err');
      break;
    }
    case 'adm-seo-download': {
      const k = el.dataset.out;
      if (k === 'robots') _dl('robots.txt', robotsPreview(), 'text/plain;charset=utf-8');
      else if (k === 'sitemap') _dl('sitemap.xml', sitemapXML(), 'application/xml;charset=utf-8');
      if (k === 'robots' || k === 'sitemap') toast('Download started', 'ok');
      break;
    }
    case 'adm-seo-red-del': {
      const idx = +el.dataset.idx;
      const before = seoRedirects().length;
      S.redirects = seoRedirects().filter((_, i) => i !== idx);
      if (seoRedirects().length !== before){ saveState(); toast('Redirect deleted', 'ok'); render(); }
      break;
    }
    /* ----- admin: products ----- */
    case 'media-upload-open': {
      const inp = document.getElementById('media-file-input');
      if (inp) inp.click();
      break;
    }
    case 'media-edit': ovRoot().innerHTML = mediaEditModal(el.dataset.key); break;
    case 'media-copy': mediaCopyUrl(el.dataset.key); break;
    case 'media-save': {
      const key = el.dataset.key;
      const title = (document.getElementById('media-title')?.value || '').trim();
      const url = (document.getElementById('media-url')?.value || '').trim();
      const alt = (document.getElementById('media-alt')?.value || '').trim();
      if (!title){ toast('Give the image a title', 'err'); break; }
      if (!url){ toast('Give the image a URL', 'err'); break; }
      const it = mediaItem(key);
      if (it){
        it.title = title; it.url = url; it.alt = alt;
        saveState(); toast('Image saved', 'ok'); closeOverlays(); render(); break;
      }
      if (!S.mediaMeta) S.mediaMeta = {};
      if (!title && !url && !alt) delete S.mediaMeta[key];
      else S.mediaMeta[key] = Object.fromEntries(Object.entries({ title, url, alt }).filter(([, v]) => v));
      saveState(); toast('Image saved', 'ok'); closeOverlays(); render(); break;
    }
    case 'media-del': {
      const key = el.dataset.key;
      const before = mediaList().length;
      S.media = mediaList().filter(x => x.key !== key);
      if (mediaList().length !== before){ saveState(); toast('Image deleted', 'ok'); closeOverlays(); render(); }
      break;
    }
    case 'adm-p-edit': admOpenEdit(el.dataset.pid); break;
    case 'adm-np-open': admOpenNew(); break;
    case 'adm-cat-new': admOpenCategory(''); break;
    case 'adm-cat-edit': admOpenCategory(el.dataset.slug); break;
    case 'adm-cat-save': admSaveCategory(el.dataset.slug,el.dataset.edit==='1'); break;
    case 'adm-cat-hide': { const ov=S.cadmin[el.dataset.slug]||{}; const c=DATA.CATS.find(x=>x.slug===el.dataset.slug); ov.hidden=!(c&&c.hidden); S.cadmin[el.dataset.slug]=ov; saveState();applyAdminEdits();render();break; }
    case 'adm-cat-del': { const slug=el.dataset.slug; if(DATA.PRODUCTS.some(p=>p.cat===slug)){toast('Move or delete this category’s products first','err');break;} S.cnew=S.cnew.filter(x=>x.slug!==slug); delete S.cadmin[slug]; saveState();applyAdminEdits();render();break; }
    case 'adm-p-save': admSaveProduct(el.dataset.pid); break;
    case 'adm-p-reset': {
      delete S.padmin[el.dataset.pid];
      const npr = (S.pnew || []).find(x => x.id === el.dataset.pid);
      if (npr) npr.seo = undefined;
      saveState(); applyAdminEdits(); closeOverlays(); toast('Product reset to original', 'ok'); render(); break;
    }
    case 'adm-p-seo-reset': {
      const sid = el.dataset.pid;
      const sov = S.padmin[sid] || {};
      delete sov.seo;
      if (!sov.name && !sov.cat && !sov.hidden && !sov.coming && !sov.prices && !sov.varSale && !sov.variants && !sov.image && !sov.vimages && !sov.sale) delete S.padmin[sid]; else S.padmin[sid] = sov;
      const sn = (S.pnew || []).find(x => x.id === sid);
      if (sn) sn.seo = undefined;
      saveState(); applyAdminEdits(); closeOverlays(); toast('SEO reset to auto-generated', 'ok'); render(); break;
    }
    case 'adm-p-hide': {
      const ov = S.padmin[el.dataset.pid] || {};
      const cur = DATA.PRODUCTS.find(x => x.id === el.dataset.pid);
      ov.hidden = !(cur && cur.hidden);
      S.padmin[el.dataset.pid] = ov; saveState(); applyAdminEdits();
      toast(ov.hidden ? 'Product hidden from store' : 'Product visible in store', 'ok'); render();
      break;
    }
    case 'adm-p-del': {
      const pid = el.dataset.pid;
      S.pnew = S.pnew.filter(x => x.id !== pid);
      delete S.padmin[pid];
      saveState(); applyAdminEdits(); toast('Custom product deleted', 'ok'); render();
      break;
    }
    case 'adm-np-save': admCreateProduct(); break;
    /* ----- admin: keys ----- */
    case 'adm-add-keys': {
      const ta = document.getElementById('ky-new');
      const lines = (ta?.value || '').split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length){ toast('Paste at least one key (one per line)', 'err'); break; }
      const arr = poolList(el.dataset.vid);
      let added = 0;
      for (const code of lines){ if (arr.some(k => k.code === code)) continue; arr.push({code, at: Date.now(), usedBy: null, usedAt: null}); added++; }
      saveState(); toast(`${added} key${added === 1 ? '' : 's'} added to the pool`, 'ok'); render();
      break;
    }
    case 'adm-del-key': {
      const arr = poolList(el.dataset.vid);
      const i = arr.findIndex(k => k.code === el.dataset.code);
      if (i >= 0 && !arr[i].usedBy){ arr.splice(i, 1); saveState(); toast('Key removed', 'ok'); render(); }
      break;
    }
    /* ----- admin: orders ----- */
    case 'adm-cancel-order': {
      const o = S.orders.find(x => x.id === el.dataset.id);
      if (o && !o.paid){ rejectOrder(o, 'Cancelled by the store'); toast(o.refunded ? 'Order cancelled — wallet refunded' : 'Order cancelled', 'ok'); render(); }
      break;
    }
    /* ----- admin: coupons ----- */
    case 'adm-add-coupon': {
      const code = (document.getElementById('cp-code').value || '').trim().toUpperCase();
      const pct = Math.floor(+document.getElementById('cp-pct').value || 0);
      if (!code){ toast('Enter a coupon code', 'err'); break; }
      if (pct < 1 || pct > 90){ toast('Discount must be 1–90%', 'err'); break; }
      S.coupons[code] = {pct, label: `${pct}% off`};
      S.removedCoupons = (S.removedCoupons || []).filter(c => c !== code);
      saveState(); toast(`Coupon ${code} created`, 'ok'); render();
      break;
    }
    case 'adm-del-coupon': {
      const code = el.dataset.code;
      if (S.coupons[code]) delete S.coupons[code];
      if (DATA.COUPONS[code] && !(S.removedCoupons || []).includes(code)) S.removedCoupons.push(code);
      saveState(); toast(`Coupon ${code} deleted`, 'ok'); render();
      break;
    }
  }
});

/* ================= routes ================= */
ROUTES.push({re: /^\/admin$/, name:'admin', fn: viewAdmin});

/* boot() moved to the end of src/app_ops.js so the ops module loads first —
   this file registers the /admin route but must not render before app_ops.js
   has initialised its const state (deep-linking to #/admin would hit TDZ). */

/* ----- media drop zone (drag & drop uploads) ----- */
document.addEventListener('dragover', e => {
  if (document.querySelector('[data-media-drop]')) e.preventDefault();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const zone = e.target.closest && e.target.closest('[data-media-drop]');
  if (!zone) return;
  e.preventDefault();
  const inp = document.getElementById('media-file-input');
  if (inp) inp.click();
});
document.addEventListener('drop', e => {
  const zone = e.target.closest('[data-media-drop]');
  if (!zone) return;
  e.preventDefault();
  const files = Array.from(e.dataTransfer && e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  const input = document.getElementById('media-file-input');
  if (!input) return;
  (async () => {
    let added = 0;
    for (const file of files){
      try { const packed = await packImageFile(file, 800); addMediaItem(file, packed); added++; }
      catch (err) { toast('Could not read “' + file.name + '”', 'err'); }
    }
    if (added) { toast(added + ' image' + (added === 1 ? '' : 's') + ' added to Media library', 'ok'); if (typeof render === 'function') render(); }
  })();
});

// Image uploads stay local to this browser demo; downscale large uploads before persisting.
async function packImageFile(file, maxDim){
  const data = await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
  const img = await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=data;});
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', .75);
}
document.addEventListener('change', async e=>{
 const input = e.target.closest('[data-image-upload]');
 if (!input || !input.files || !input.files.length) return;
 const files = Array.from(input.files);
 const kind = input.dataset.imageUpload;
 if (kind === 'media-upload'){
   let added = 0;
   for (const file of files){
     if (!file.type.startsWith('image/')) continue;
     try { const packed = await packImageFile(file, 800); addMediaItem(file, packed); added++; }
     catch (err) { toast('Could not read “' + file.name + '”', 'err'); }
   }
   if (added) { toast(added + ' image' + (added === 1 ? '' : 's') + ' added to Media library', 'ok'); if (typeof render === 'function') render(); }
   else toast('Could not read that image', 'err');
   input.value = '';
   return;
 }
 const file = files[0];
 if (!file.type.startsWith('image/')){ toast('Choose an image file','err'); return; }
 try{
  const packed = await packImageFile(file, kind === 'account-avatar' ? 320 : 800);
  if(kind==='product'){const sel=document.getElementById('pe-image'); if(sel){const it=addMediaItem(file,packed); const o=new Option(it.title,it.key,true,true); sel.add(o);}}
  if(kind==='variant'){const sel=document.querySelector(`[data-vimg="${CSS.escape(input.dataset.vid)}"]`);if(sel){const it=addMediaItem(file,packed); const o=new Option(it.title,it.key,true,true); sel.add(o);}}
  if(kind==='new-variant'){const sel=document.querySelector(`[data-nv-img="${CSS.escape(input.dataset.vid)}"]`);if(sel){const it=addMediaItem(file,packed); const o=new Option(it.title,it.key,true,true); sel.add(o);}}
  if(kind==='category'){const sel=document.getElementById('cat-image');if(sel){const it=addMediaItem(file,packed); const o=new Option(it.title,it.key,true,true); sel.add(o);}}
  if(kind==='new-product'){const sel=document.getElementById('np-img'); if(sel){const it=addMediaItem(file,packed); sel.value=it.key; syncBannerPreview(); syncBannerSide();}}
  if(kind==='account-avatar'&&S.user){S.user.avatar=packed;const u=(S.users||[]).find(x=>x.id===S.user.id);if(u)u.avatar=packed;saveState();toast('Profile photo updated','ok');render();return;}
  toast('Image added to Media library','ok');
 }catch(err){toast('Could not read that image','err');}
});
