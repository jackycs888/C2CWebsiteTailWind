// Checkout page ESM version (supports merchant filtering via ?merchant=...)
const STORAGE_KEY = 'c2c_cart';
const STORAGE_PROMO = 'c2c_cart_promo';
const STORAGE_CATALOG = 'c2c_cart_catalog';
const $ = (s,p=document)=>p.querySelector(s);
const money = n => '$' + (n||0).toLocaleString();
const getQuery = (k) => new URLSearchParams(location.search).get(k);

// Heuristic to infer merchant when catalog lacks it
function deriveMerchantFromId(id=''){
  const pref2 = id.slice(0,2).toLowerCase();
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

function readLS(key, fallback){
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch(e){ return fallback; }
}

function getPromo(){ try { return localStorage.getItem(STORAGE_PROMO); } catch(e){ return null; } }

function calc(subtotal, promo){
  const up = (promo||'').toUpperCase();
  let discount = 0;
  if (up === 'PINK100') discount = subtotal >= 500 ? 100 : 0;
  else if (up === 'OFF10') discount = Math.round(subtotal * 0.10);
  const afterDiscount = subtotal - discount;
  let shipping = 60;
  if (afterDiscount >= 1000 || up === 'FREESHIP') shipping = 0;
  const total = Math.max(0, afterDiscount + shipping);
  return { discount, shipping, total };
}

function resolverFactory(catalog){
  return function(id){
    if (catalog[id]) return catalog[id];
    return { id, name: '商品 ' + id, price: 0 };
  };
}

function render(listEl, entries, catalog){
  listEl.innerHTML = '';
  if (!entries.length){
    listEl.innerHTML = '<li class="text-sm text-gray-500">購物車為空，<a class="text-primary-dark underline" href="/">回去逛逛</a></li>';
    return { subtotal:0 }; }
  const resolve = resolverFactory(catalog);
  let subtotal = 0;
  entries.forEach(([id, qty]) => {
    const p = resolve(id); const line = (p.price||0) * qty; subtotal += line;
    const li = document.createElement('li');
    li.className = 'card p-3 flex items-center gap-4';
    const thumb = p.img ? `<img src='${p.img}' alt='${p.name}' class='w-16 h-16 rounded-xl object-cover border border-white shadow-card'/>` : `<div class='w-16 h-16 rounded-xl bg-gradient-pink flex items-center justify-center text-xl'>🛍️</div>`;
    li.innerHTML = `${thumb}
      <div class='flex-1'>
        <h4 class='text-sm font-medium text-neutral-800'>${p.name}</h4>
        <p class='text-xs text-gray-500'>ID: <span class='font-mono'>${id}</span></p>
        <p class='text-xs text-gray-600'>數量：${qty}</p>
      </div>
      <span class='font-semibold text-primary-dark'>${money(line)}</span>`;
    listEl.appendChild(li);
  });
  return { subtotal };
}

export function initCheckout(){
  const raw = readLS(STORAGE_KEY, {});
  const promo = getPromo();
  const catalogLocal = readLS(STORAGE_CATALOG, {});
  const list = $('#checkoutList');
  const merchantFilter = getQuery('merchant');

  const allEntries = Object.entries(raw);
  const getMerchant = (id) => (catalogLocal[id]?.merchant) || deriveMerchantFromId(id);
  const entries = merchantFilter ? allEntries.filter(([id]) => getMerchant(id) === merchantFilter) : allEntries;

  // merchant note banner (lightweight, no HTML change required)
  if (merchantFilter && list) {
    const note = document.createElement('li');
    note.className = 'text-xs text-gray-700 bg-yellow-50 border border-yellow-200 rounded px-3 py-2 mb-2';
    note.textContent = `僅結帳商家：${merchantFilter}`;
    list.appendChild(note);
  }

  const { subtotal } = render(list, entries, catalogLocal);
  const { discount, shipping, total } = calc(subtotal, promo);
  $('#sumSubtotal').textContent = money(subtotal);
  $('#sumDiscount').textContent = '-' + money(discount).slice(1);
  $('#sumShipping').textContent = money(shipping);
  $('#sumTotal').textContent = money(total);

  // remote baseline merge if needed
  const needsRemote = entries.some(([id]) => !catalogLocal[id]);
  if (needsRemote){
    fetch('assets/data/catalog.json', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : {})
      .then(remote => {
        const merged = Object.assign({}, remote, catalogLocal);
        const { subtotal: s2 } = render(list, entries, merged);
        const { discount: d2, shipping: sh2, total: t2 } = calc(s2, promo);
        $('#sumSubtotal').textContent = money(s2);
        $('#sumDiscount').textContent = '-' + money(d2).slice(1);
        $('#sumShipping').textContent = money(sh2);
        $('#sumTotal').textContent = money(t2);
      })
      .catch(() => {});
  }

  $('#placeOrder').addEventListener('click', () => {
    if (!entries.length) return;
    const orderId = 'ORD' + Date.now();
    if (merchantFilter){
      // Partial clear: keep other merchants' items
      const keep = Object.fromEntries(allEntries.filter(([id]) => {
        const m = (catalogLocal[id]?.merchant) || deriveMerchantFromId(id);
        return m !== merchantFilter;
      }));
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(keep)); } catch(e) {}
    } else {
      try { localStorage.removeItem(STORAGE_KEY); } catch(e) {}
    }
    alert(`訂單已建立: ${orderId}`);
    window.location.href = 'index.html';
  });
}

document.addEventListener('DOMContentLoaded', () => initCheckout());
