/* ================= CodesDukaan demo · views ================= */

let CUR = 'PKR';
function money(n){
  if (CUR === 'USD') return '$' + (n / rateUSD()).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  return fmtPKR(n);
}
/* In-place price update: wraps a single price in <span class="amt" data-amt="n">.
   refreshPrices() re-formats every such span without a full page re-render. */
function amt(n){
  return `<span class="amt" data-amt="${n}">${money(n)}</span>`;
}
function refreshPrices(){
  const nodes = document.querySelectorAll('.amt');
  nodes.forEach(el => {
    const n = parseFloat(el.dataset.amt);
    if (!isFinite(n)) return;
    el.textContent = CUR === 'USD' ? '$' + (n / rateUSD()).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : fmtPKR(n);
  });
}
function setCur(c){
  if (c === CUR) return;
  const old = document.querySelector('.cur-switch .cur-opt[aria-pressed="true"]');
  const fromL = old ? old.offsetLeft : null;
  const fromW = old ? old.offsetWidth : null;
  CUR = c;
  // swap the active option + aria in place (no full page re-render)
  document.querySelectorAll('.cur-switch .cur-opt').forEach(b => {
    const on = b.dataset.cur === c;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  // ajax-style price swap: only the price spans reload
  refreshPrices();
  refreshSuggest();
  if (fromL !== null){
    const pill = document.querySelector('.cur-pill');
    const active = document.querySelector('.cur-opt[aria-pressed="true"]');
    if (pill && active){
      pill.style.transition = 'none';
      pill.style.left = fromL + 'px';
      pill.style.width = fromW + 'px';
      void pill.offsetWidth;
      pill.style.transition = '';
      pill.style.left = active.offsetLeft + 'px';
      pill.style.width = active.offsetWidth + 'px';
    }
  }
}

/* ---------------- HEADER ---------------- */
const HDR = { q: '', hl: -1 };

function headerHTML(){
  const {path} = parseHash();
  const activeCat = path.startsWith('/category/') ? path.split('/')[2] : '';
  const t = cartTotals();
  const infoLinks = [
    ['Contact', '#/page/contact'], ['Terms & Condition', '#/page/terms'],
    ['Policies', '#/page/privacy'], ['FAQs', '#/page/faq'], ['Payment Methods', '#/page/payments'],
  ];
  return `
  <div class="cd-site-head">
    <div class="cd-topline">
      <div class="cd-top-inner">
        <div class="cd-utility-links"><a href="#/">CodesDukaan</a>${infoLinks.map(([n,h])=>`<a href="${h}">${n}</a>`).join('')}</div>
        <div class="cur-switch" role="group" aria-label="Currency">
          <span class="cur-pill" aria-hidden="true"></span>
          <button type="button" class="cur-opt ${CUR==='PKR'?'is-active':''}" data-cur="PKR" aria-pressed="${CUR==='PKR'}">PKR</button>
          <button type="button" class="cur-opt ${CUR==='USD'?'is-active':''}" data-cur="USD" aria-pressed="${CUR==='USD'}">USD</button>
        </div>
      </div>
    </div>
    <header class="cd-navbar">
      <div class="cd-nav-inner">
        <a class="cd-brand" href="#/" aria-label="CodesDukaan home"><img src="${IMG['codesdukaan-logo']}" alt="CodesDukaan"></a>
        <nav class="cd-primary-links" aria-label="Main navigation">
          <a class="cd-nav-link ${path==='/'?'is-active':''}" href="#/">Home</a>
          <details class="cd-products-menu">
            <summary class="cd-nav-link ${activeCat?'is-active':''}">Products ${IC('chevD',14)}</summary>
            <div class="cd-product-popover">
              <div class="cd-popover-head"><b>Shop by platform</b><span>Choose a category</span></div>
              <div class="cd-products-mega">
                <div class="cd-popover-grid" role="list">${DATA.CATS.filter(c=>!c.hidden).map((c,categoryIndex)=>{
                  const products=CATALOG().filter(p=>p.cat===c.slug);
                  return `<details class="cd-cat-menu" ${categoryIndex===0?'open':''}><summary><span>${esc(c.name)}</span>${IC('chevR',14)}</summary><div class="cd-subproducts"><div class="cd-subproducts-head"><b>${esc(c.name)}</b><span>${products.length} product${products.length===1?'':'s'}</span></div>${products.length?`<div class="cd-subproduct-list">${products.map(p=>`<a class="cd-subproduct" href="${productHref(p)}"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}"><span><b>${esc(p.name)}</b><small>${listPriceText(p)}</small></span>${IC('arrowR',13)}</a>`).join('')}</div>`:`<p class="muted" style="padding:10px">No products in this category yet.</p>`}<a class="cd-view-category" href="${categoryHref(c)}">View all ${esc(c.name)} ${IC('arrowR',13)}</a></div></details>`;
                }).join('')}</div>
                <div class="cd-mega-hint">Hover over or tap a category to browse its products.</div>
              </div>
            </div>
          </details>
          <a class="cd-nav-link" href="#/page/payments">Payment Methods</a>
        </nav>
        <div class="cd-nav-actions">
          <div class="cd-search-menu" id="cd-search">
            <form class="cd-search-form" id="h-search" role="search" autocomplete="off">
              <input id="h-q" name="q" type="search" placeholder="Search gift cards, games and top-ups" value="${esc(HDR.q)}" aria-label="Search products">
              <button class="cd-search-ico-box" type="button" data-act="toggle-search" aria-expanded="false" aria-controls="h-q" aria-label="Search products" title="Search products">${IC('search',22)}</button>
            </form>
            <ul class="suggest" id="h-suggest" hidden></ul>
          </div>
          <button class="cd-login" data-act="open-account">${S.user ? esc(S.user.name.split(' ')[0]) : 'Register / Login'}</button>
          <button class="cd-bag" data-act="open-cart" aria-label="Shopping bag">${IC('cart',20)}<span class="cd-bag-count" data-n="${t.n}" data-cart-count>${t.n}</span></button>
          <button type="button" class="cd-reveal-btn" data-act="open-menu" aria-expanded="false" aria-controls="cd-reveal-panel" aria-label="Open menu"><span></span><span></span><span></span></button>
        </div>
      </div>
    </header>
  </div>`;
}
function renderHeader(){
  const el = document.getElementById('hdr');
  if (el){
    el.innerHTML = headerHTML();
    refreshSuggest();
    const pill = el.querySelector('.cur-pill');
    const active = el.querySelector('.cur-opt[aria-pressed="true"]');
    if (pill && active){
      pill.style.transition = 'none';
      pill.style.left = active.offsetLeft + 'px';
      pill.style.width = active.offsetWidth + 'px';
      void pill.offsetWidth;
      pill.style.transition = '';
    }
  }
}

function searchHay(p){
  const extra = {
    'psn-usa':'psn', 'psn-uk':'psn', 'psn-uae':'psn', 'psn-ksa':'psn', 'psn-turkey':'psn', 'psn-ca':'psn',
    'itunes-usa':'apple ios iphone', 'xbox-game-pass':'xgp', 'nintendo-eshop-usa':'eshop switch',
    'roblox-robux':'robux robux', 'pubg-uid':'uc character id', 'pubg-other':'uc',
    'nordvpn':'vpn nord', 'ms-office':'office microsoft word excel', 'windows-11':'windows microsoft',
    'epic-usa':'fortnite vbucks v-bucks', 'google-play-usa':'android', 'razer-usa':'razer gold pin',
  }[p.id] || '';
  const cat = (catOf(p.cat)?.name || '').toLowerCase();
  return [p.name, p.platform, p.region, cat, p.tag, extra].join(' ').toLowerCase();
}
function searchResults(q){
  q = q.trim().toLowerCase();
  if (!q) return {prods: [], cats: []};
  const terms = q.split(/\s+/).filter(Boolean);
  const cats = DATA.CATS.filter(c => !c.hidden && c.name.toLowerCase().includes(q)).slice(0, 2);
  const prods = CATALOG().filter(p => !p.coming && terms.every(t => searchHay(p).includes(t))).slice(0, 6);
  return {prods, cats};
}
function refreshSuggest(){
  const ul = document.getElementById('h-suggest'); if (!ul) return;
  const {prods, cats} = searchResults(HDR.q);
  if (!HDR.q.trim()){ ul.hidden = true; return; }
  ul.hidden = false;
  let html = cats.map(c => `<li><a class="s-item" data-act="go" href="${categoryHref(c)}"><span style="width:42px;height:42px;border-radius:var(--radius-sm);background:var(--raised);display:grid;place-items:center;color:var(--brand)">${IC('package',19)}</span><span><span class="t">${esc(c.name)}</span><br><span class="p">Category</span></span></a></li>`).join('');
  html += prods.map(p => `<li><a class="s-item" data-act="go" href="${productHref(p)}"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}"><span><span class="t">${esc(p.name)}</span><br><span class="p">${esc(p.platform)} · ${esc(listPriceText(p, true))}</span></span></a></li>`).join('');
  if (!html) html = `<li class="s-empty">No matches for “${esc(HDR.q)}” — try “PSN”, “Steam” or “Robux”.</li>`;
  ul.innerHTML = html;
}

