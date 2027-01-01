/* ================= CodesDukaan demo · flows =================
   Drawers, modals, cart, checkout, orders, account, static pages, bindings */

/* ---------------- lightweight particles.js-style background ----------------
   Native canvas implementation keeps the preview self-contained and offline. */
function initCdParticles(){
  if (document.getElementById('cd-particles')) return;
  const canvas=document.createElement('canvas'); canvas.id='cd-particles'; canvas.setAttribute('aria-hidden','true');
  document.body.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true}); if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w=0,h=0,dpr=1,pts=[],raf=0,last=0;
  const pointer={x:-9999,y:-9999};
  function resize(){
    w=window.innerWidth;h=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.max(22,Math.min(105,Math.round(w*h/10000)));
    pts=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:reduced?0:(Math.random()-.5)*.65,vy:reduced?0:(Math.random()-.5)*.65,r:Math.random()*1.05+.95}));
    draw(0);
  }
  function draw(ts){
    if(!ctx)return;
    if(ts&&ts-last<30){raf=requestAnimationFrame(draw);return} last=ts||0;
    ctx.clearRect(0,0,w,h);
    for(const p of pts){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<-8)p.x=w+8;else if(p.x>w+8)p.x=-8;
      if(p.y<-8)p.y=h+8;else if(p.y>h+8)p.y=-8;
    }
    const distance=w<600?105:138;
    for(let i=0;i<pts.length;i++){
      const a=pts[i];
      for(let j=i+1;j<pts.length;j++){
        const b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<distance*distance){const alpha=(1-Math.sqrt(d2)/distance)*.46;ctx.strokeStyle=`rgba(174,83,226,${alpha})`;ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
      const pdx=a.x-pointer.x,pdy=a.y-pointer.y;
      if(pdx*pdx+pdy*pdy<95*95){ctx.strokeStyle='rgba(194,93,255,.25)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke()}
      ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fillStyle='rgba(195,100,255,.88)';ctx.fill();
    }
    if(!reduced)raf=requestAnimationFrame(draw);
  }
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf)}else if(!reduced){last=0;raf=requestAnimationFrame(draw)} });
  resize();
}

/* Smooth, accessible product dropdown: custom close timing keeps the panel from snapping shut. */
function closeCdProductsMenu(menu){
  if(!menu || !menu.open || menu.classList.contains('is-closing')) return;
  menu.classList.add('is-closing');
  window.setTimeout(()=>{ menu.open=false; menu.classList.remove('is-closing'); },180);
}
document.addEventListener('click',e=>{
  const summary=e.target.closest('.cd-products-menu > summary');
  const opened=document.querySelector('.cd-products-menu[open]');
  if(summary){
    e.preventDefault();
    const menu=summary.parentElement;
    if(menu.open) closeCdProductsMenu(menu);
    else { if(opened) closeCdProductsMenu(opened); menu.open=true; menu.classList.remove('is-closing'); }
    return;
  }
  if(opened && !opened.contains(e.target)) closeCdProductsMenu(opened);
  const searchMenu = document.querySelector('.cd-search-menu.open');
  if (searchMenu && !searchMenu.contains(e.target)) toggleSearch(false);
});

/* ---------------- search expand ---------------- */
function toggleSearch(force){
  const menu = document.getElementById('cd-search'); if (!menu) return;
  const open = force === undefined ? !menu.classList.contains('open') : force;
  menu.classList.toggle('open', open);
  const btn = menu.querySelector('.cd-search-ico-box');
  if (btn){ btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Submit search' : 'Search products'); btn.setAttribute('title', open ? 'Search' : 'Search products');
    const oldIco = btn.querySelector('svg');
    if (oldIco) oldIco.remove();
    btn.insertAdjacentHTML('afterbegin', open ? IC('arrowR', 22) : IC('search', 22));
  }
  const input = document.getElementById('h-q');
  if (open){
    requestAnimationFrame(() => input?.focus({ preventScroll: true }));
  } else {
    input?.blur();
    const ul = document.getElementById('h-suggest'); if (ul) ul.hidden = true;
  }
}

