// Clean multi-merchant cart module (overwritten) - supports:
// 1. localStorage persistence (cart, promo, saved, catalog)
// 2. promo codes (PINK100 / OFF10 / FREESHIP)
// 3. 分商家分組顯示與單一商家結帳按鈕 (checkout.html?merchant=xxx)
// 4. 保留全量結帳按鈕 (checkout.html) 若需要整體結帳

// Storage keys
const STORAGE_KEY = 'c2c_cart';
const STORAGE_PROMO = 'c2c_cart_promo';
const STORAGE_CATALOG = 'c2c_cart_catalog'; // id -> { id,name,price,img,merchant }
const STORAGE_SAVED = 'c2c_cart_saved';

// DOM / util helpers
const $ = (sel, parent = document) => parent.querySelector(sel);
const money = (n) => '$' + (n || 0).toLocaleString();

// Merchant inference heuristic based on id prefix
function deriveMerchantFromId(id = '') {
  const pref2 = id.slice(0, 2).toLowerCase();
  if (pref2 === 'bk') return 'm-books';
  if (pref2.startsWith('e')) return 'm-electronics';
  if (pref2.startsWith('f')) return 'm-fashion';
  if (pref2.startsWith('b')) return 'm-beauty';
  if (pref2.startsWith('hm')) return 'm-handmade';
  if (pref2.startsWith('sp')) return 'm-sports';
  if (pref2.startsWith('to')) return 'm-toys';
  if (pref2.startsWith('fd')) return 'm-food';
  if (pref2.startsWith('ho')) return 'm-home';
  return 'm-market';
}

// Modal injection (idempotent)
function injectModalIfMissing() {
  if ($('#cartModal')) return;
  const modal = document.createElement('div');
  modal.id = 'cartModal';
  modal.className = 'hidden fixed inset-0 z-[95]';
  modal.innerHTML = `
    <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" data-close="cart"></div>
    <div class="absolute top-0 right-0 h-full w-full max-w-md bg-white flex flex-col shadow-glow animate-fadeIn" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
      <div class="px-5 py-4 flex items-center justify-between border-b border-primary/20 bg-primary-light/60 backdrop-blur-sm rounded-br-2xl">
        <h3 id="cartTitle" class="font-heading text-lg font-bold text-primary-dark flex items-center gap-2">
          <span>購物車</span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-primary text-white" id="cartCountLabel">0</span>
        </h3>
        <button class="btn-circle h-9 w-9" data-close="cart" aria-label="關閉購物車">✕</button>
      </div>
      <div id="cartBody" class="flex-1 overflow-y-auto px-5" aria-live="polite">
        <p class="text-sm text-gray-500 py-6 text-center" id="cartEmpty">購物車是空的</p>
        <ul id="cartList" class="divide-y divide-primary/15 hidden"></ul>
      </div>
      <div class="border-t border-primary/20 p-5 space-y-3 bg-neutral-50/80">
        <div class="flex items-center justify-between text-sm font-medium">
          <span>小計</span>
          <span id="cartSubtotal" class="font-semibold text-primary-dark">$0</span>
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-gray-600">折扣</span>
          <span id="cartDiscount" class="text-green-600">-$0</span>
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-gray-600">運費</span>
          <span id="cartShipping" class="text-gray-800">$0</span>
        </div>
        <div class="flex items-center gap-2">
          <input id="promoInput" type="text" placeholder="輸入折扣碼 (PINK100/OFF10/FREESHIP)" class="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary" />
          <button id="promoApply" class="btn-ghost">套用</button>
          <button id="promoClear" class="btn-ghost hidden">清除</button>
        </div>
        <div class="flex items-center justify-between text-base font-bold pt-2">
          <span>總計</span>
          <span id="cartTotal" class="text-primary-dark">$0</span>
        </div>
        <div class="flex items-center gap-2 pt-2">
          <button id="clearCart" class="btn-ghost flex-1">清空購物車</button>
          <button id="saveCart" class="btn-ghost flex-1">儲存購物車</button>
        </div>
        <button class="btn-primary w-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed mt-1" id="checkoutBtn" disabled>前往結帳</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  if (!$('#cartOpen')) {
    const fab = document.createElement('button');
    fab.id = 'cartOpen';
    fab.type = 'button';
    fab.className = 'fixed bottom-5 right-5 z-[96] btn-primary rounded-full h-12 w-12 shadow-hover';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l3-8H6.4M7 13l-1.6-8M7 13l-2 9m12-9l-2 9m-6 0h8"/></svg>`;
    document.body.appendChild(fab);
    const badge = document.createElement('span');
    badge.id = 'cartBadge';
    badge.className = 'badge fixed bottom-[3.5rem] right-[3.5rem]';
    badge.textContent = '0';
    document.body.appendChild(badge);
  }
}