/* ---------------- FOOTER ---------------- */
function footerHTML(){
  return `
  <footer class="site-footer">
    <div class="foot-strip">CodesDukaan is a national provider of digital products and services, trusted since 2018 — committed to value, reliability and complete customer satisfaction.</div>
    <div class="wrap">
      <div class="foot-grid">
        <div class="foot-brand">
          <a class="logo" href="#/">
            <img src="${IMG['codesdukaan-logo']}" alt="CodesDukaan" style="height:auto;width:205px;max-height:55px;object-fit:contain">
          </a>
          <p>Pakistan's hub for gift cards, game top-ups and software keys. Owned and operated by DICE GAMES, Karachi.</p>
          <div class="tag-row mt-14">
            <span class="chip chip-ok">${IC('shieldCheck',15)} Verified store</span>
            <span class="chip">${IC('zap',15)} Instant delivery</span>
          </div>
        </div>
        <div class="foot-col foot-contact">
          <h4>Need help?</h4>
          <div class="contact-line">${IC('phone',18)}<div><b>Call / WhatsApp</b><a href="tel:+${SITE.phoneRaw}">${SITE.phone}</a><br><span class="muted" style="font-size:13.5px">${SITE.hours}</span></div></div>
          <div class="contact-line">${IC('mail',18)}<div><b>Email</b><a href="mailto:${SITE.email}">${SITE.email}</a></div></div>
          <div class="contact-line">${IC('pin',18)}<div><b>Store</b><span style="font-size:14px;line-height:1.5">Bukhari Commercial, Lane 9, Phase 6, DHA, Karachi</span></div></div>
        </div>
        <div class="foot-col">
          <h4>Shop</h4>
          <ul>
            ${DATA.CATS.filter(c=>!c.hidden).slice(0,7).map(c => `<li><a href="${categoryHref(c)}">${esc(c.name)}</a></li>`).join('')}
            <li><a href="#/search?q=pubg">PUBG UC</a></li>
          </ul>
        </div>
        <div class="foot-col">
          <h4>Information</h4>
          <ul>
            <li><a href="#/page/about">About us</a></li>
            <li><a href="#/page/faq">FAQs</a></li>
            <li><a href="#/page/contact">Contact us</a></li>
            <li><a href="#/page/payments">How to pay</a></li>
            <li><a href="#/page/terms">Terms &amp; conditions</a></li>
            <li><a href="#/page/privacy">Privacy policy</a></li>
            <li><a href="#/page/refunds">Refund policy</a></li>
          </ul>
          <h4 style="margin-top:18px">Account</h4>
          <ul>
            <li><a href="#/account">My account</a></li>
            <li><a href="#/account?tab=orders">Order history</a></li>
            <li><a href="#/account?tab=codes">My codes</a></li>
            <li><a href="#/wishlist">Wishlist</a></li>
            <li><a href="#/account?tab=wallet">Wallet</a></li>
            <li><a href="#/admin" style="color:#8a8a8a">Admin dashboard</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">
        <div class="legal">© 2026 Codes Dukaan · Owned and operated by DICE GAMES, Pakistan. All rights reserved. All product names, logos and brands are property of their respective owners — CodesDukaan is an independent reseller and is not affiliated with or endorsed by them.</div>
        ${payLogos()}
      </div>
    </div>
  </footer>`;
}