/* ---------------- overlays ---------------- */
function overlaysEl(){ return document.getElementById('overlays'); }
function ovRoot(){ return document.getElementById('ov-root'); }
function closeOverlays(){
  document.querySelectorAll('.overlay.show').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.drawer.show').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.modal-wrap.show').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.cd-reveal.show').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.cd-reveal-backdrop.show').forEach(e => e.classList.remove('show'));
  if (document.getElementById('cd-reveal-panel')?.contains(document.activeElement)){
    document.querySelector('.cd-reveal-btn')?.focus({preventScroll:true});
  }
  const rb = document.querySelector('.cd-reveal-btn');
  if (rb && rb.getAttribute('aria-expanded') !== 'false'){ rb.setAttribute('aria-expanded','false'); rb.setAttribute('aria-label','Open menu'); }
  document.body.style.overflow = '';
}
function openCartDrawer(){
  closeOverlays();
  ovRoot().innerHTML = `<div class="overlay show" data-act="close-ov"></div>` + cartDrawerHTML();
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => document.querySelector('.drawer')?.classList.add('show'));
}
function openReveal(){
  closeOverlays();
  ovRoot().innerHTML = revealHTML();
  document.body.style.overflow = 'hidden';
  const btn = document.querySelector('.cd-reveal-btn');
  if (btn){ btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-label','Close menu'); }
  requestAnimationFrame(() => {
    document.querySelector('.cd-reveal-backdrop')?.classList.add('show');
    document.querySelector('.cd-reveal')?.classList.add('show');
    const first = document.querySelector('.cd-reveal-link, .cd-reveal-search input');
    first?.focus({preventScroll:true});
  });
  const msearch = document.getElementById('r-search');
  if (msearch) msearch.addEventListener('submit', e => {
    e.preventDefault();
    const q = new FormData(msearch).get('q').toString().trim();
    closeOverlays();
    if (q) go('/search?q=' + encodeURIComponent(q));
  });
}
function revealHTML(){
  const links = [
    {n:'01', label:'Home', href:'#/', meta:'All products & categories', icon:null},
    {n:'02', label:'Payment Methods', href:'#/page/payments', meta:'JazzCash · EasyPaisa · Cards', icon:null},
    {n:'03', label:'My Account', href:'#/account', meta:S.user ? `Signed in as ${esc(S.user.name.split(' ')[0])}` : 'Orders & codes', icon:'user'},
    {n:'04', label:'FAQs', href:'#/page/faq', meta:'Delivery & payments', icon:null},
    {n:'05', label:'WhatsApp Support', href:SITE.waLink, meta:'+92 324 7666222', icon:'whatsapp', external:true},
  ];
  const cats = DATA.CATS.filter(c=>!c.hidden);
  return `<div class="cd-reveal-backdrop" data-act="close-ov"></div>
  <section class="cd-reveal" id="cd-reveal-panel" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="cd-reveal-kicker" style="--i:0"><i></i><b>Menu</b><span class="cd-reveal-count">${links.length} LINKS · ${cats.length} CATEGORIES</span></div>
    <nav class="cd-reveal-links" aria-label="Primary">
      ${links.map((l,i)=>`<a class="cd-reveal-link" style="--i:${i+1}" href="${l.href}" ${l.external ? 'target="_blank" rel="noopener"' : 'data-act="close-ov"'}>
        <span class="cd-reveal-idx">${l.n}</span>
        <span class="cd-reveal-txt"><b>${esc(l.label)}</b><small>${l.meta}</small></span>
        <span class="cd-reveal-arrow">${l.external ? IC('whatsapp',18) : IC('arrowR',18)}</span>
      </a>`).join('')}
    </nav>
    <form class="cd-reveal-search" id="r-search" role="search" autocomplete="off" style="--i:6">
      <input name="q" type="search" placeholder="Search codes…" aria-label="Search codes">
      <button type="submit" aria-label="Search">${IC('search',18)}</button>
    </form>
    <p class="cd-reveal-sec" style="--i:7">Browse by category</p>
    <div class="cd-reveal-cats" style="--i:8">
      ${cats.map((c, idx) => { const products = CATALOG().filter(p=>p.cat===c.slug); return `<details class="mobile-cat-menu" style="--i:${idx+9}"><summary>${IC('chevD',15)}<span><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small></span></summary><div class="mobile-cat-products"><div class="mobile-cat-prods">${products.map(p=>`<a class="mobile-cat-product" href="${productHref(p)}" data-act="close-ov"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}"><span><b>${esc(p.name)}</b><small>${listPriceText(p)}</small></span>${IC('arrowR',13)}</a>`).join('')}</div>${products.length?`<a class="mobile-cat-all" href="${categoryHref(c)}" data-act="close-ov">View all ${esc(c.name)}</a>`:`<a class="mobile-cat-all" href="${categoryHref(c)}" data-act="close-ov">Browse category</a>`}</div></details>`; }).join('')}
    </div>
    <p class="cd-reveal-sec" style="--i:9">More</p>
    <a class="cd-reveal-card" style="--i:10" href="#/account?tab=wallet" data-act="close-ov">${IC('wallet',18)}<span class="rv-txt"><b>Wallet</b><small>${S.user ? amt(walletBal()) + ' balance' : 'Top up & pay instantly'}</small></span>${IC('chevR',15)}</a>
    <a class="cd-reveal-card" style="--i:11" href="#/admin" data-act="close-ov">${IC('settings',18)}<span class="rv-txt"><b>Admin dashboard</b><small>Products · licence keys · orders</small></span>${IC('chevR',15)}</a>
    <a class="btn cd-reveal-wa" style="--i:12" href="${SITE.waLink}" target="_blank" rel="noopener">${IC('whatsapp',18)} WhatsApp support</a>
  </section>`;
}
function cartDrawerHTML(){
  const lines = cartLines(); const t = cartTotals();
  return `<aside class="drawer" role="dialog" aria-label="Shopping cart">
    <div class="drawer-head">
      <h3>${IC('cart',22)} Shopping cart <span class="cnt" id="drawer-count">(${t.n} item${t.n===1?'':'s'})</span></h3>
      <button class="icon-btn" data-act="close-ov" aria-label="Close">${IC('x',17)}</button>
    </div>
    <div class="drawer-body">
      ${lines.length ? lines.map(l => drawerLine(l)).join('') : `
      <div class="acc-empty" style="padding:44px 8px">
        <span class="ic-box">${IC('cart',26)}</span><b>Your cart is empty</b>
        <p class="muted" style="font-size:14.5px">Add a gift card or top-up to get started.</p>
        <a class="btn btn-sm" href="#/" data-act="close-ov">Browse products</a>
      </div>`}
    </div>
    ${lines.length ? `<div class="drawer-foot">
      <div class="drawer-totals-rows">
        <div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>
        ${t.off ? `<div class="t-row"><span class="discount">Coupon ${S.coupon}</span><b class="discount">− ${amt(t.off)}</b></div>` : ''}
        <div class="t-row total"><span>Total</span><b>${amt(t.total)}</b></div>
      </div>
      <a class="btn btn-block" style="margin-top:10px" href="#/checkout" data-act="close-ov">Checkout ${IC('arrowUpRight',17)}</a>
      <a class="btn btn-ghost btn-block" style="margin-top:8px" href="#/cart" data-act="close-ov">View cart</a>
    </div>` : ''}
  </aside>`;
}
function coItemHTML(l){
  return `<div class="co-item" data-co-item="${l.vid}"><img src="${mediaDataUrl(l.p.img)}" alt="">
    <div class="ci-b"><b>${esc(l.p.name)}</b><span data-co-label>${esc(VLABEL(l.p, l.v))} × ${l.qty}</span></div>
    <span class="ci-p" data-co-price>${amt(l.line)}</span></div>`;
}
function coItemsHTML(lines){
  return lines.map(coItemHTML).join('');
}
function drawerLine(l){
  return `<div class="dl-item" data-drawer-item="${l.vid}">
    <img src="${mediaDataUrl(l.p.img)}" alt="">
    <div class="dl-b">
      <b>${esc(l.p.name)}</b>
      <div class="dl-tags"><span class="chip chip-meta">${esc(l.p.region)}</span><span class="chip chip-meta">${esc(VLABEL(l.p, l.v))}</span></div>
      <div class="dl-p">${amt(l.line)} ${l.origUnit != null && l.origUnit !== l.unit ? `<s class="was">${amt(l.origUnit * l.qty)}</s>` : ''} ${l.qty>1?`<span class="muted" style="font-size:12.5px">(${l.qty} × ${amt(l.unit)}${l.origUnit != null && l.origUnit !== l.unit ? ` <s class="was">${amt(l.origUnit)}</s>` : ''})</span>`:''}</div>
    </div>
    <div class="dl-side">
      <button class="dl-rm" data-act="rm-line" data-vid="${l.vid}" aria-label="Remove">${IC('trash',15)}</button>
      <div class="dl-qty" data-qty-control="${l.vid}">
        <button data-qty-dec="${l.vid}" ${l.qty<=1?'disabled':''}>${IC('minus',12)}</button>
        <output>${l.qty}</output>
        <button data-qty-inc="${l.vid}" ${l.qty>=99?'disabled':''}>${IC('plus',12)}</button>
      </div>
    </div>
  </div>`;
}
/* menu replaced by reveal panel — see openReveal() */

/* ---------------- added-to-cart modal ---------------- */
function showAddedModal(vid, qty){
  const r = varOf(vid); if (!r) return;
  const {p, v} = r; const t = cartTotals();
  closeOverlays();
  ovRoot().innerHTML = `<div class="modal-wrap" role="dialog" aria-modal="true" aria-label="Added to cart">
    <div class="m-back" data-act="close-ov"></div>
    <div class="modal" style="width:min(760px,100%)">
      <button class="icon-btn modal-x" data-act="close-ov" aria-label="Close">${IC('x',16)}</button>
      <div class="atc-grid">
        <div class="atc-left">
          <div class="atc-title"><span class="ic-box">${IC('check',15)}</span> Successfully added to your cart.</div>
          <div class="atc-prod">
            <img src="${mediaDataUrl(p.img)}" alt="">
            <div class="ap-b">
              <b>${esc(p.name)}</b>
              <div class="ap-tags">
                <span class="chip chip-meta">Region: ${esc(p.region)}</span>
                <span class="chip chip-meta">${esc(VLABEL(p, v))}</span>
              </div>
              <div class="ap-price">${(function(){ const sp = saleFor(p, v); const unit = sp != null ? sp : v.p; return `<b>${amt(unit)}</b>${sp != null ? ` <s class="was">${amt(v.p)}</s>` : ''} <span class="chip chip-meta">QTY: ${qty}</span>`; })()}</div>
            </div>
          </div>
          <div class="atc-warn"><b>Scam Prevention Notice:</b> sharing your code may result in unauthorized use or fraud. Never share codes publicly, and never share them with anyone claiming to be support.</div>
        </div>
        <div class="atc-right">
          <a class="btn btn-block" href="#/checkout" data-act="close-ov">Checkout ${IC('arrowUpRight',17)}</a>
          <div class="muted" style="font-size:14px;margin-top:6px">Order subtotal</div>
          <div class="sub-big">${amt(t.sub)}</div>
          <div class="sub-items">Your cart contains ${t.n} item${t.n===1?'':'s'}</div>
          <button class="btn btn-ghost btn-block" data-act="close-ov">Continue shopping</button>
          <a class="btn btn-ghost btn-block" href="#/cart" data-act="close-ov">View cart</a>
        </div>
      </div>
    </div>
  </div>`;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => ovRoot().querySelector('.modal-wrap')?.classList.add('show')));
}

/* ---------------- CART PAGE ---------------- */
function viewCart(){
  const lines = cartLines(); const t = cartTotals(); const ci = couponInfo();
  const main = `
  <div class="wrap">
    <div class="page-head">
      <div><h1 class="h-sec"><span class="accent">Shopping</span> cart</h1></div>
      <a class="btn btn-ghost btn-sm" href="#/">${IC('arrowL',15)} Continue shopping</a>
    </div>
    ${lines.length ? `
    <div class="cart-layout">
      <div>
        ${lines.map(l => `<div class="cart-item" data-cart-item="${l.vid}" style="margin-bottom:12px">
          <a class="ci-img" href="${productHref(l.p)}"><img src="${mediaDataUrl(l.p.img)}" alt=""></a>
          <div class="ci-body">
            <b><a href="${productHref(l.p)}">${esc(l.p.name)}</a></b>
            <div class="ci-tags"><span class="chip chip-meta">${esc(l.p.region)}</span><span class="chip chip-meta">${esc(VLABEL(l.p, l.v))}</span></div>
          </div>
          ${qtyControl(l.vid, l.qty, 'data-cart-qty')}
          <div class="ci-price">${amt(l.line)}</div>
          <button class="ci-remove" data-act="rm-line" data-vid="${l.vid}">${IC('trash',15)} Remove</button>
        </div>`).join('')}

        <div class="info-strip">
          <div class="info-cell"><span class="ic-box">${IC('headset',20)}</span><div><b>Have questions?</b><span>Our experts are here to help — WhatsApp ${SITE.phone}.</span></div></div>
          <div class="info-cell"><span class="ic-box">${IC('lock',20)}</span><div><b>Secure shopping</b><span>All transactions are protected with 256-bit SSL encryption.</span></div></div>
          <div class="info-cell"><span class="ic-box">${IC('shieldCheck',20)}</span><div><b>Privacy protection</b><span>Your privacy is always our top priority.</span></div></div>
        </div>
        <div class="card card-pad" style="margin-top:14px">
          <div style="font-family:var(--ff-heading);font-weight:700;font-size:17.5px;letter-spacing:-.01em">We accept safe payments</div>
          <div style="margin-top:10px">${payLogos('')}</div>
        </div>
      </div>

      <aside class="totals-card">
        <h3>Cart totals</h3>
        <div class="cart-totals-rows" style="margin-top:10px">
          <div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>
          ${ci ? `<div class="t-row"><span class="discount">Coupon <b>${ci.code}</b> (${ci.label})</span><b class="discount">− ${amt(ci.off)}</b></div>` : ''}
          <div class="t-row"><span>Delivery</span><b style="color:var(--ok)">Instant · Free</b></div>
          <div class="t-row total"><span>Total</span><b>${amt(t.total)}</b></div>
        </div>
        ${couponBoxHTML()}
        <a class="btn btn-block btn-lg" href="#/checkout">Proceed to checkout ${IC('arrowR',18)}</a>
        <p class="fine">Prices are checked again when you place your order. Codes are delivered digitally to your account.</p>
      </aside>
    </div>` : `
    <div class="empty-wrap">
      <span class="ic-box">${IC('cart',30)}</span>
      <b>Your cart is empty</b>
      <p>Looks like you haven't added any codes yet. Explore the catalogue — instant delivery on every order.</p>
      <a class="btn" href="#/">Start shopping ${IC('arrowR',16)}</a>
    </div>`}

    ${recentStrip()}
  </div>`;
  return {name:'cart', title:'Shopping cart', main, noindex:true};
}
function couponBoxHTML(){
  const ci = couponInfo();
  if (ci) return `<div class="coupon-applied">${IC('checkCircle',17)}<span>Coupon <b>${ci.code}</b> applied — you saved ${amt(ci.off)}</span><button data-act="coupon-rm">Remove</button></div>`;
  return `<div class="coupon-row" style="margin-bottom:4px">
    <input class="field" id="coupon-inp" placeholder="Coupon code (try DUKAAN10)" aria-label="Coupon code" style="height:44px;font-size:14.5px">
    <button class="btn btn-ghost btn-sm" data-act="coupon-apply" style="height:44px">Apply</button>
  </div>`;
}
function recentStrip(){
  const prods = S.recent.map(byId).filter(Boolean).slice(0, 4);
  if (!prods.length) return '';
  return `<section class="content-sec" style="margin-top:40px">
    <div class="sec-head"><h2 class="h-sec" style="font-size:28px">Recently <span class="accent">viewed</span></h2></div>
    <div class="pgrid" style="margin-top:14px">${prods.map(pcard).join('')}</div>
  </section>`;
}