// Toast helpers
function injectToastIfMissing() {
  if ($('#toastContainer')) return;
  const wrap = document.createElement('div');
  wrap.id = 'toastContainer';
  wrap.className = 'fixed inset-x-0 bottom-4 flex justify-center z-[120] pointer-events-none';
  wrap.innerHTML = `<div id="toastStack" class="space-y-2 w-full max-w-md px-4"></div>`;
  document.body.appendChild(wrap);
}
function showToast(message, { actionText = '取消', onAction = null, timeout = 5000 } = {}) {
  injectToastIfMissing();
  const stack = $('#toastStack');
  const el = document.createElement('div');
  el.className = 'pointer-events-auto card p-3 bg-white/95 backdrop-blur-sm flex items-center justify-between gap-3 shadow-hover';
  el.innerHTML = `<span class="text-sm">${message}</span>` + (onAction ? `<button class="btn-ghost text-sm px-2 py-1">${actionText}</button>` : '');
  stack.appendChild(el);
  let removed = false;
  const remove = () => { if (!removed) { removed = true; el.remove(); } };
  let t = setTimeout(remove, timeout);
  if (onAction) {
    el.querySelector('button').addEventListener('click', () => { onAction(); clearTimeout(t); remove(); });
  } else {
    el.addEventListener('click', () => { clearTimeout(t); remove(); });
  }
  return remove;
}