/* ---------------- HOME ---------------- */
function dealCard(d, idx){
  const p = byId(d.pid); if (!p) return '';
  const v = p.vars[d.vi]; if (!v) return '';
  const save = v.p - d.sale;
  const end = dealEnd(idx, d.ends_h);
  return `<article class="deal-card reveal" data-end="${end}">
    <a class="d-img" href="${productHref(p)}" aria-label="${esc(p.name)}"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}" loading="lazy"></a>
    <div class="d-body">
      <div class="d-top">
        <span class="d-eyebrow">${esc(p.region)} · ${esc(p.platform)}</span>
        <span class="save">SAVE ${amt(save)}</span>
      </div>
      <h4><a href="${productHref(p)}">${esc(VLABEL(p, v))}</a></h4>
      <div class="d-sub">${esc(p.name)}</div>
      <div class="d-rate">${stars(5,12)} ${p.rc ? `<span>${p.rc} reviews</span>` : '<span>No reviews yet</span>'}</div>
      <div class="d-price"><b>${amt(d.sale)}</b> <s>${amt(v.p)}</s></div>
      <div class="d-foot">
        <div class="countdown">
          <span class="cd-lbl">${IC('clock',13)} Ends in</span>
          <div class="cd-boxes" data-cd="${end}"></div>
        </div>
        <button class="add-btn" data-act="add" data-vid="${v.id}" aria-label="Add ${esc(VLABEL(p, v))} to cart">${IC('cart',18)}</button>
      </div>
    </div>
  </article>`;
}
const DEAL_ENDS = {};
function dealEnd(idx, hours){
  if (!DEAL_ENDS[idx] || DEAL_ENDS[idx] < Date.now()) { DEAL_ENDS[idx] = Date.now() + hours * 3600 * 1000; }
  return DEAL_ENDS[idx];
}
function cdTick(){
  document.querySelectorAll('[data-cd]').forEach(el => {
    const end = +el.dataset.cd; let ms = Math.max(0, end - Date.now());
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const s = Math.floor(ms / 1e3);
    const vals = [d, h, m, s];
    const boxEls = el.querySelectorAll('.cd-box b');
    if (boxEls.length !== 4){
      // first tick (or structure changed) — build the full countdown once
      const box = (v, l) => `<span class="cd-box"><b>${String(v).padStart(2,'0')}</b><span>${l}</span></span>`;
      el.innerHTML = box(d,'D') + box(h,'H') + box(m,'M') + box(s,'S');
      return;
    }
    // only touch the boxes whose value changed (typically just seconds)
    vals.forEach((v, i) => {
      const target = String(v).padStart(2, '0');
      if (boxEls[i].textContent !== target) boxEls[i].textContent = target;
    });
  });
}
setInterval(cdTick, 1000);

function exploreCol(catSlug){
  const c = catOf(catSlug);
  const prods = CATALOG().filter(p => p.cat === catSlug && !p.coming && !p.quote_only).slice(0, 4);
  if (!prods.length) return '';
  return `<div class="explore-col reveal">
    <div class="e-head"><h4>${esc(c.name)}</h4><a href="${categoryHref(c)}">View all ${IC('arrowR',13)}</a></div>
    ${prods.map(p => `<a class="explore-row" href="${productHref(p)}">
      <span class="er-img"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}" loading="lazy"></span>
      <span><b>${esc(p.name)}</b><span>${esc(c.name)}${p.rc ? ' · ' + p.rc + ' reviews' : ''}</span></span>
    </a>`).join('')}
  </div>`;
}