/* ---------------- CHECKOUT ---------------- */
const PAYMENT_METHODS = [
  {id:'jazzcash', name:'JazzCash', sub:'Mobile wallet', badge:'JC', cls:'jc'},
  {id:'easypaisa', name:'EasyPaisa', sub:'Mobile wallet', badge:'EP', cls:'ep'},
  {id:'nayapay', name:'NayaPay', sub:'Merchant app', badge:'NP', cls:'np'},
  {id:'bank', name:'Bank Transfer', sub:'UBL / Raast', badge:'BT', cls:'bank'},
  {id:'card', name:'Card', sub:'Visa / Mastercard', badge:'VISA', cls:'visa'},
  {id:'raast', name:'Raast QR', sub:'Instant bank pay', badge:'RQ', cls:'raast'},
];
let CO = {pay: null};

function viewCheckout(){
  if (!S.cart.length) { location.hash = '#/cart'; return viewCart(); }
  CO = {pay: null};
  const lines = cartLines(); const t = cartTotals(); const ci = couponInfo();
  const needsUid = lines.some(l => l.p.needs_uid);
  const needsAcct = lines.some(l => l.p.needs_acct);

  const main = `
  <div class="wrap">
    <div class="page-head">
      <div><h1 class="h-sec">Secure <span class="accent">checkout</span></h1></div>
      <a class="btn btn-outline btn-sm" href="#/cart">${IC('arrowL',15)} Back to cart</a>
    </div>

    <div class="co-layout">
      <div>
        <div class="co-card">
          <h3>${IC('package',20)} Order details</h3>
          <div style="overflow-x:auto">
          <table class="order-table">
            <thead><tr><th>Product list</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Total amount</th><th></th></tr></thead>
            <tbody>
              ${lines.map(l => `<tr data-checkout-row="${l.vid}">
                <td><div class="ot-prod">
                  <img src="${mediaDataUrl(l.p.img)}" alt="">
                  <div><b>${esc(l.p.name)}</b>
                    <div class="ot-tags"><span class="chip chip-meta">Region: ${esc(l.p.region)}</span><span class="chip chip-meta">${esc(VLABEL(l.p, l.v))}</span></div>
                  </div>
                </div></td>
                <td class="r"><span class="mini-qty" data-qty-control="${l.vid}">
                  <button data-qty-dec="${l.vid}" ${l.qty<=1?'disabled':''}>${IC('minus',12)}</button>
                  <output>${l.qty}</output>
                  <button data-qty-inc="${l.vid}" ${l.qty>=99?'disabled':''}>${IC('plus',12)}</button>
                </span></td>
                <td class="r" style="white-space:nowrap">${amt(l.unit)}${l.origUnit != null && l.origUnit !== l.unit ? ` <s class="was" style="font-size:13px">${amt(l.origUnit)}</s>` : ''}</td>
                <td class="r ot-total" style="white-space:nowrap">${amt(l.line)}</td>
                <td class="r"><button class="ci-remove" data-act="rm-line" data-vid="${l.vid}" aria-label="Remove" style="padding:4px">${IC('trash',15)}</button></td>
              </tr>`).join('')}
            </tbody>
          </table>
          </div>
          <div class="subrow"><span>Sub-Total:</span> <b id="co-subtotal">${amt(t.sub)}</b></div>
        </div>

        <div class="co-card">
          <h3><span class="n">1</span> Contact details</h3>
          <div class="signin-note">
            <span class="sn-l">${IC('user',19)} ${S.user ? `Signed in as <b style="color:#fff;margin-left:4px">${esc(S.user.email)}</b>` : 'Sign in for faster checkout &amp; code history — or continue as guest.'}</span>
            ${S.user ? `<button class="btn btn-ghost btn-sm" data-act="logout">Sign out</button>` : `<button class="btn btn-outline btn-sm" data-act="open-account" data-then="checkout">Sign in / Register</button>`}
          </div>
          <div class="form-grid">
            <div><label class="field-label" for="co-name">Full name *</label><input class="field" id="co-name" placeholder="e.g. Jon Zaidi" value="${esc(S.user?.name || '')}"></div>
            <div><label class="field-label" for="co-email">Email *</label><input class="field" id="co-email" type="email" placeholder="you@example.com" value="${esc(S.user?.email || '')}"></div>
            <div><label class="field-label" for="co-phone">WhatsApp number *</label><input class="field" id="co-phone" placeholder="03xx xxxxxxx" value="${esc(S.user?.phone || '')}"></div>
            <div><label class="field-label" for="co-city">City</label><input class="field" id="co-city" placeholder="Karachi" value="Karachi"></div>
            ${needsUid ? `<div class="fg-full"><label class="field-label" for="co-uid">PUBG Character ID (UID) *</label><input class="field" id="co-uid" placeholder="e.g. 5123456789"><div class="muted" style="font-size:13px;margin-top:4px">Find it in PUBG Mobile → Profile → under your name. UC is credited directly to this UID.</div></div>` : ''}
            ${needsAcct ? `<div class="fg-full"><label class="field-label" for="co-acct">Game account (login) details *</label><input class="field" id="co-acct" placeholder="Email/phone used on the game account"><div class="muted" style="font-size:13px;margin-top:4px">For other-region account top-ups our team logs in briefly with your details — change your password after delivery.</div></div>` : ''}
            <div class="fg-full"><label class="field-label" for="co-note">Order notes (optional)</label><textarea class="field" id="co-note" placeholder="Anything we should know about your order?"></textarea></div>
          </div>
          <div id="co-contact-err" class="err-msg" style="display:none"></div>
        </div>

        <div class="co-card">
          <h3><span class="n">2</span> Payment</h3>
          <p class="muted" style="font-size:14.5px;margin-top:6px">Choose a payment method to continue. You'll get the payment details on the next step — codes are released as soon as payment is confirmed.</p>
          <div class="pay-grid" id="pay-grid">
            ${(typeof payMethods === 'function' ? payMethods() : PAYMENT_METHODS).map(m => `<button type="button" class="pay-opt" data-pay="${m.id}">
              <span class="p-ico ${m.cls}">${m.badge}</span>
              <span><b>${m.name}</b><span>${m.sub}</span></span>
              <span class="p-radio"></span>
            </button>`).join('')}
          </div>
          <div id="pay-panel"></div>
          <div id="co-pay-err" class="err-msg" style="display:none"></div>

          <div class="terms-row">
            <input type="checkbox" class="checkbox" id="co-terms">
            <label for="co-terms">I agree to the <a href="#/page/terms" style="color:var(--brand);font-weight:600">Terms &amp; Conditions</a> and confirm my product region and denomination are correct. I understand digital codes are non-refundable once revealed.</label>
          </div>
          <div id="co-terms-err" class="err-msg" style="display:none"></div>
        </div>
      </div>

      <aside class="co-summary">
        <h3>Order summary</h3>
        ${couponBoxHTML()}
        <div class="co-totals-rows" style="margin-top:10px">
          <div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>
          ${ci ? `<div class="t-row"><span class="discount">Coupon ${ci.code}</span><b class="discount">− ${amt(ci.off)}</b></div>` : ''}
          <div class="t-row"><span>Handling fee</span><b style="color:var(--ok)">Free</b></div>
          <div class="t-row total"><span>Payable</span><b>${amt(t.total)}</b></div>
        </div>
        <button class="btn btn-block btn-lg" data-act="place-order">Place order ${IC('shieldCheck',17)}</button>
        <div class="ssl-line">${IC('lock',14)} Your payment is protected with 256-bit SSL encryption.</div>
      </aside>
    </div>
  </div>`;

  return {name:'checkout', title:'Checkout', main, noindex:true, after(){
    LAST_CHECKOUT_NEEDS = (lines.some(l => l.p.needs_uid) ? 'uid' : '') + (lines.some(l => l.p.needs_acct) ? 'acct' : '');
    document.getElementById('pay-grid')?.addEventListener('click', e => {
      const b = e.target.closest('.pay-opt'); if (!b) return;
      CO.pay = b.dataset.pay;
      document.querySelectorAll('.pay-opt').forEach(x => x.classList.toggle('sel', x === b));
      document.getElementById('pay-panel').innerHTML = payPanelHTML(CO.pay);
      document.getElementById('co-pay-err').style.display = 'none';
    });
  }};
}
function payPanelHTML(id){
  const t = cartTotals();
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
  // validate contact
  const name = document.getElementById('co-name').value.trim();
  const email = document.getElementById('co-email').value.trim();
  const phone = document.getElementById('co-phone').value.trim();
  const uid = document.getElementById('co-uid')?.value.trim() || '';
  const acct = document.getElementById('co-acct')?.value.trim() || '';
  const note = document.getElementById('co-note').value.trim();
  const errEl = document.getElementById('co-contact-err');
  errEl.style.display = 'none';
  const lines = cartLines();
  const needsUid = lines.some(l => l.p.needs_uid);
  const needsAcct = lines.some(l => l.p.needs_acct);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const phoneOk = phone.replace(/[^\d+]/g, '').length >= 10;
  if (!name || !emailOk || !phoneOk || (needsUid && !uid) || (needsAcct && !acct)) {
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
  if (!terms.checked){ termsErr.style.display = 'block'; termsErr.textContent = 'Please accept the Terms & Conditions to place your order.'; terms.scrollIntoView({behavior:'smooth', block:'center'}); return; }
  termsErr.style.display = 'none';

  const t = cartTotals();
  const order = {
    id: makeOrderCode(), at: Date.now(), status: 'Awaiting payment confirmation',
    customer: {name, email, phone, uid, acct, note},
    payment: CO.pay, paymentName: PAYMENT_METHODS.find(x => x.id === CO.pay).name,
    coupon: S.coupon, totals: t,
    items: lines.map(l => ({
      pid: l.p.id, vid: l.vid, name: l.p.name, region: l.p.region, label: VLABEL(l.p, l.v),
      qty: l.qty, unit: l.unit, line: l.line, img: l.p.img,
      code: voucherCodeLetters(),
    })),
  };
  S.orders.unshift(order);
  if (S.user) S.user = {...S.user, name, email, phone};
  S.cart = []; S.coupon = null;
  saveState();
  closeOverlays();
  go('/order/' + order.id);
}

/* ---------------- ORDER SUCCESS ---------------- */
function viewOrderSuccess(m){
  const order = S.orders.find(o => o.id === m[1]);
  if (!order) return view404();
  const t = order.totals;
  const main = `
  <div class="wrap">
    <div class="os-hero">
      <span class="os-check">${IC('check',34)}</span>
      <h1>Order <span class="accent">received!</span></h1>
      <p>Thanks ${esc(order.customer.name.split(' ')[0])} — we're verifying your ${esc(order.paymentName)} payment. Codes are released to this page and <b style="color:#ddd">My Account → My Codes</b> as soon as payment is confirmed (usually within 5–15 minutes).</p>
      <div class="os-meta">
        <span class="chip">${IC('package',14)} Order <b style="margin-left:4px">${order.id}</b></span>
        <span class="chip">${IC('clock',14)} ${new Date(order.at).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
        <span class="chip chip-warn">${IC('info',14)} ${esc(order.status)}</span>
      </div>
    </div>

    <div class="co-layout" style="margin-top:26px">
      <div>
        <div class="co-card">
          <h3>${IC('ticket',20)} Your codes</h3>
          <p class="muted" style="font-size:14.5px;margin-top:6px">In this demo codes are shown instantly. Live orders release after payment confirmation. Keep your codes private.</p>
          <div style="display:flex;flex-direction:column;gap:12px;margin-top:14px">
            ${order.items.map((it, idx) => voucherHTML(order, it, idx)).join('')}
          </div>
          <div class="scam-note">${IC('alert',18)}<div><b>Scam Prevention Notice:</b> sharing your code may result in unauthorized use or fraud. CodesDukaan staff will never ask you to share a code — only your order number.</div></div>
        </div>

        <div class="co-card">
          <h3>${IC('wallet',20)} How to pay ${esc(order.paymentName)}</h3>
          ${orderPayInstructions(order)}
          <p class="muted" style="font-size:13.5px;margin-top:12px">After paying, send your receipt on WhatsApp <b style="color:#ddd">${SITE.phone}</b> with order <b style="color:#ddd">${order.id}</b>. We'll confirm and release your codes.</p>
          <a class="btn" style="margin-top:12px" href="${SITE.waLink}?text=${encodeURIComponent('Hi CodesDukaan! Payment sent for order ' + order.id)}" target="_blank" rel="noopener">${IC('whatsapp',17)} Send payment proof on WhatsApp</a>
        </div>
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
        <div class="t-row total"><span>Total paid</span><b>${amt(t.total)}</b></div>
        <a class="btn btn-ghost btn-block" href="#/" style="margin-top:12px">Continue shopping</a>
        <a class="btn btn-outline btn-block" href="#/account?tab=orders" style="margin-top:9px">View my orders</a>
      </aside>
    </div>
  </div>`;
  return {name:'order', title:'Order ' + order.id, main, noindex:true, after(){ bindVouchers(); }};
}
function voucherHTML(order, it, idx){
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
function bindVouchers(){ /* handled by delegated actions */ }
function orderPayInstructions(order){
  const t = order.totals;
  switch(order.payment){
    case 'jazzcash': return `<div class="pay-panel" style="margin-top:12px"><div class="pp-title">${IC('phone',15)} JazzCash</div>Send <b>${amt(t.total)}</b> to the JazzCash merchant shown below, then share the transaction ID.<dl><dt>Merchant</dt><dd>CodesDukaan</dd><dt>Account</dt><dd>03${SITE.phoneRaw.slice(3)}</dd><dt>Amount</dt><dd>${amt(t.total)}</dd></dl></div>`;
    case 'easypaisa': return `<div class="pay-panel" style="margin-top:12px"><div class="pp-title">${IC('phone',15)} EasyPaisa</div>Send <b>${amt(t.total)}</b> and share the transaction ID.<dl><dt>Account title</dt><dd>DICE GAMES</dd><dt>Number</dt><dd>03${SITE.phoneRaw.slice(3)}</dd><dt>Amount</dt><dd>${amt(t.total)}</dd></dl></div>`;
    case 'nayapay': return `<div class="pay-panel" style="margin-top:12px"><div class="pp-title">${IC('wallet',15)} NayaPay</div>Open NayaPay → Merchants → search <b>CodesDukaan</b> → pay <b>${amt(t.total)}</b> and add order <b>${order.id}</b> in the note.</div>`;
    case 'bank': return `<div class="pay-panel" style="margin-top:12px"><div class="pp-title">${IC('wallet',15)} Bank transfer / Raast</div>Transfer <b>${amt(t.total)}</b> to:<dl><dt>Title</dt><dd>DICE GAMES</dd><dt>UBL</dt><dd>PK77UNIL0109000324303092</dd><dt>Raast</dt><dd>03247666222</dd><dt>IBAN (Raast)</dt><dd>PK03ALFH0303001007274922</dd></dl></div>`;
    case 'raast': return `<div class="pay-panel" style="margin-top:12px"><div class="pp-title">${IC('wallet',15)} Raast QR</div>Scan the Raast QR in your banking app and send <b>${amt(t.total)}</b> to Raast ID <b>03247666222</b> (DICE GAMES).</div>`;
    case 'card': return `<div class="pay-panel" style="margin-top:12px"><div class="pp-title">${IC('lock',15)} Card payment</div>In the live store you'd be redirected to the secure card page now for <b>${amt(t.total)}</b>. This demo ends the flow here.</div>`;
  }
  return '';
}

/* ---------------- ACCOUNT ---------------- */
let ACC_TAB = 'profile';
function viewAccount(m, q){
  const tab = q.get('tab') || 'profile';
  if (!S.user) return viewAuth(tab);
  ACC_TAB = tab;
  const codes = S.orders.flatMap(o => o.items.map((it, i) => ({order:o, it, i})));
  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:'My account'}])}
    <div class="page-head" style="padding-top:14px">
      <div><h1 class="h-sec">My <span class="accent">account</span></h1>
      <p class="sec-lede"><b style="color:#ddd">${esc(S.user.name)}</b> · ${esc(S.user.email)}</p></div>
      <button class="btn btn-ghost btn-sm" data-act="logout">${IC('logout',15)} Sign out</button>
    </div>
    <div class="acc-layout">
      <nav class="acc-nav" aria-label="Account tabs">
        <button class="${tab==='profile'?'on':''}" data-act="acc-tab" data-tab="profile">${IC('user',18)} Profile</button>
        <button class="${tab==='orders'?'on':''}" data-act="acc-tab" data-tab="orders">${IC('package',18)} Orders ${S.orders.length?`(${S.orders.length})`:''}</button>
        <button class="${tab==='codes'?'on':''}" data-act="acc-tab" data-tab="codes">${IC('ticket',18)} My codes ${codes.length?`(${codes.length})`:''}</button>
        <button class="${tab==='wishlist'?'on':''}" data-act="acc-tab" data-tab="wishlist">${IC('heart',18)} Wishlist ${S.wishlist.length?`(${S.wishlist.length})`:''}</button>
      </nav>
      <div class="acc-panel">
        ${tab === 'profile' ? accProfile() : tab === 'orders' ? accOrders() : tab === 'codes' ? accCodes(codes) : accWish()}
      </div>
    </div>
  </div>`;
  return {name:'account', title:'My account', main, noindex:true};
}
function accProfile(){
  return `<h3>Profile</h3>
  <div class="form-grid">
    <div><label class="field-label">Full name</label><input class="field" id="pf-name" value="${esc(S.user.name)}"></div>
    <div><label class="field-label">Email</label><input class="field" id="pf-email" value="${esc(S.user.email)}"></div>
    <div><label class="field-label">WhatsApp number</label><input class="field" id="pf-phone" value="${esc(S.user.phone || '')}"></div>
    <div><label class="field-label">City</label><input class="field" id="pf-city" value="${esc(S.user.city || 'Karachi')}"></div>
  </div>
  <button class="btn" style="margin-top:16px" data-act="save-profile">${IC('check',16)} Save changes</button>
  <p class="muted" style="font-size:13.5px;margin-top:12px">This is demo data stored only in your browser. In the live store this section manages your CodesDukaan account.</p>`;
}
function accOrders(){
  if (!S.orders.length) return `<h3>Orders</h3><div class="acc-empty"><span class="ic-box">${IC('package',24)}</span><b>No orders yet</b><p>When you place an order it will appear here with its codes.</p><a class="btn btn-sm" href="#/">Start shopping</a></div>`;
  return `<h3>Orders</h3>${S.orders.map(o => `<div class="order-row">
    <div><div class="or-id">${o.id}</div><div class="or-info">${new Date(o.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} · ${o.items.length} item${o.items.length===1?'':'s'} · ${esc(o.paymentName)}</div></div>
    <span class="chip chip-warn">${esc(o.status)}</span>
    <div class="or-total">${amt(o.totals.total)}</div>
    <a href="#/order/${o.id}">View order →</a>
  </div>`).join('')}`;
}
function accCodes(codes){
  if (!codes.length) return `<h3>My codes</h3><div class="acc-empty"><span class="ic-box">${IC('ticket',24)}</span><b>No codes yet</b><p>Codes from your orders are stored here — masked until you press reveal.</p><a class="btn btn-sm" href="#/">Browse codes</a></div>`;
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
function accWish(){
  if (!S.wishlist.length) return `<h3>Wishlist</h3><div class="acc-empty"><span class="ic-box">${IC('heart',24)}</span><b>Nothing saved</b><p>Tap the heart on any product to save it for later.</p><a class="btn btn-sm" href="#/">Browse products</a></div>`;
  return `<h3>Wishlist</h3><div class="pgrid" style="margin-top:6px">${S.wishlist.map(byId).filter(Boolean).map(pcard).join('')}</div>`;
}

/* ---------------- AUTH ---------------- */
let AUTH_MODE = 'login';
function viewAuth(tab){
  const main = `
  <div class="wrap">
    <div class="auth-wrap">
      <div class="auth-card">
        <h1>Sign in or create an account</h1>
        <p class="sub">Login to your account or create a new one to continue</p>
        <div class="auth-tabs">
          <button class="${AUTH_MODE==='login'?'on':''}" data-act="auth-mode" data-mode="login">Login</button>
          <button class="${AUTH_MODE==='register'?'on':''}" data-act="auth-mode" data-mode="register">Register</button>
        </div>
        <form class="auth-form" id="auth-form" autocomplete="off">
          ${AUTH_MODE === 'register' ? `<div><label class="field-label" for="au-name">Full name *</label><input class="field" id="au-name" placeholder="Jon Zaidi"></div>` : ''}
          <div><label class="field-label" for="au-email">${AUTH_MODE==='login' ? 'Username or email' : 'Email address'} *</label><input class="field" id="au-email" placeholder="you@example.com"></div>
          <div><label class="field-label" for="au-pass">Password *</label><input class="field" id="au-pass" type="password" placeholder="••••••••"></div>
          ${AUTH_MODE === 'login' ? `<label style="display:flex;gap:8px;align-items:center;font-size:14.5px;color:#cfcfcf"><input type="checkbox" class="checkbox" checked style="margin-top:0"> Remember me</label>` : ''}
          <button class="btn btn-block" type="submit">${AUTH_MODE==='login' ? 'Log in' : 'Create account'} ${IC('arrowR',16)}</button>
        </form>
        ${AUTH_MODE === 'login' ? `<p class="center mt-8"><button type="button" data-act="forgot" style="color:var(--muted);font-size:14px;background:none;border:0;cursor:pointer">Lost your password?</button></p>` : `
        <p class="muted center" style="font-size:13px;margin-top:10px">Your personal data will be used to support your experience on this website and manage access to your account.</p>`}
        <div class="auth-or">or continue with</div>
        <button class="google-btn" data-act="google-login"><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg> Continue with Google</button>
        <p class="auth-foot">This is a demo — any email and password will work. ${S.user ? '' : `<button type="button" data-act="demo-login" style="color:var(--brand);font-weight:600">Use demo account</button>`}</p>
      </div>
    </div>
  </div>`;
  return {name:'auth', title:'Login', main, noindex:true, after(){
    document.getElementById('auth-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('au-email').value.trim();
      const name = document.getElementById('au-name')?.value.trim() || (email.split('@')[0] || 'Player').replace(/[._-]/g,' ').replace(/\b\w/g, c => c.toUpperCase());
      if (!email){ toast('Enter your email to continue', 'err'); return; }
      S.user = {name, email, phone: S.user?.phone || '', city: 'Karachi', demo: true};
      saveState();
      toast(`Welcome, ${name.split(' ')[0]}!`, 'ok');
      closeOverlays(); render();
    });
  }};
}

/* ---------------- STATIC PAGES ---------------- */
function viewPage(m){
  const slug = m[1];
  const pages = {
    about: {title:'About us', lede:'Pakistan\u2019s hub for gift cards since 2018.', body: `
      <div class="page-card">
        <h2>Our story</h2>
        <p>At CodesDukaan PK, we are your one-stop destination for all your digital product needs. Since our inception in 2018 on Facebook, we've been dedicated to providing top-notch service and a wide range of gift cards/codes and account top-ups for popular video game platforms — including PlayStation, Xbox, Nintendo, Apple iTunes, Google Play, Steam, PUBG, Valorant and Softwares.</p>
        <p>Our journey began with a passion for gaming and a vision to offer a seamless online experience for gamers in Pakistan. The overwhelming response from the community led us to take the leap into the e-commerce world, and in 2019 we proudly launched our dedicated website, CodesDukaan PK.</p>
        <p>As a subsidiary of <strong>DICE GAMES</strong>, CodesDukaan PK reflects our commitment to innovation, customer satisfaction and reliability. Located in Karachi, we serve the gaming community locally and globally — with a team that works tirelessly to curate products for every kind of gamer.</p>
      </div>
      <div class="page-card">
        <h2>Why buy from us?</h2>
        <ul>
          <li><strong>Instant delivery</strong> — most orders within 5–15 minutes.</li>
          <li><strong>Best rates</strong> — verified by 1,064+ Google reviews (4.9★).</li>
          <li><strong>Local payments</strong> — JazzCash, EasyPaisa, NayaPay, Raast, bank transfer and cards.</li>
          <li><strong>Real support</strong> — WhatsApp +92 324 7666222, Mon–Sat 12 PM – 9 PM.</li>
        </ul>
      </div>`},
    faq: {title:'FAQs', lede:'Quick answers about buying digital codes on CodesDukaan.pk.', body: `
      <div class="page-card">
        <div class="faq-list">
          ${DATA.FAQS.map((f,i) => `<div class="faq-item ${i===0?'open':''}">
            <button class="faq-q" data-act="faq">${esc(f.q)} ${IC('chevD',18)}</button>
            <div class="faq-a"><div class="faq-a-in"><p>${esc(f.a)}</p></div></div>
          </div>`).join('')}
        </div>
      </div>`},
    contact: {title:'Contact us', lede:'Use the details below or send us a message — we respond as fast as possible.', body: `
      <div class="page-cols">
        <div class="page-card">
          <h2>Send a message</h2>
          <form id="contact-form" class="form-grid" style="margin-top:12px">
            <div><label class="field-label" for="cf-name">Name *</label><input class="field" id="cf-name" placeholder="Your name"></div>
            <div><label class="field-label" for="cf-email">Email *</label><input class="field" id="cf-email" type="email" placeholder="you@example.com"></div>
            <div><label class="field-label" for="cf-cat">Category</label><select class="field" id="cf-cat"><option>Products</option><option>Services</option><option>Order</option><option>Others</option></select></div>
            <div><label class="field-label" for="cf-subj">Subject</label><input class="field" id="cf-subj" placeholder="How can we help?"></div>
            <div class="fg-full"><label class="field-label" for="cf-msg">Message *</label><textarea class="field" id="cf-msg" placeholder="Tell us what you need..."></textarea></div>
          </form>
          <button class="btn" style="margin-top:14px" data-act="contact-send">${IC('mail',16)} Send message</button>
        </div>
        <div class="page-card">
          <h2>Contact details</h2>
          <div class="contact-line">${IC('pin',19)}<div><b>Store</b><span>${esc(SITE.address)}</span></div></div>
          <div class="contact-line">${IC('phone',19)}<div><b>Phone</b><a href="tel:+${SITE.phoneRaw}">${SITE.phone}</a><br><span class="muted" style="font-size:13px">${SITE.hours}</span></div></div>
          <div class="contact-line">${IC('mail',19)}<div><b>Email</b><a href="mailto:${SITE.email}">${SITE.email}</a></div></div>
          <div class="contact-line">${IC('globe',19)}<div><b>Website</b><span>www.codesdukaan.pk</span></div></div>
          <a class="btn btn-block" style="margin-top:14px" href="${SITE.waLink}" target="_blank" rel="noopener">${IC('whatsapp',17)} Chat on WhatsApp</a>
        </div>
      </div>`},
    payments: {title:'Payment methods', lede:'Payments can also be made instantly through Credit / Debit Cards at checkout.', body: `
      <div class="page-cols">
        <div class="page-card">
          <h2>How to pay</h2>
          <p>Place your order on CodesDukaan and choose your payment method at checkout. After you place the order you'll see the exact payment details for the amount — then send the receipt on WhatsApp for instant delivery.</p>
          <h3>NayaPay</h3>
          <p>Merchant title: <strong>CodesDukaan</strong> — simply search for CodesDukaan in the Merchants section of the NayaPay app.</p>
          <h3>Bank transfer (UBL)</h3>
          <div class="bank-box"><dl><dt>A/C Title</dt><dd>DICE GAMES</dd><dt>A/C #</dt><dd>324303092</dd><dt>IBAN</dt><dd>PK77UNIL0109000324303092</dd></dl></div>
          <h3>Raast</h3>
          <div class="bank-box"><dl><dt>A/C Title</dt><dd>DICE GAMES</dd><dt>Raast ID</dt><dd>03247666222</dd><dt>IBAN</dt><dd>PK03ALFH0303001007274922</dd></dl></div>
          <p style="margin-top:14px">Kindly inform us through Call, WhatsApp or Email after making the payment for instant digital delivery of codes or top-ups.</p>
        </div>
        <div class="page-card">
          <h2>Accepted methods</h2>
          ${payLogos('')}
          <div class="contact-line" style="margin-top:14px">${IC('whatsapp',19)}<div><b>WhatsApp</b><a href="${SITE.waLink}" target="_blank" rel="noopener">+92 324 7666222</a></div></div>
          <div class="contact-line">${IC('mail',19)}<div><b>Email</b><a href="mailto:${SITE.email}">${SITE.email}</a></div></div>
          <div class="contact-line">${IC('clock',19)}<div><b>Fulfilment hours</b><span>Mon–Sat 12:00 PM – 9:00 PM<br>Sun 3:00 PM – 9:00 PM (PKT)</span></div></div>
        </div>
      </div>`},
    terms: {title:'Terms & conditions', lede:'The rules for buying digital codes from CodesDukaan.pk.', body: `
      <div class="page-card">
        <h2>Terms &amp; conditions</h2>
        <p>By placing an order on CodesDukaan.pk you agree to these terms. All products are digital codes or top-up services supplied by DICE GAMES (Pakistan).</p>
        <h3>1. Regions &amp; compatibility</h3>
        <p>Gift cards are region-locked. You are responsible for choosing the correct region and denomination for your account. Codes bought for the wrong region cannot be refunded once revealed.</p>
        <h3>2. Delivery</h3>
        <p>Codes are delivered to your account and order page within 1 hour of payment confirmation — usually 5–15 minutes during business hours. Delays can happen with manual verification.</p>
        <h3>3. Digital goods &amp; refunds</h3>
        <p>Digital codes are non-returnable once revealed. If a code does not work, contact support with your order number and a screenshot — we replace it or refund you in full.</p>
        <h3>4. Acceptable use</h3>
        <p>Codes are for personal use. Reselling without a wholesale agreement, fraud or chargeback abuse may result in order cancellation.</p>
        <h3>5. Trademarks</h3>
        <p>All product names and logos are the property of their respective owners. CodesDukaan is an independent reseller and is not affiliated with or endorsed by them.</p>
      </div>`},
    privacy: {title:'Privacy policy', lede:'How we handle your data.', body: `
      <div class="page-card">
        <h2>Privacy policy</h2>
        <p>We collect the minimum information needed to fulfil your order: your name, email, WhatsApp number and (for top-ups) game IDs. We never sell your data.</p>
        <h3>What we store</h3>
        <ul><li>Contact details for order delivery and support.</li><li>Order history and delivered codes (encrypted at rest).</li><li>Payment references from our providers — never card numbers.</li></ul>
        <h3>This demo</h3>
        <p>This demo stores everything only in your own browser (localStorage). Nothing leaves your device. Clearing site data removes it all.</p>
      </div>`},
    refunds: {title:'Refund policy', lede:'Fair and simple.', body: `
      <div class="page-card">
        <h2>Refund policy</h2>
        <p>If your code is faulty or does not match what you ordered, we replace it or refund you in full — contact support with your order number and a screenshot of the error.</p>
        <ul>
          <li>Wrong-region purchases cannot be refunded once the code is revealed.</li>
          <li>Unfulfilled orders are refunded in full within 24 hours.</li>
          <li>Refunds go back to the original payment method.</li>
        </ul>
      </div>`},
  };
  const page = pages[slug];
  if (!page) return view404();
  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:page.title}])}
    <div class="page-hero"><h1>${esc(page.title)}</h1><p>${esc(page.lede)}</p></div>
    <div class="page-body">${page.body}</div>
  </div>`;
  return {name:'page', title:page.title, main, after(){
    document.getElementById('contact-form')?.addEventListener('submit', e => e.preventDefault());
  }};
}