export const Cart = {
  _resolver: null,
  _cart: new Map(), // id -> qty
  _promo: null,
  _shippingFee: 60,
  _freeShippingThreshold: 1000,

  init(options = {}) {
    injectModalIfMissing();

    // Resolver (id -> product {id,name,price,img,merchant})
    if (options.productMap) {
      const map = options.productMap;
      this._resolver = (id) => {
        const p = map[id] || { id, name: `商品 ${id}`, price: 0 };
        return { ...p, merchant: p.merchant || deriveMerchantFromId(id) };
      };
    } else if (options.productResolver) {
      this._resolver = (id) => {
        const p = options.productResolver(id) || { id, name: `商品 ${id}`, price: 0 };
        return { ...p, merchant: p.merchant || deriveMerchantFromId(id) };
      };
    } else {
      this._resolver = (id) => ({ id, name: `商品 ${id}`, price: 0, merchant: deriveMerchantFromId(id) });
    }

    // Load cart quantities
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) Object.entries(JSON.parse(raw)).forEach(([id, qty]) => { if (qty > 0) this._cart.set(id, qty); });
    } catch (e) {}

    // Load promo
    try { const code = localStorage.getItem(STORAGE_PROMO); if (code) this._promo = code; } catch (e) {}

    // Ensure catalog key exists
    try { if (!localStorage.getItem(STORAGE_CATALOG)) localStorage.setItem(STORAGE_CATALOG, '{}'); } catch (e) {}

    this._cacheEls();
    this._bindEvents();
    this._updateBadge();
    this.render();
    this._refreshCatalogFromRemote?.();
  },

  _cacheEls() {
    this.$modal = $('#cartModal');
    this.$list = $('#cartList');
    this.$empty = $('#cartEmpty');
    this.$subtotal = $('#cartSubtotal');
    this.$discount = $('#cartDiscount');
    this.$shipping = $('#cartShipping');
    this.$total = $('#cartTotal');
    this.$badge = $('#cartBadge');
    this.$countLabel = $('#cartCountLabel');
    this.$checkout = $('#checkoutBtn');
    this.$openBtn = $('#cartOpen');
    this.$promoInput = $('#promoInput');
    this.$promoApply = $('#promoApply');
    this.$promoClear = $('#promoClear');
    this.$clearBtn = $('#clearCart');
    this.$saveBtn = $('#saveCart');
  },

  _bindEvents() {
    document.addEventListener('click', (e) => {
      // Add to cart buttons
      const addBtn = e.target.closest('.add-cart');
      if (addBtn) {
        const id = addBtn.dataset.id;
        if (id) {
          this.add(id, 1);
          addBtn.classList.add('animate-cart-bounce');
          setTimeout(() => addBtn.classList.remove('animate-cart-bounce'), 600);
          const p = this._resolver(id);
          showToast(`已加入「${p.name}」`, { actionText: '取消', onAction: () => {
            const q = (this._cart.get(id) || 0) - 1;
            if (q > 0) this._cart.set(id, q); else this._cart.delete(id);
            this._persist(); this.render();
          }});
        }
        return;
      }

      // Merchant specific checkout button
      const merchantCheckoutBtn = e.target.closest('.merchant-checkout');
      if (merchantCheckoutBtn) {
        const mid = merchantCheckoutBtn.getAttribute('data-merchant');
        if (mid) window.location.href = `checkout.html?merchant=${encodeURIComponent(mid)}`;
        return;
      }

      if (e.target === this.$openBtn) { this.open(); return; }
      if (e.target.dataset.close === 'cart') { this.close(); return; }

      const li = e.target.closest('li[data-id]');
      if (li) {
        const id = li.dataset.id;
        if (e.target.classList.contains('qty-inc')) { this.add(id, 1); this.render(); return; }
        if (e.target.classList.contains('qty-dec')) {
          const q = (this._cart.get(id) || 0) - 1;
          if (q > 0) this._cart.set(id, q); else this._cart.delete(id);
          this._persist(); this.render(); return;
        }
        if (e.target.classList.contains('remove-item')) { this._cart.delete(id); this._persist(); this.render(); return; }
      }
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !this.$modal.classList.contains('hidden')) this.close(); });

    this.$promoApply?.addEventListener('click', () => {
      const code = (this.$promoInput?.value || '').trim();
      const res = this.applyPromo(code);
      showToast(res.message || (res.ok ? '折扣碼已套用' : '折扣碼無效'));
      this.render();
    });
    this.$promoClear?.addEventListener('click', () => { this.clearPromo(); showToast('已清除折扣碼'); this.render(); });

    this.$clearBtn?.addEventListener('click', () => {
      if (this._cart.size === 0) return;
      const snapshot = Object.fromEntries(this._cart.entries());
      this._cart.clear(); this._persist(); this.render();
      showToast('已清空購物車', { actionText: '復原', onAction: () => {
        Object.entries(snapshot).forEach(([id, qty]) => this._cart.set(id, qty));
        this._persist(); this.render();
      }});
    });
    this.$saveBtn?.addEventListener('click', () => {
      const obj = Object.fromEntries(this._cart.entries());
      const payload = { savedAt: new Date().toISOString(), items: obj };
      try { localStorage.setItem(STORAGE_SAVED, JSON.stringify(payload)); } catch (e) {}
      showToast('購物車已儲存');
    });
    this.$checkout?.addEventListener('click', () => { if (this._cart.size > 0) window.location.href = 'checkout.html'; });
  },

  _persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(this._cart.entries()))); } catch (e) {} },
  _loadCatalog() { try { return JSON.parse(localStorage.getItem(STORAGE_CATALOG) || '{}'); } catch (e) { return {}; } },
  _saveCatalog(c) { try { localStorage.setItem(STORAGE_CATALOG, JSON.stringify(c)); } catch (e) {} },
  async _refreshCatalogFromRemote() {
    try {
      const res = await fetch('assets/data/catalog.json', { cache: 'no-store' });
      if (!res.ok) return; const remote = await res.json();
      const local = this._loadCatalog();
      this._saveCatalog({ ...remote, ...local });
    } catch (e) {}
  },

  _updateBadge() {
    const total = [...this._cart.values()].reduce((a, b) => a + b, 0);
    if (this.$badge) this.$badge.textContent = String(total);
    if (this.$countLabel) this.$countLabel.textContent = String(total);
    if (this.$checkout) total === 0 ? this.$checkout.setAttribute('disabled', 'true') : this.$checkout.removeAttribute('disabled');
  },

  add(id, qty = 1) {
    const current = this._cart.get(id) || 0;
    this._cart.set(id, current + qty);
    const p = this._resolver(id);
    const catalog = this._loadCatalog();
    catalog[id] = { id: p.id, name: p.name, price: p.price, img: p.img, merchant: p.merchant || deriveMerchantFromId(id) };
    this._saveCatalog(catalog);
    this._persist(); this._updateBadge();
  },
  remove(id) { this._cart.delete(id); this._persist(); this._updateBadge(); },
  setQty(id, qty) { if (qty > 0) this._cart.set(id, qty); else this._cart.delete(id); this._persist(); this._updateBadge(); },
  open() { this.render(); this.$modal.classList.remove('hidden'); this.$openBtn?.setAttribute('aria-expanded', 'true'); },
  close() { this.$modal.classList.add('hidden'); this.$openBtn?.setAttribute('aria-expanded', 'false'); },

  _subtotal() { let t = 0; this._cart.forEach((q, id) => { const p = this._resolver(id); t += (p.price || 0) * q; }); return t; },
  _calcDiscount(subtotal) {
    if (!this._promo) return 0; const c = this._promo.toUpperCase();
    if (c === 'PINK100') return subtotal >= 500 ? 100 : 0;
    if (c === 'OFF10') return Math.round(subtotal * 0.10);
    if (c === 'FREESHIP') return 0; return 0;
  },
  _calcShipping(subtotal) { if (subtotal >= this._freeShippingThreshold) return 0; if ((this._promo || '').toUpperCase() === 'FREESHIP') return 0; return this._shippingFee; },
  applyPromo(code) { if (!code) return { ok: false, message: '請輸入折扣碼' }; const up = code.toUpperCase(); const allow = ['PINK100','OFF10','FREESHIP']; if (!allow.includes(up)) return { ok: false, message: '折扣碼無效' }; this._promo = up; try { localStorage.setItem(STORAGE_PROMO, up); } catch (e) {} return { ok: true, message: `已套用折扣碼「${up}」` }; },
  clearPromo() { this._promo = null; try { localStorage.removeItem(STORAGE_PROMO); } catch (e) {} },
  getSummary() { const subtotal = this._subtotal(); const discount = this._calcDiscount(subtotal); const shipping = this._calcShipping(subtotal - discount); const total = Math.max(0, subtotal - discount + shipping); return { subtotal, discount, shipping, total, promo: this._promo }; },

  render() {
    if (!this.$list) return;
    this.$list.innerHTML = '';
    const entries = [...this._cart.entries()];
    if (entries.length === 0) {
      this.$empty?.classList.remove('hidden');
      this.$list.classList.add('hidden');
      if (this.$subtotal) this.$subtotal.textContent = '$0';
      if (this.$discount) this.$discount.textContent = '-$0';
      if (this.$shipping) this.$shipping.textContent = '$0';
      if (this.$total) this.$total.textContent = '$0';
      this._updateBadge();
      return;
    }
    this.$empty?.classList.add('hidden');
    this.$list.classList.remove('hidden');

    // Group items by merchant
    const groups = new Map();
    entries.forEach(([id, qty]) => {
      const p = this._resolver(id);
      const m = p.merchant || deriveMerchantFromId(id);
      if (!groups.has(m)) groups.set(m, []);
      groups.get(m).push({ id, qty, p });
    });

    groups.forEach((items, merchant) => {
      const header = document.createElement('li');
      header.className = 'py-2 flex items-center justify-between text-xs text-gray-600 bg-neutral-100/60 px-2 rounded';
      header.innerHTML = `<span class='font-medium text-gray-700'>商家：${merchant}</span><button class='btn-ghost merchant-checkout' data-merchant='${merchant}'>前往該商家結帳</button>`;
      this.$list.appendChild(header);
      items.forEach(({ id, qty, p }) => {
        const line = (p.price || 0) * qty;
        const li = document.createElement('li');
        li.className = 'py-4 flex items-start gap-4';
        li.dataset.id = id;
        const thumb = p.img ? `<img src='${p.img}' alt='${p.name}' class='w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-white shadow-card'/>` : `<div class='w-16 h-16 rounded-xl bg-gradient-pink flex items-center justify-center text-xl flex-shrink-0'>🛍️</div>`;
        li.innerHTML = `
          ${thumb}
          <div class='flex-1 space-y-1'>
            <h4 class='text-sm font-medium text-neutral-800'>${p.name}</h4>
            <p class='text-xs text-gray-500'>ID: <span class='font-mono'>${id}</span></p>
            <p class='text-xs text-gray-500'>商家：${merchant}</p>
            <div class='flex items-center justify-between mt-2'>
              <span class='text-primary-dark font-semibold'>${money(line)}</span>
              <div class='flex items-center gap-2'>
                <button class='btn-circle h-8 w-8 text-primary-dark border-primary/30 qty-dec' aria-label='減少數量'>-</button>
                <span class='min-w-[2ch] text-center text-sm font-semibold select-none'>${qty}</span>
                <button class='btn-circle h-8 w-8 text-primary-dark border-primary/30 qty-inc' aria-label='增加數量'>+</button>
                <button class='btn-circle h-8 w-8 text-red-600 border-red-200 remove-item' aria-label='移除商品'>✕</button>
              </div>
            </div>
          </div>`;
        this.$list.appendChild(li);
      });
    });

    const summary = this.getSummary();
    if (this.$subtotal) this.$subtotal.textContent = money(summary.subtotal);
    if (this.$discount) this.$discount.textContent = '-' + money(summary.discount).slice(1);
    if (this.$shipping) this.$shipping.textContent = money(summary.shipping);
    if (this.$total) this.$total.textContent = money(summary.total);
    if (this.$promoInput) this.$promoInput.value = this._promo || '';
    if (this.$promoClear) this.$promoClear.classList.toggle('hidden', !this._promo);
    this._updateBadge();
  }
};

if (typeof window !== 'undefined') window.Cart = Cart;
