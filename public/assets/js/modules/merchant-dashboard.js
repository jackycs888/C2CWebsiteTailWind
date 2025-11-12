// Placeholder ESM for future merchant/admin view
// Usage: <script type="module" src="assets/js/modules/merchant-dashboard.js"></script>
// ========= 🔐 登入與角色檢查 =========
import { getCatalog, withLoading } from '../api.js';

document.addEventListener("DOMContentLoaded", () => {
  try {
    const user = JSON.parse(localStorage.getItem("C2CUser"));
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

    if (!isLoggedIn || !user) {
      alert("請先登入賣家帳號");
      window.location.href = "login.html";
      return;
    }

    if (user.role !== "seller") {
      alert("此頁僅限賣家使用");
      window.location.href = "index.html";
      return;
    }

    initMerchantDashboard();
  } catch (err) {
    console.error("驗證錯誤：", err);
    window.location.href = "login.html";
  }
});


// ---- Local mock DB (per merchant) ----
const STORAGE_MERCHANT_DB = 'c2c_merchant_db'; // { merchantId: [ {id,name,price,...} ] }
const STORAGE_CATALOG = 'c2c_cart_catalog';    // checkout baseline (id -> {id,name,price,img,merchant})

const $ = (s,p=document)=>p.querySelector(s);

function currentMerchant() {
  try {
    const user = JSON.parse(localStorage.getItem('C2CUser'));
    if (user?.email) return { id: user.email, name: user.email.split('@')[0] };
  } catch(_) {}
  // fallback demo merchant
  return { id: 'seller-demo', name: '示範商家' };
}

function readDB() { try { return JSON.parse(localStorage.getItem(STORAGE_MERCHANT_DB)) || {}; } catch(_) { return {}; } }
function saveDB(db) { try { localStorage.setItem(STORAGE_MERCHANT_DB, JSON.stringify(db)); } catch(_) {} }

// derive pseudo merchant from id prefix for baseline products (not added locally)
function deriveMerchantFromId(id='') {
  const pref = id.slice(0,2).toLowerCase();
  if (pref.startsWith('e')) return 'm-electronics';
  if (pref.startsWith('f')) return 'm-fashion';
  if (pref === 'bk') return 'm-books';
  if (pref.startsWith('b')) return 'm-beauty';
  if (pref.startsWith('hm')) return 'm-handmade';
  if (pref.startsWith('sp')) return 'm-sports';
  if (pref.startsWith('to')) return 'm-toys';
  if (pref.startsWith('fd')) return 'm-food';
  if (pref.startsWith('ho')) return 'm-home';
  return 'm-market';
}

function listLocalProducts() {
  const db = readDB();
  return Object.entries(db).flatMap(([merchantId, items]) => (items||[]).map(p => ({ ...p, merchant: merchantId })) );
}

function addLocalProduct(p, merchantId) {
  const db = readDB();
  const list = db[merchantId] || (db[merchantId] = []);
  list.unshift({ id: p.id, name: p.name, price: p.price, brand: p.brand||'自有品牌', sub: p.sub||'一般' });
  saveDB(db);
  // Sync to catalog for cart/checkout usage
  try {
    const cat = JSON.parse(localStorage.getItem(STORAGE_CATALOG) || '{}');
    cat[p.id] = { id: p.id, name: p.name, price: p.price, merchant: merchantId };
    localStorage.setItem(STORAGE_CATALOG, JSON.stringify(cat));
  } catch(_) {}
}

function removeLocalProduct(id, merchantId) {
  const db = readDB();
  if (!db[merchantId]) return;
  db[merchantId] = db[merchantId].filter(p => p.id !== id);
  saveDB(db);
}

// ---- Rendering ----
export function renderMerchantTable(products, { target = '#merchantTableBody' } = {}) {
  const tbody = typeof target === 'string' ? document.querySelector(target) : target;
  if (!tbody) return;
  tbody.innerHTML = '';
  products.forEach(p => {
    const merchant = p.merchant || deriveMerchantFromId(p.id);
    const tr = document.createElement('tr');
    tr.className = 'border-b last:border-0';
    tr.innerHTML = `
      <td class="px-3 py-2 font-mono text-xs text-gray-500">${p.id}</td>
      <td class="px-3 py-2">${p.name || ''}</td>
      <td class="px-3 py-2 text-right">$${p.price || 0}</td>
      <td class="px-3 py-2"><span class="inline-flex px-2 py-0.5 rounded-full bg-gray-100 text-xs">${merchant}</span></td>
      <td class="px-3 py-2 text-right">
        <button class="btn-ghost text-xs mr-2" data-action="edit" data-id="${p.id}">編輯</button>
        <button class="btn-ghost text-xs text-red-600" data-action="delete" data-id="${p.id}">下架</button>
      </td>`;
    tbody.appendChild(tr);
  });

  // one-time event binding per render: delete only local products
  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="delete"]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const { id: merchantId } = currentMerchant();
    removeLocalProduct(id, merchantId);
    initMerchantDashboard();
  }, { once: true });
}

function renderMerchantCards(products) {
  const grid = $('#merchantCardGrid');
  if (!grid) return;
  grid.innerHTML = '';
  products.forEach(p => {
    const merchant = p.merchant || deriveMerchantFromId(p.id);
    const card = document.createElement('div');
    card.className = 'card p-3 flex flex-col gap-3';
    const img = `<div class='aspect-square w-full rounded-xl bg-gradient-pink grid place-items-center text-white text-lg font-bold'>${(p.name||'品').slice(0,1)}</div>`;
    card.innerHTML = `
      ${img}
      <div class='space-y-1 flex-1'>
        <h4 class='text-sm font-semibold line-clamp-2'>${p.name || ''}</h4>
        <p class='text-xs text-gray-500'>${merchant}</p>
        <p class='text-primary-dark font-bold'>${p.price ? '$' + p.price : '—'}</p>
      </div>
      <button class='btn-primary text-sm add-cart' data-id='${p.id}'>加入購物車</button>`;
    grid.appendChild(card);
  });
}

export async function initMerchantDashboard() {
  const tbody = document.querySelector('#merchantTableBody');
  if (!tbody) return;
  const { id: merchantId, name } = currentMerchant();
  $('#merchantName')?.textContent = name;
  $('#merchantId')?.textContent = merchantId;

  await withLoading(tbody, async () => {
    const baseline = await getCatalog(); // remote/static
    const locals = listLocalProducts();
    // merge: baseline then local override
    const map = new Map();
    baseline.forEach(p => map.set(p.id, { ...p, merchant: deriveMerchantFromId(p.id) }));
    locals.forEach(p => map.set(p.id, p));
    const merged = [...map.values()];
    renderMerchantTable(merged, { target: tbody });
    renderMerchantCards(merged.filter(p => p.merchant === merchantId));
    // stats
    const ownCount = merged.filter(p => p.merchant === merchantId).length;
    $('#statCount')?.textContent = String(ownCount);
    $('#statNew')?.textContent = String(locals.filter(p => p.merchant === merchantId).length);
  });

  // quick add
  const form = $('#quickAddForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const nameVal = String(fd.get('name')||'').trim();
    const priceVal = Number(fd.get('price')||0);
    if (!nameVal || !(priceVal >= 0)) return;
    // generate id per merchant
    const prefix = merchantId.replace(/[^a-z0-9]/gi,'').slice(0,6) || 'md';
    const id = `${prefix}-${Date.now().toString(36)}`;
    addLocalProduct({ id, name: nameVal, price: priceVal }, merchantId);
    form.reset();
    initMerchantDashboard();
  }, { once: true });
}