/* ---------------- welcome modal (first visit) ---------------- */
function welcomeModal(){
  ovRoot().insertAdjacentHTML('beforeend', `<div class="modal-wrap show" id="welcome" style="z-index:95" role="dialog" aria-modal="true" aria-label="Demo intro">
    <div class="m-back" data-act="welcome-close"></div>
    <div class="modal" style="width:min(620px,100%)">
      <button class="icon-btn modal-x" data-act="welcome-close" aria-label="Close">${IC('x',16)}</button>
      <div style="padding:26px 26px 22px">
        <span class="eyebrow">${IC('sparkles',14)} Concept redesign · for review</span>
        <h2 class="h-sec" style="margin-top:10px;font-size:34px">CodesDukaan <span class="accent">Digital Store</span></h2>
        <p class="muted" style="margin-top:10px;font-size:15.5px;line-height:1.6">This is a working demo of how <b style="color:#ddd">codesdukaan.pk</b> could look and feel with a modern dark storefront — brand, logo and catalogue stay CodesDukaan's, with <b style="color:#ddd">live product prices</b> and all the features of the current site.</p>
        <div class="why-grid" style="margin-top:14px">
          <div class="why-card"><b>Real catalogue</b><p>Every product &amp; PKR price captured from codesdukaan.pk (Dec 2026).</p></div>
          <div class="why-card"><b>Full flow</b><p>Browse → variant pick → cart → checkout → order with codes.</p></div>
          <div class="why-card"><b>Guest checkout</b><p>Buy without an account — codes land in your inbox &amp; order page.</p></div>
          <div class="why-card"><b>Demo-only data</b><p>Everything runs in your browser; reset anytime.</p></div>
        </div>
        <div class="tag-row" style="margin-top:16px">
          <button class="btn" data-act="welcome-close">Explore the demo ${IC('arrowR',16)}</button>
          <span class="chip">${IC('info',14)} Prices move on the live site</span>
        </div>
      </div>
    </div>
  </div>`);
  document.body.style.overflow = 'hidden';
}