function cdPlatformMark(slug){
  const marks={
    playstation:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M27 9v34l10 3V19c0-4 2-6 5-5 3 1 3 3 3 5v7l9-3v-7c0-7-5-12-14-14C34 0 30 3 27 9Zm-9 30-10 4c-7 3-6 7 1 9 8 2 17 0 23-3l-8-3c-4 2-8 2-11 1l12-5-7-3Zm24 7 8 3 8-3c5-2 5-4 0-6l-8-3-9 3 9 3-8 3Z"/></svg>`,
    xbox:`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="5"/><path d="M17 18c6 0 11 5 15 9 5-5 10-9 15-9-2 5-7 11-11 15 5 6 9 12 10 17-6-2-11-8-14-12-4 5-9 10-15 12 1-6 5-12 10-17-4-4-8-10-10-15Z"/></svg>`,
    apple:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M44 34c0-8 6-12 7-13-4-6-11-7-13-7-5 0-9 3-12 3s-7-3-11-3C8 14 2 20 1 28c-2 12 7 29 14 29 4 0 6-3 11-3s7 3 11 3c5 0 10-7 13-15-4-2-6-5-6-8ZM39 9c3-4 4-7 3-9-4 0-8 3-10 6-2 3-3 6-2 8 3 0 7-2 9-5Z" transform="translate(8 4) scale(.8)"/></svg>`,
    nintendo:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="7" width="20" height="50" rx="9" fill="none" stroke="currentColor" stroke-width="5"/><rect x="36" y="7" width="20" height="50" rx="9" fill="currentColor"/><circle cx="19" cy="20" r="2.5" fill="currentColor"/><circle cx="46" cy="42" r="3" fill="#150625"/></svg>`,
    'pubg-uc':`<b class="cd-mark-word cd-pubg">PUBG</b>`,steam:`<b class="cd-mark-word cd-steam">STEAM</b>`,
    'google-play':`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 5v54l29-27L8 5Z" fill="#36d17d"/><path d="m8 5 38 21-9 6L8 5Z" fill="#50b9ff"/><path d="m8 59 38-21-9-6L8 59Z" fill="#ffcc42"/><path d="m37 26 17 9c4 2 4 5 0 7l-17 9-10-19 10-6Z" fill="#ff5261"/></svg>`,
    softwares:`<b class="cd-mark-word cd-soft">⌘</b>`, 'epic-games':`<b class="cd-mark-word cd-epic">EPIC<br>GAMES</b>`,
    'razer-gold':`<b class="cd-mark-word cd-razer">R$</b>`,roblox:`<span class="cd-roblox-mark">◇</span>`,consoles:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 20h24c10 0 16 6 18 20 1 8-5 11-10 6l-7-7H19l-7 7c-5 5-11 2-10-6 2-14 8-20 18-20Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M19 27v12M13 33h12M46 30h.1M52 36h.1" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`
  };
  return marks[slug] || `<b class="cd-mark-word">${esc((catOf(slug)?.name||slug).slice(0,3).toUpperCase())}</b>`;
}
function cdCategoryTile(c){
  const n=CATALOG().filter(p=>p.cat===c.slug&&!p.coming).length;
  return `<a class="cd-category-tile" href="${categoryHref(c)}">${c.image?`<img class="cd-category-image" src="${imageSrc(c.image)}" alt="${esc(categoryAlt(c))}">`:`<span class="cd-platform-logo cd-mark-${c.slug}">${cdPlatformMark(c.slug)}</span>`}<b>${esc(c.name)}</b></a>`;
}
function cdSlideTo(n){
  const slides=['codesdukaan-banner','codesdukaan-banner-1','codesdukaan-banner-2','codesdukaan-banner-3'];
  const img=document.querySelector('.cd-banner-img'); if(!img)return;
  const i=(n+slides.length)%slides.length; img.src=IMG[slides[i]]; img.dataset.slide=String(i);
  document.querySelectorAll('.cd-slider-dot').forEach((d,k)=>{d.classList.toggle('is-current',k===i);d.setAttribute('aria-pressed',k===i?'true':'false')});
}
function cdSliderBind(){
  document.querySelectorAll('.cd-slider-dot').forEach(d=>d.addEventListener('click',()=>cdSlideTo(+d.dataset.slideTo)));
  const img=document.querySelector('.cd-banner-img'); if(!img)return;
  const start=+img.dataset.slide||0;
  clearInterval(window.CD_SLIDER_TIMER);
  const reduced=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) window.CD_SLIDER_TIMER=setInterval(()=>{if(document.querySelector('.cd-banner-img'))cdSlideTo((+(document.querySelector('.cd-banner-img').dataset.slide||0))+1);else clearInterval(window.CD_SLIDER_TIMER)},6500);
  cdSlideTo(start);
}
function viewHome(){
  const trending=['psn-usa','xbox-game-pass','itunes-usa','nintendo-eshop-usa','steam-usa','roblox-robux','pubg-uid','google-play-usa'];
  const main=`
  <main class="cd-home">
    <section class="cd-banner-section"><div class="wrap">
      <div class="cd-banner-slider">
        <a class="cd-banner-link" href="${categoryHref(catOf('playstation'))}" aria-label="Shop gift cards"><img class="cd-banner-img" data-slide="0" src="${IMG['codesdukaan-banner']}" alt="All the gift cards at very low prices — shop now"></a>
        <div class="cd-slider-dots" role="group" aria-label="Choose banner slide">${[0,1,2,3].map(i=>`<button class="cd-slider-dot ${i===0?'is-current':''}" data-slide-to="${i}" aria-label="Slide ${i+1}" aria-pressed="${i===0?'true':'false'}"></button>`).join('')}</div>
      </div>
    </div></section>
    <section class="cd-products-section"><div class="wrap">
      <div class="cd-section-heading"><h1>Products</h1><a href="#/search?q=" class="cd-view-all">Shop all <span>→</span></a></div>
      <div class="cd-category-grid">${DATA.CATS.filter(c=>!c.hidden).map(cdCategoryTile).join('')}</div>
    </div></section>
    <section class="cd-benefits"><div class="wrap"><div class="cd-benefit-row">
      <div><span>${IC('zap',19)}</span><b>Fast Delivery</b><small>Digital codes in minutes</small></div>
      <div><span>${IC('tag',19)}</span><b>Great Prices</b><small>Deals across top brands</small></div>
      <div><span>${IC('shieldCheck',19)}</span><b>Secure Checkout</b><small>Trusted local payments</small></div>
      <div><span>${IC('headset',19)}</span><b>Real Support</b><small>Call or WhatsApp us</small></div>
    </div></div></section>
    <section class="cd-home-section"><div class="wrap">
      <div class="cd-section-heading"><div><h2>Deals of the Day</h2><p>Limited-time prices on popular digital codes.</p></div><a href="${categoryHref(catOf('playstation'))}" class="cd-view-all">View products <span>→</span></a></div>
      <div class="deals-grid cd-deals-grid">${DATA.DEALS.slice(0,4).map((d,i)=>dealCard(d,i)).join('')}</div>
    </div></section>
    <section class="cd-home-section cd-trending-section"><div class="wrap">
      <div class="cd-section-heading"><div><h2>Popular Products</h2><p>Customer favourites from CodesDukaan.</p></div><a href="#/search?q=" class="cd-view-all">Browse all <span>→</span></a></div>
      <div class="cd-popular-grid">${trending.map(id=>{const p=byId(id);if(!p)return'';return `<a class="cd-popular-card" href="${productHref(p)}"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}" loading="lazy"><span><b>${esc(p.name)}</b><small>${listPriceText(p)}</small></span><i>→</i></a>`}).join('')}</div>
    </div></section>
    <section class="cd-home-section"><div class="wrap"><div class="cd-promo-panel"><div><span class="cd-kicker">CodesDukaan · Since 2018</span><h2>Your digital codes,<br><em>delivered with care</em></h2><p>Gift cards, subscriptions, software keys and game top-ups — find your next favourite right here.</p><a class="cd-promo-button" href="${categoryHref(catOf('playstation'))}">Explore products <span>→</span></a></div><img src="${IMG['codesdukaan-logo']}" alt="CodesDukaan"></div></div></section>
  </main>`;
  return {name:'home',title:'CodesDukaan — Gift Cards & Digital Codes in Pakistan',main,seo:{title:'CodesDukaan — Gift Cards & Digital Codes in Pakistan', custom:true},after(){cdSliderBind();wireMagnetCategoryTiles();}};
}
/* ---------------- CATEGORY ---------------- */
let heartUid = 0;
/* Wishlist heart: outline + a liquid wave that pours in from the bottom when the
   button is .on (toggled on click, no re-render). */
function heartMarkup(size=16){
  heartUid++;
  const id = 'heartClip-' + heartUid;
  const d = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z';
  const wave = 'M-2 4.5 Q0.5 3 3 4.5 T8 4.5 T13 4.5 T18 4.5 T23 4.5 T28 4.5 V27 H-2 Z';
  return `<svg class="ic heart-svg" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="none"/><g clip-path="url(#${id})"><path class="heart-wave" d="${wave}" fill="currentColor" stroke="none"/></g></svg>`;
}

function pcard(p){
  const wish = S.wishlist.includes(p.id);
  const cat = catOf(p.cat);
  const priceHTML = (() => {
    if (p.quote_only) return `<div class="p-price"><b style="color:var(--fg)">Ask for price</b></div>`;
    const info = productSale(p);
    const fromSale = info && info.fromSale != null ? info.fromSale : null;
    const toSale = info && info.toSale != null ? info.toSale : null;
    const showSale = fromSale != null && fromSale < (info ? info.min : p.min);
    if (p.min === p.max) {
      return showSale
        ? `<div class="p-price"><b>${amt(fromSale)}</b><s class="was">${amt(p.min)}</s>${saleChip(p.min - fromSale)}</div>`
        : `<div class="p-price"><b>${amt(p.min)}</b></div>`;
    }
    return showSale
      ? `<div class="p-price"><span class="from">From</span><b>${amt(fromSale)}</b><s class="was">${amt(p.min)}</s>${saleChip(p.min - fromSale)}</div>`
      : `<div class="p-price"><span class="from">From</span><b>${amt(p.min)}</b><span class="to">– ${amt(p.max)}</span></div>`;
  })();
  return `<article class="pcard reveal" data-name="${esc(p.name.toLowerCase())}">
    <a class="p-img" href="${productHref(p)}">
      <img src="${productImage(p)}" alt="${esc(seoAlt(p))}" loading="lazy">
      <span class="p-tag">${esc(p.coming ? 'Coming soon' : p.tag)}</span>
    </a>
    <button class="p-wish ${wish?'on':''}" data-act="wish" data-pid="${p.id}" aria-pressed="${wish}" aria-label="Wishlist — ${esc(p.name)}">${heartMarkup(16)}</button>
    <a href="${productHref(p)}"><div class="p-name">${esc(p.name)}</div></a>
    <div class="p-cat">${esc(cat ? cat.name : '')} ${p.rc ? `· ${stars(5,11)} ${p.rc}` : ''}</div>
    ${priceHTML}
    <a class="p-cta" href="${productHref(p)}">${p.coming ? 'Notify me' : p.quote_only ? 'Enquire' : 'Select options'} ${IC('arrowR',14)}</a>
  </article>`;
}
function viewCategory(m){
  const slug = m[1];
  const cat = findCategory(slug);
  if (!cat) return view404();
  const prods = CATALOG().filter(p => p.cat === cat.slug);
  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:cat.name}])}
    <div class="page-head" style="padding-top:14px">
      <div><h1 class="h-sec">All <span class="accent">${esc(cat.name)}</span></h1>
      <p class="sec-lede">${prods.length} products · ${esc(cat.blurb)} · instant delivery.</p></div>
    </div>
    <div class="filter-row">
      <div class="tag-row">
        <a class="chip ${''}" href="#/">${IC('arrowL',14)} All categories</a>
      </div>
      <div class="filter-input"><input id="cat-filter" type="search" placeholder="Filter products..." aria-label="Filter products"></div>
    </div>
    <div class="pgrid" id="cat-grid">
      ${prods.map(pcard).join('')}
    </div>
    <div id="cat-none" style="display:none" class="empty-wrap"><span class="ic-box">${IC('search',28)}</span><b>No products match</b><p>Try a different filter or browse another category.</p></div>
  </div>`;
  return {name:'category', title: cat.name, main, category: cat, seo: categorySeo(cat), after(){
    const f = document.getElementById('cat-filter');
    if (f) f.addEventListener('input', () => {
      const q = f.value.trim().toLowerCase(); let visible = 0;
      document.querySelectorAll('#cat-grid .pcard').forEach(c => { const hit = !q || c.dataset.name.includes(q); c.style.display = hit ? '' : 'none'; if (hit) visible++; });
      document.getElementById('cat-none').style.display = visible ? 'none' : 'flex';
    });
  }};
}