/* ---------------- global bindings ---------------- */
function bindGlobal(){
  const app = document.getElementById('app');
  // header search inputs (desktop header + hero + mobile drawer)
  const hq = document.getElementById('h-q');
  if (hq){
    hq.addEventListener('input', () => { HDR.q = hq.value; refreshSuggest(); });
    hq.addEventListener('keydown', e => { if (e.key === 'Escape'){ toggleSearch(false); } });
  }
  document.getElementById('h-search')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = hq.value.trim();
    if (q) go('/search?q=' + encodeURIComponent(q));
  });
  document.querySelectorAll('.cur-switch [data-cur]').forEach(btn => btn.addEventListener('click', () => setCur(btn.dataset.cur)));
}

/* ---------------- add-to-cart success feedback ---------------- */
function flashAdded(btn){
  if (!btn) return;
  clearTimeout(btn.__flashT);
  const orig = btn.innerHTML;
  btn.classList.add('is-added');
  btn.innerHTML = IC('check', 18);
  btn.__flashT = setTimeout(() => { btn.classList.remove('is-added'); btn.innerHTML = orig; }, 1500);
}

/* Success feedback first, THEN the Added-to-cart popup (so the check state is visible) */
function addWithFeedback(el, vid, qty){
  flashAdded(el);
  addToCart(vid, qty, {modal: false, noToast: true});
  setTimeout(() => showAddedModal(vid, qty), 520);
}

/* delegated click handling (overlays + app) */
document.addEventListener('click', e => {
  // closed search pill: any tap on the pill (not the icon box) opens the search
  const closedSearchForm = e.target.closest('#h-search');
  if (closedSearchForm && !e.target.closest('.cd-search-ico-box')){
    const menu = document.getElementById('cd-search');
    if (menu && !menu.classList.contains('open')){ toggleSearch(true); return; }
  }
  // qty steppers
  const dec = e.target.closest('[data-qty-dec]');
  if (dec){
    const vid = dec.dataset.qtyDec;
    if (vid === 'buy'){ PSEL.qty = Math.max(1, PSEL.qty - 1); updateBuyQtyUI(); }
    else { const it = S.cart.find(c => c.vid === vid); if (it){ setQty(vid, it.qty - 1); syncCartUI(); } }
    return;
  }
  const inc = e.target.closest('[data-qty-inc]');
  if (inc){
    const vid = inc.dataset.qtyInc;
    if (vid === 'buy'){ PSEL.qty = Math.min(99, PSEL.qty + 1); updateBuyQtyUI(); }
    else { const it = S.cart.find(c => c.vid === vid); if (it){ setQty(vid, it.qty + 1); syncCartUI(); } }
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  switch(act){
    case 'open-cart': openCartDrawer(); break;
    case 'toggle-search': {
      const menu = document.getElementById('cd-search');
      if (!menu?.classList.contains('open')) { toggleSearch(true); break; }
      // enter icon: submit the search, or close the bar when empty
      const hqInput = document.getElementById('h-q');
      if (hqInput && hqInput.value.trim()) document.getElementById('h-search')?.requestSubmit();
      else toggleSearch(false);
      break;
    }
    case 'open-menu': if (document.querySelector('.cd-reveal.show')) closeOverlays(); else openReveal(); break;
    case 'close-ov': closeOverlays(); if (el.closest('.drawer, .modal-wrap')) { /* noop */ } break;
    case 'welcome-close': document.getElementById('welcome')?.remove(); document.body.style.overflow = ''; S.seenDemo = true; saveState(); break;
    case 'open-account': {
      const then = el.dataset.then;
      if (S.user){ if (then === 'checkout'){ closeOverlays(); render(); } else go('/account'); }
      else { closeOverlays(); AUTH_MODE = 'login'; go('/account'); }
      break;
    }
    case 'logout': S.user = null; try { AUTH_MODE = 'login'; } catch(e){} saveState(); toast('Signed out', 'ok'); go('/'); render(); break;
    case 'add': addWithFeedback(el, el.dataset.vid, 1); break;
    case 'add-sel': if (PSEL.vid) addWithFeedback(el, PSEL.vid, PSEL.qty); break;
    case 'buy-now': {
      if (!PSEL.vid) break;
      const ex = S.cart.find(c => c.vid === PSEL.vid);
      if (ex) ex.qty = PSEL.qty; else S.cart.push({vid: PSEL.vid, qty: PSEL.qty});
      saveState(); go('/checkout'); break;
    }
    case 'more-denoms': {
      PSEL.expanded = true;
      document.querySelectorAll('#denom-grid .denom').forEach(d => d.style.display = '');
      el.parentElement.remove();
      break;
    }
    case 'rm-line': removeLine(el.dataset.vid); if (!cartCount()) S.coupon = null; saveState(); syncCartUI(); break;
    case 'wish': { toggleWish(el.dataset.pid); const on = el.classList.toggle('on'); el.setAttribute('aria-pressed', String(on)); break; }
    case 'faq': { const item = el.closest('.faq-item'); item.classList.toggle('open'); el.setAttribute('aria-expanded', item.classList.contains('open')); break; }
    case 'copy-link': {
      const url = 'https://codesdukaan.pk/demo';
      navigator.clipboard?.writeText(url).then(() => toast('Link copied', 'ok')).catch(() => toast('Copied', 'ok'));
      break;
    }
    case 'coupon-apply': {
      const inp = document.getElementById('coupon-inp');
      const code = (inp?.value || '').trim().toUpperCase();
      if (!code) break;
      const cdef = (typeof couponDef === 'function' ? couponDef(code) : DATA.COUPONS[code]);
      if (!cdef){ toast('Invalid coupon code', 'err'); break; }
      if (!S.cart.length){ toast('Add items first', 'err'); break; }
      S.coupon = code; saveState();
      toast(`Coupon ${code} applied — ${cdef.label}`, 'ok');
      render();
      break;
    }
    case 'coupon-rm': S.coupon = null; saveState(); render(); break;
    case 'place-order': placeOrder(); break;
    case 'acc-tab': go('/account?tab=' + el.dataset.tab); break;
    case 'save-profile': {
      if (!S.user) break;
      S.user = {...S.user,
        name: document.getElementById('pf-name').value.trim() || S.user.name,
        email: document.getElementById('pf-email').value.trim() || S.user.email,
        phone: document.getElementById('pf-phone').value.trim(),
        city: document.getElementById('pf-city').value.trim()};
      const savedUser=(S.users||[]).find(x=>x.id===S.user.id); if(savedUser){savedUser.name=S.user.name;savedUser.email=S.user.email;savedUser.phone=S.user.phone;savedUser.city=S.user.city;savedUser.avatar=S.user.avatar||'';}
      saveState(); toast('Profile saved', 'ok'); render();
      break;
    }
    case 'auth-mode': AUTH_MODE = el.dataset.mode; render(); break;
    case 'google-login': if (typeof quickLogin === 'function'){ quickLogin('demo@codesdukaan.pk'); toast('Signed in with Google (demo account)', 'ok'); } break;
    case 'demo-login': if (typeof quickLogin === 'function'){ quickLogin('demo@codesdukaan.pk'); } break;
    case 'forgot': toast('Demo only — any password works', ''); break;
    case 'contact-send': {
      const n = document.getElementById('cf-name').value.trim(), em = document.getElementById('cf-email').value.trim(), msg = document.getElementById('cf-msg').value.trim();
      if (!n || !em || !msg){ toast('Please fill name, email and message', 'err'); break; }
      toast('Message sent — we\u2019ll reply on email/WhatsApp', 'ok');
      el.closest('.page-card').querySelector('form')?.reset();
      break;
    }
    case 'reveal-code': {
      const box = el.closest('.voucher').querySelector('.code-box');
      const codeEl = box.querySelector('code');
      let full = el.dataset.code;
      if (!full){
        // find code from the current order context
        const m = location.hash.match(/#\/order\/(.+)/);
        const order = m ? S.orders.find(o => o.id === m[1]) : null;
        if (order) full = order.items[+el.dataset.idx]?.code;
      }
      if (!full) break;
      if (box.classList.contains('masked')){
        box.classList.remove('masked'); codeEl.textContent = full;
        el.innerHTML = IC('eyeOff',15) + ' Hide';
      } else {
        box.classList.add('masked'); codeEl.textContent = maskCode(full);
        el.innerHTML = IC('eye',15) + ' Reveal';
      }
      break;
    }
    case 'copy-code': {
      let full = el.dataset.copy;
      if (!full){
        const m = location.hash.match(/#\/order\/(.+)/);
        const order = m ? S.orders.find(o => o.id === m[1]) : null;
        if (order) full = order.items[+el.dataset.idx]?.code;
      }
      if (!full) break;
      navigator.clipboard?.writeText(full).then(() => toast('Code copied to clipboard', 'ok')).catch(() => toast('Copy failed — reveal and copy manually', 'err'));
      break;
    }
    case 'write-review': toast('Reviews open after a purchase in the live store', ''); break;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });

/* checkout UID/account fields depend on cart contents — track what they were for */
let LAST_CHECKOUT_NEEDS = '';

/* re-sync dynamic UI after qty change — patch the DOM in place (no full re-render) */
function syncCartUI(){
  const {path} = parseHash();
  // cart became empty — the page structure itself changed, so re-render
  if (cartCount() === 0){
    render();
    if (document.querySelector('.drawer.show')) openCartDrawer(); // refresh the empty drawer
    return;
  }
  if (path === '/cart') syncCartPageUI();
  else if (path === '/checkout') syncCheckoutUI();
  // keep the drawer in sync too (it can be open on any page)
  const openDrawer = document.querySelector('.drawer.show');
  if (openDrawer) patchDrawerUI();
  // badge without re-rendering the whole header
  const n = cartCount();
  document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = n; el.setAttribute('data-n', n); });
}

function patchQtyControl(vid, qty){
  document.querySelectorAll(`[data-qty-control="${vid}"]`).forEach(ctrl => {
    const out = ctrl.querySelector('output');
    if (out) out.textContent = qty;
    const dec = ctrl.querySelector('[data-qty-dec]');
    const inc = ctrl.querySelector('[data-qty-inc]');
    if (dec) dec.disabled = qty <= 1;
    if (inc) inc.disabled = qty >= 99;
  });
}
function syncCartPageUI(){
  const lines = cartLines(); const t = cartTotals(); const ci = couponInfo();
  document.querySelectorAll('#app [data-cart-item]').forEach(el => {
    if (!lines.some(l => l.vid === el.dataset.cartItem)) el.remove();
  });
  lines.forEach(l => {
    const item = document.querySelector(`[data-cart-item="${l.vid}"]`);
    if (!item) return;
    patchQtyControl(l.vid, l.qty);
    const price = item.querySelector('.ci-price');
    if (price) price.innerHTML = amt(l.line);
  });
  // totals rows
  const rows = document.querySelector('.cart-totals-rows');
  if (rows){
    // rebuild rows in place (subtotal/coupon/delivery/total)
    const ciRow = ci ? `<div class="t-row"><span class="discount">Coupon <b>${ci.code}</b> (${ci.label})</span><b class="discount">− ${amt(ci.off)}</b></div>` : '';
    rows.innerHTML = `<div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>${ciRow}<div class="t-row"><span>Delivery</span><b style="color:var(--ok)">Instant · Free</b></div><div class="t-row total"><span>Total</span><b>${amt(t.total)}</b></div>`;
  }
}
function syncCheckoutUI(){
  const lines = cartLines(); const t = cartTotals(); const ci = couponInfo();
  const sig = (lines.some(l => l.p.needs_uid) ? 'uid' : '') + (lines.some(l => l.p.needs_acct) ? 'acct' : '');
  if (sig !== LAST_CHECKOUT_NEEDS){ LAST_CHECKOUT_NEEDS = sig; render(); return; }
  document.querySelectorAll('#app [data-checkout-row]').forEach(el => {
    if (!lines.some(l => l.vid === el.dataset.checkoutRow)) el.remove();
  });
  lines.forEach(l => {
    const row = document.querySelector(`[data-checkout-row="${l.vid}"]`);
    if (!row) return;
    patchQtyControl(l.vid, l.qty);
    const otTotal = row.querySelector('.ot-total');
    if (otTotal) otTotal.innerHTML = amt(l.line);
  });
  const sub = document.getElementById('co-subtotal');
  if (sub) sub.innerHTML = amt(t.sub);
  const rows = document.querySelector('.co-totals-rows');
  if (rows){
    const ciRow = ci ? `<div class="t-row"><span class="discount">Coupon ${ci.code}</span><b class="discount">− ${amt(ci.off)}</b></div>` : '';
    rows.innerHTML = `<div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>${ciRow}<div class="t-row"><span>Handling fee</span><b style="color:var(--ok)">Free</b></div><div class="t-row total"><span>Payable</span><b>${amt(t.total)}</b></div>`;
  }
  const items = document.querySelector('.co-items');
  if (items){
    lines.forEach(l => {
      const item = items.querySelector(`[data-co-item="${l.vid}"]`);
      if (!item) return;
      const lbl = item.querySelector('[data-co-label]');
      if (lbl) lbl.textContent = `${VLABEL(l.p, l.v)} × ${l.qty}`;
      const price = item.querySelector('[data-co-price]');
      if (price) price.innerHTML = amt(l.line);
    });
    items.querySelectorAll('[data-co-item]').forEach(el => {
      if (!lines.some(l => l.vid === el.dataset.coItem)) el.remove();
    });
  }
  // refresh payment panel amounts (they embed the payable total)
  const payPanel = document.getElementById('pay-panel');
  if (payPanel && payPanel.innerHTML.trim()) payPanel.innerHTML = payPanelHTML(CO.pay);
}
function patchDrawerUI(){
  const lines = cartLines(); const t = cartTotals();
  document.querySelectorAll('.drawer [data-drawer-item]').forEach(el => {
    if (!lines.some(l => l.vid === el.dataset.drawerItem)) el.remove();
  });
  lines.forEach(l => {
    const item = document.querySelector(`[data-drawer-item="${l.vid}"]`);
    if (!item) return;
    patchQtyControl(l.vid, l.qty);
    const priceEl = item.querySelector('.dl-p');
    if (priceEl){
      const qtyHtml = l.qty > 1 ? ` <span class="muted" style="font-size:12.5px">(${l.qty} × ${amt(l.unit)}${l.origUnit != null && l.origUnit !== l.unit ? ` <s class="was">${amt(l.origUnit)}</s>` : ''})</span>` : '';
      priceEl.innerHTML = `${amt(l.line)}${l.origUnit != null && l.origUnit !== l.unit ? ` <s class="was">${amt(l.origUnit * l.qty)}</s>` : ''}${qtyHtml}`;
    }
  });
  const count = document.getElementById('drawer-count');
  if (count) count.textContent = `(${t.n} item${t.n===1?'':'s'})`;
  const foot = document.querySelector('.drawer-totals-rows');
  if (foot){
    const ci = couponInfo();
    foot.innerHTML = `<div class="t-row"><span>Subtotal</span><b>${amt(t.sub)}</b></div>${ci ? `<div class="t-row"><span class="discount">Coupon ${ci.code}</span><b class="discount">− ${amt(ci.off)}</b></div>` : ''}<div class="t-row total"><span>Total</span><b>${amt(t.total)}</b></div>`;
  }
}
function updateBuyQtyUI(){
  const q = document.querySelector('.buy-row .qty output');
  if (q) q.textContent = PSEL.qty;
  document.querySelectorAll('[data-qty-dec="buy"]').forEach(b => b.disabled = PSEL.qty <= 1);
  document.querySelectorAll('[data-qty-inc="buy"]').forEach(b => b.disabled = PSEL.qty >= 99);
  const {path} = parseHash();
  const m = path.match(/^\/product\/(.+)$/);
  if (m){ const p = byId(m[1]); if (p) updateBuyPrice(p); }
}

/* ---------------- floating UI ---------------- */
function floatingUI(){
  overlaysEl().innerHTML = `<div id="ov-root"></div>`;
  overlaysEl().insertAdjacentHTML('beforeend', `
  <div class="fab">
    <a class="wa-fab" href="${SITE.waLink}" target="_blank" rel="noopener" aria-label="WhatsApp us">${IC('whatsapp',20)} WhatsApp us</a>
    <button class="top-btn" id="to-top" aria-label="Back to top">${IC('chevU',18)}</button>
  </div>
`);
  document.getElementById('to-top').addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
  window.addEventListener('scroll', () => {
    document.getElementById('to-top')?.classList.toggle('show', window.scrollY > 600);
  }, {passive:true});
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.dataset.act === 'reset-demo'){ resetDemo(); }
  if (el.dataset.act === 'pill-close'){ document.getElementById('demo-pill')?.remove(); }
});