/* ---------------- PRODUCT PAGE ---------------- */
let PSEL = {vid: null, qty: 1, expanded: false};

/* Magnetic field: pulls the button toward the cursor within a small radius. */
function magnetButton(el, {clamp=12, mx=0.3, my=0.38}={}){
  if (!el) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
  el.classList.add('mag');
  el.addEventListener('mousemove', e => {
    if (el.disabled) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const tx = Math.max(-clamp, Math.min(clamp, dx * mx));
    const ty = Math.max(-clamp, Math.min(clamp, dy * my));
    el.style.transform = 'translate(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px)';
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'translate(0px, 0px)';
  });
}
function wireMagnetBuyButtons(){
  document.querySelectorAll('[data-act="buy-now"],[data-act="add-sel"]').forEach(el => magnetButton(el));
}
function wireMagnetCategoryTiles(){
  document.querySelectorAll('.cd-category-tile').forEach(el => magnetButton(el, {clamp:16, mx:0.22, my:0.28}));
}

function viewProduct(m){
  const p = findProduct(m[1]);
  if (!p) return view404();
  const cat = catOf(p.cat);
  PSEL = {vid: null, qty: 1, expanded: false};
  // push to recent
  S.recent = [p.id, ...S.recent.filter(x => x !== p.id)].slice(0, 6); saveState();

  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:cat.name, href:categoryHref(cat)}, {label:p.name}])}
    <div class="pp-top">
      <div class="pp-main">
        <div class="pp-head">
          <div class="pp-thumb"><img src="${productImage(p)}" alt="${esc(seoAlt(p))}"></div>
          <div class="pp-title">
            <h1>${esc(p.name)}</h1>
            <div class="pp-chips">
              <span class="chip-tag">${esc(cat.name)}</span>
              ${p.rc ? `<span class="chip chip-meta">${stars(5,12)} ${p.rating} · ${p.rc} reviews</span>` : ''}
              ${p.coming ? '<span class="chip chip-warn">Coming soon</span>' : `<span class="chip chip-ok">${IC('checkCircle',14)} In stock</span>`}
            </div>
            <div class="pp-meta">
              <div class="mm"><span class="ic-box">${IC('gamepad',18)}</span><span>Platform: <strong>${esc(p.plat)}</strong></span></div>
            </div>
          </div>
        </div>

        ${p.coming ? comingPanel(p) : p.quote_only ? quotePanel(p) : `
        <div class="step-card2">
          <div class="step-head">
            <span class="step-num">1</span>
            <span class="step-title">Select Denomination</span>
          </div>
          <div class="step-body">
            <div class="denom-grid" id="denom-grid" role="radiogroup" aria-label="Denomination">
              ${p.vars.map((v, i) => denomHTML(p, v, i)).join('')}
              ${p.vars.length > 12 ? `<div class="more-row"><button class="btn btn-ghost btn-sm" data-act="more-denoms">Show all ${p.vars.length} options ${IC('chevD',15)}</button></div>` : ''}
            </div>
          </div>
        </div>`}

        <section class="content-sec">
          <h2>About <span class="accent">${esc(p.name)}</span></h2>
          <p class="prose">${esc(p.desc)}</p>
          <div class="why-grid">
            <div class="why-card"><b>Official codes, checked twice</b><p>Every code is sourced from authorised distributors and verified before dispatch — no resold or region-mismatched codes.</p></div>
            <div class="why-card"><b>Instant digital delivery</b><p>Codes arrive in your account within 5–15 minutes of payment confirmation, 24×7.</p></div>
            <div class="why-card"><b>Local Pakistani payments</b><p>Pay with JazzCash, EasyPaisa, NayaPay, Raast, bank transfer or Visa/Mastercard — all prices in PKR.</p></div>
            <div class="why-card"><b>Support that answers</b><p>WhatsApp +92 324 7666222 — real humans from Karachi, Mon–Sat 12 PM – 9 PM.</p></div>
          </div>
        </section>

        ${p.redeem_steps ? `
        <section class="content-sec">
          <h2>How to <span class="accent">redeem</span></h2>
          <div class="redeem">
            <div class="redeem-col">
              <h3 style="margin-top:0">Redemption steps</h3>
              <ol>${p.redeem_steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
              ${p.redeem_url ? `<a class="activate-url" href="${p.redeem_url}" target="_blank" rel="noopener">${IC('link',14)} ${esc(p.redeem_url.replace(/^https?:\/\//,''))}</a>` : ''}
            </div>
            <div class="redeem-col">
              <h3 style="margin-top:0">Good to know</h3>
              <ol>
                <li>Codes are region-locked — buy for the region your account belongs to.</li>
                <li>Your code is stored in <b>My Account → My Codes</b>; emails show only part of the code.</li>
                <li>Never share your code publicly — CodesDukaan staff will never ask for it.</li>
              </ol>
            </div>
          </div>
        </section>` : ''}

        <section class="content-sec prod-reviews">
          <div class="sec-head"><div><h2>Customer <span class="accent">reviews</span></h2></div></div>
          ${p.rc ? `
          <div class="pr-summary" style="margin-top:14px">
            <span class="big">${p.rating.toFixed(1)}</span>
            <div>${stars(5,18)}<div class="muted" style="font-size:14px;margin-top:3px">Based on <b style="color:#ddd">${p.rc}</b> verified purchases of this product</div></div>
            <div class="spacer"></div>
            <button class="btn btn-outline btn-sm" data-act="write-review">Write a review</button>
          </div>
          <div class="pr-list">
            ${DATA.REVIEWS.slice(0,4).map(r => `<div class="pr-item">
              <div class="who"><span class="av">${r.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}</span>${esc(r.name)}<span class="tag">${IC('checkCircle',13)} Verified</span></div>
              <div class="stars">${stars(5,13)}</div><p>${esc(r.text)}</p>
            </div>`).join('')}
          </div>` : `<p class="prose">No reviews yet — be the first to review ${esc(p.name)}.</p>`}
        </section>

        <div class="disclaimer">
          <h4>Independent reseller &amp; IP disclaimer</h4>
          <p>CodesDukaan.pk is an independent retailer of digital gift cards, gaming vouchers, software activation codes and digital products. CodesDukaan.pk is not affiliated with, authorised by, sponsored by or officially endorsed by any game developer, publisher, platform provider or trademark owner unless expressly stated otherwise. All product names, trademarks, logos and brand names are the property of their respective owners and are referenced only for product identification. Rights holders may contact ${SITE.email} with any concerns.</p>
        </div>
      </div>

      <aside class="buy-rail">
        <div class="buy-card">
          <div class="buy-status" id="buy-status">${buyStatusHTML(p)}</div>
          ${p.coming || p.quote_only ? `
            <a class="btn btn-block" style="margin-top:12px" href="${SITE.waLink}" target="_blank" rel="noopener">${IC('whatsapp',18)} Chat on WhatsApp</a>
            <a class="btn btn-ghost btn-block" style="margin-top:9px" href="#/page/contact">${IC('mail',16)} Email us</a>
          ` : `
          <div class="buy-row">
            ${qtyControl('buy', 1)}
            <button class="btn" data-act="buy-now" ${PSEL.vid ? '' : 'disabled'}>Buy it now ${IC('arrowUpRight',17)}</button>
          </div>
          <button class="btn btn-add" data-act="add-sel" ${PSEL.vid ? '' : 'disabled'}>${IC('cart',18)} Add to cart</button>
          <p class="muted" id="buy-selected" style="font-size:13.5px;margin-top:9px;text-align:center"></p>`}
          <div class="buy-info">
            <div class="bi">${IC('shieldCheck',19)}<div><b>Secure checkout</b><span>Your code is released only after your payment is confirmed.</span></div></div>
            <div class="bi">${IC('zap',19)}<div><b>Fast digital delivery</b><span>Codes arrive in your account once paid; we email you when they're ready.</span></div></div>
          </div>
          <div class="pay-title">${IC('checkCircle',14)} Guarantee safe checkout</div>
          ${payLogos()}
          <div class="share-row">
            <span class="lbl">Share</span>
            <a class="share-btn wa" href="https://wa.me/?text=${encodeURIComponent(p.name + ' — codesdukaan.pk')}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${IC('whatsapp',16)}</a>
            <a class="share-btn fb" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fcodesdukaan.pk" target="_blank" rel="noopener" aria-label="Share on Facebook">${IC('facebook',15)}</a>
            <button class="share-btn cp" data-act="copy-link" aria-label="Copy link">${IC('link',15)}</button>
          </div>
        </div>
      </aside>
    </div>

    ${relatedSection(p)}
  </div>`;
  return {name:'product', title:p.name, main, product: p, seo: productSeo(p), after(){
    const grid = document.getElementById('denom-grid');
    if (grid) grid.addEventListener('click', e => {
      const b = e.target.closest('.denom'); if (!b || b.classList.contains('oos')) return;
      selectVariant(p, b.dataset.vid);
    });
    wireMagnetBuyButtons();
  }};
}
function denomPriceHTML(p, v){
  const sp = saleFor(p, v);
  if (sp == null) return amt(v.p);
  return `<b class="sale-price">${amt(sp)}</b> <s class="was">${amt(v.p)}</s>`;
}

const KNOWN_UNITS = new Set(['USD','EUR','GBP','AED','SAR','TRY','CAD','UC','MRH','PKR','RS','$','£','€','₹']);
const SYM_UNITS = {'$':'USD','£':'GBP','€':'EUR','₹':'INR'};
const UX = (u) => SYM_UNITS[u] || u;
function splitDenom(label){
  const t = String(label ?? '').trim();
  if (!t) return null;
  let m = t.match(/^([$£€₹])\s*([\d,]+(?:\.\d+)?)$/);
  if (m) return { num: m[2], unit: UX(m[1]) };
  m = t.match(/^([\d,]+(?:\.\d+)?)$/);
  if (m) return { num: m[1], unit: '' };
  m = t.match(/^([\d,]+(?:\.\d+)?)\s*([A-Za-z$£€₹]{1,12})$/);
  if (m){ const unit = m[2].toUpperCase(); if (KNOWN_UNITS.has(unit)) return { num: m[1], unit: UX(unit) }; return null; }
  m = t.match(/^([A-Za-z$£€₹]{1,6})\s*([\d,]+(?:\.\d+)?)$/);
  if (m){ const unit = m[1].toUpperCase(); if (KNOWN_UNITS.has(unit)) return { num: m[2], unit: UX(unit) }; return null; }
  return null;
}
function denomHTML(p, v, i){
  const hidden = !PSEL.expanded && i >= 12;
  const oos = v.o ? 'oos' : '';
  const style = hidden ? ' style="display:none"' : '';
  if (v.k === 'n'){
    const unit = uLabel(v.u);
    return `<button type="button" class="denom ${oos}" data-vid="${v.id}" role="radio" aria-checked="false"${style}>
      <span class="d-radio"></span>
      ${v.o ? '<span class="d-oos">Out of stock</span>' : ''}
      <span class="d-top"><span class="unit">${unit}</span><span class="num">${fmtNum(v.n)}</span></span>
      <span class="d-foot">${denomPriceHTML(p, v)}</span>
    </button>`;
  }
  const parts = v.d ? null : splitDenom(v.n);
  if (parts){
    return `<button type="button" class="denom ${oos}" data-vid="${v.id}" role="radio" aria-checked="false"${style}>
      <span class="d-radio"></span>
      ${v.o ? '<span class="d-oos">Out of stock</span>' : ''}
      <span class="d-top">${parts.unit ? `<span class="unit">${esc(parts.unit)}</span>` : ''}<span class="num">${esc(parts.num)}</span></span>
      <span class="d-foot">${denomPriceHTML(p, v)}</span>
    </button>`;
  }
  return `<button type="button" class="denom ${oos}" data-vid="${v.id}" role="radio" aria-checked="false"${style}>
    <span class="d-radio"></span>
    ${v.o ? '<span class="d-oos">Out of stock</span>' : ''}
    <span class="d-name"><span class="nm">${esc(v.n)}</span><span class="dur">${esc(v.d)}</span></span>
    <span class="d-foot">${denomPriceHTML(p, v)}</span>
  </button>`;
}
function listPriceText(p, plain=false){
  if (p.quote_only) return 'Price on request';
  if (p.coming) return 'Coming soon';
  const info = productSale(p);
  if (info && info.fromSale != null && info.fromSale < info.min){
    if (p.min === p.max) return plain ? money(info.fromSale) : amt(info.fromSale);
    return plain ? `From ${money(info.fromSale)}` : `From ${amt(info.fromSale)}`;
  }
  if (p.min === p.max) return plain ? money(p.min) : amt(p.min);
  return plain ? `From ${money(p.min)}` : `From ${amt(p.min)}`;
}
function uLabel(u){
  return ({'$':'USD','£':'GBP','AED':'AED','SAR':'SAR','TL':'TRY','CA$':'CAD','UC':'UC'})[u] || u;
}
function buyStatusHTML(p){
  if (p.coming) return `${IC('clock',16)} <span>Coming soon — ask us on WhatsApp to be notified.</span>`;
  if (p.quote_only) return `${IC('phone',16)} <span>Price on request — message us for today's rate.</span>`;
  return `${IC('sparkles',16)} <span>Now pick a denomination to see its price.</span>`;
}
function comingPanel(p){
  return `<div class="step-card2" style="text-align:center;padding:34px 20px">
    <div style="font-size:44px;color:var(--brand)">${IC('clock',44)}</div>
    <h3 class="h-sub" style="margin-top:12px">${esc(p.name)} is coming soon</h3>
    <p class="muted" style="max-width:460px;margin:8px auto 0">This region isn't live yet. Message us on WhatsApp and we'll let you know the moment it lands — or ask about a custom top-up.</p>
    <div class="tag-row" style="justify-content:center;margin-top:16px">
      <a class="btn" href="${SITE.waLink}" target="_blank" rel="noopener">${IC('whatsapp',17)} Notify me on WhatsApp</a>
    </div>
  </div>`;
}
function quotePanel(p){
  return `<div class="step-card2" style="text-align:center;padding:34px 20px">
    <div style="font-size:44px;color:var(--brand)">${IC('package',44)}</div>
    <h3 class="h-sub" style="margin-top:12px">${esc(p.name)} — price on request</h3>
    <p class="muted" style="max-width:480px;margin:8px auto 0">Consoles are quoted live because stock and rates move daily. Message us on WhatsApp for today's best price, warranty details and Karachi delivery or pickup options.</p>
    <div class="tag-row" style="justify-content:center;margin-top:16px">
      <a class="btn" href="${SITE.waLink}" target="_blank" rel="noopener">${IC('whatsapp',17)} Get today's price</a>
      <a class="btn btn-outline" href="#/page/contact">Send an enquiry</a>
    </div>
  </div>`;
}
function relatedSection(p){
  const same = CATALOG().filter(x => x.cat === p.cat && x.id !== p.id && !x.coming);
  const others = CATALOG().filter(x => x.cat !== p.cat && !x.coming && !x.quote_only);
  const rel = [...same, ...others].slice(0, 4);
  if (!rel.length) return '';
  return `<section class="content-sec">
    <div class="sec-head"><h2 class="h-sec" style="font-size:30px">You may also <span class="accent">like</span></h2></div>
    <div class="pgrid" style="margin-top:16px">${rel.map(pcard).join('')}</div>
  </section>`;
}

/* select variant handler (used from flow) */
function selectVariant(p, vid){
  PSEL.vid = vid;
  document.querySelectorAll('#denom-grid .denom').forEach(el => {
    const on = el.dataset.vid === vid;
    el.classList.toggle('sel', on); el.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  const v = p.vars.find(x => x.id === vid);
  const hero=document.querySelector('.pp-thumb img'); if(hero&&v){ hero.src=imageSrc(vImage(p,v),p); hero.alt=variantAlt(p,v); }
  const st = document.getElementById('buy-status');
  if (st && v) st.innerHTML = buyStatusPriceHTML(p, v);
  const sel = document.getElementById('buy-selected');
  if (sel && v) sel.innerHTML = `Selected: <b style="color:#ddd">${esc(VLABEL(p, v))}</b>`;
  document.querySelectorAll('[data-act="buy-now"],[data-act="add-sel"]').forEach(b => b.disabled = false);
  // qty -> keep price label in sync
  updateBuyPrice(p);
}
function buyStatusPriceHTML(p, v, qty){
  const n = qty || 1;
  const sp = saleFor(p, v);
  const unit = sp != null ? sp : v.p;
  const chip = sp != null ? `<span class="save-chip">SAVE ${amt(v.p - sp)}</span>` : '';
  const was = sp != null ? `<s class="was">${amt(v.p * n)}</s>` : '';
  const qtyHtml = n > 1 ? ` <span class="muted" style="font-size:13px">(${n} × ${amt(unit)}${sp != null ? ` <s class="was">${amt(v.p)}</s>` : ''})</span>` : '';
  return `<b>${amt(unit * n)}</b> ${was}${chip}${qtyHtml}`;
}
function updateBuyPrice(p){
  const st = document.getElementById('buy-status');
  const v = p.vars.find(x => x.id === PSEL.vid);
  if (st && v) st.innerHTML = buyStatusPriceHTML(p, v, PSEL.qty);
}

/* ---------------- SEARCH ---------------- */
function viewSearch(m, q){
  const query = (q.get('q') || '').trim();
  HDR.q = query;
  const {prods, cats} = searchResults(query);
  const qq = query.toLowerCase().split(/\s+/).filter(Boolean);
  const all = query ? CATALOG().filter(p => !p.coming && qq.every(t => searchHay(p).includes(t))) : [];
  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:'Search'}])}
    <div class="page-head" style="padding-top:14px">
      <div><h1 class="h-sec">Search <span class="accent">results</span></h1>
      <p class="sec-lede">${query ? `${all.length} result${all.length===1?'':'s'} for “${esc(query)}”` : 'Type something in the search bar — try “PSN”, “Steam” or “Robux”.'}</p></div>
      <div class="filter-input" style="margin-left:0"><input id="search-page-q" type="search" placeholder="Search codes..." value="${esc(query)}"></div>
    </div>
    ${all.length ? `<div class="pgrid">${all.map(pcard).join('')}</div>` : query ? `
    <div class="empty-wrap"><span class="ic-box">${IC('search',28)}</span><b>No results for “${esc(query)}”</b>
    <p>We add new codes every week. Ask us on WhatsApp and we'll try to source it for you.</p>
    <div class="tag-row"><a class="btn" href="${SITE.waLink}" target="_blank" rel="noopener">${IC('whatsapp',17)} Request a code</a><a class="btn btn-ghost" href="#/">Browse categories</a></div></div>` : `
    <div class="cat-grid" style="margin-top:22px">${DATA.CATS.filter(c=>!c.hidden).map(c => `<a class="cat-tile" href="${categoryHref(c)}"><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small></a>`).join('')}</div>`}
  </div>`;
  return {name:'search', title:'Search', main, noindex:true, after(){
    const inp = document.getElementById('search-page-q');
    if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ go('/search?q=' + encodeURIComponent(inp.value.trim())); } });
  }};
}

/* ---------------- WISHLIST ---------------- */
function viewWishlist(){
  const prods = S.wishlist.map(byId).filter(Boolean);
  const main = `
  <div class="wrap">
    ${crumbs([{label:'Home', href:'#/'}, {label:'Wishlist'}])}
    <div class="page-head" style="padding-top:14px">
      <div><h1 class="h-sec">My <span class="accent">wishlist</span></h1><p class="sec-lede">${prods.length} saved product${prods.length===1?'':'s'}.</p></div>
    </div>
    ${prods.length ? `<div class="pgrid">${prods.map(pcard).join('')}</div>` : `
    <div class="empty-wrap"><span class="ic-box">${IC('heart',28)}</span><b>Nothing saved yet</b>
    <p>Tap the heart on any product to keep it here for later.</p>
    <a class="btn" href="#/">Browse products ${IC('arrowR',16)}</a></div>`}
  </div>`;
  return {name:'wishlist', title:'Wishlist', main, noindex:true};
}

/* ---------------- 404 ---------------- */
function view404(){
  const main = `<div class="wrap"><div class="empty-wrap" style="margin-top:48px">
    <span class="ic-box">${IC('alert',30)}</span><b>Page not found</b>
    <p>The page you're looking for doesn't exist in this demo. Head back to the store.</p>
    <a class="btn" href="#/">Back to home ${IC('arrowR',16)}</a>
  </div></div>`;
  return {name:'404', title:'Not found', main, noindex:true};
}