/* ---------------- routes + boot ---------------- */
ROUTES.push(
  {re: /^\/$/, name:'home', fn: viewHome},
  {re: /^\/category\/([^/]+)$/, name:'category', fn: viewCategory},
  {re: /^\/product\/([^/]+)$/, name:'product', fn: viewProduct},
  {re: /^\/search$/, name:'search', fn: viewSearch},
  {re: /^\/cart$/, name:'cart', fn: viewCart},
  {re: /^\/checkout$/, name:'checkout', fn: viewCheckout},
  {re: /^\/order\/([^/]+)$/, name:'order', fn: viewOrderSuccess},
  {re: /^\/account$/, name:'account', fn: viewAccount},
  {re: /^\/wishlist$/, name:'wishlist', fn: viewWishlist},
  {re: /^\/page\/([^/]+)$/, name:'page', fn: viewPage},
);

function boot(){
  loadState();
  floatingUI();
  // header mount (stays fixed with the ribbon above #app)
  document.getElementById('app').insertAdjacentHTML('beforebegin', `<div id="hdr"></div>`);
  if (!location.hash) location.hash = '#/';
  render();
  window.addEventListener('hashchange', () => render());
  if (!S.seenDemo){ setTimeout(welcomeModal, 550); }
  cdTick();
}
/* boot() moved to end of app_v2.js so v2 seeding + overrides are registered first */

/* Open the category's second-level product pane on hover, click, and keyboard focus. */
function cdOpenCategoryPane(row){
  if(!row)return;
  row.parentElement?.querySelectorAll('.cd-cat-menu[open]').forEach(other=>{if(other!==row)other.open=false;});
  row.open=true;
}
document.addEventListener('pointerover',e=>{
  const row=e.target.closest('.cd-cat-menu'); if(row)cdOpenCategoryPane(row);
});
document.addEventListener('pointerout',e=>{
  const row=e.target.closest('.cd-cat-menu'); if(!row||row.contains(e.relatedTarget))return;
  window.setTimeout(()=>{
    if(row.matches(':hover')||row.contains(document.activeElement))return;
    const first=row.parentElement?.querySelector('.cd-cat-menu');
    if(row!==first)row.open=false;
    if(!row.parentElement?.querySelector('.cd-cat-menu[open]')&&first)first.open=true;
  },120);
});
document.addEventListener('focusin',e=>{const row=e.target.closest('.cd-cat-menu');if(row)cdOpenCategoryPane(row);});
document.addEventListener('click',e=>{
  const summary=e.target.closest('.cd-cat-menu>summary');if(!summary)return;
  e.preventDefault();cdOpenCategoryPane(summary.parentElement);
});
