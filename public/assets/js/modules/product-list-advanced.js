// Advanced products page (filters + featured toggle + selection highlight)
import { PRODUCT_DATA } from '../data/products-data.js';

const $ = (s,p=document)=>p.querySelector(s);
const $$ = (s,p=document)=>[...p.querySelectorAll(s)];

const categoryNames = {
  all: '全部商品',
  electronics: '3C科技', fashion: '時尚', home: '居家', sports: '運動',
  beauty: '美妝', books: '書籍', toys: '玩具', food: '美食', handmade: '手作'
};

function buildProductMap(groups){
  const map = {}; Object.values(groups).forEach(g => g.items.forEach(i => map[i.id]=i)); return map;
}

function getActiveItems(groups){
  const paramCat = new URLSearchParams(location.search).get('cat') || 'all';
  const titleEl = $('#pageTitle');
  let active = [];
  if (paramCat === 'all') { Object.values(groups).forEach(g => active.push(...g.items)); titleEl.textContent = '全部商品'; }
  else if (groups[paramCat]) {
    active = groups[paramCat].items.slice();
    const name = categoryNames[paramCat] || groups[paramCat].title || paramCat;
    titleEl.textContent = `全部商品 / ${name}`;
  } else { titleEl.textContent = '分類不存在'; }
  return { items: active, cat: paramCat };
}

function unique(list){ return [...new Set(list)].sort(); }

function makeCheck(name, value, group){
  const li = document.createElement('li');
  li.innerHTML = `<label class='flex items-center gap-2 cursor-pointer'><input type='checkbox' class='accent-primary' data-${group}='${value}' /><span>${name}</span></label>`;
  return li;
}

export function renderProducts(items, { target = '#productsGrid' } = {}){
  const grid = typeof target === 'string' ? document.querySelector(target) : target;
  const countEl = $('#resultCount');
  if (!grid) return;
  grid.innerHTML = '';
  items.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card p-3 flex flex-col gap-2 cursor-pointer';
    card.dataset.id = p.id;
    card.innerHTML = `
      <div class='h-32 rounded-xl bg-gradient-pink flex items-center justify-center text-3xl'>🛍️</div>
      <h4 class='text-sm font-medium truncate product-name'>${p.name}</h4>
      <div class='flex items-center justify-between text-xs text-gray-600'>
        <span class='font-semibold text-primary-dark'>$${p.price}</span>
        <span>★ ${p.rating}</span>
      </div>
      <div class='flex items-center justify-between text-[11px] text-gray-500'>
        <span>${p.brand}</span><span>${p.sub}</span>
      </div>
      <div class='flex gap-2 mt-1'>
        <a href='product.html?id=${encodeURIComponent(p.id)}' class='btn-ghost flex-1 text-xs text-center'>查看</a>
        <button data-add='${p.id}' class='btn-primary flex-1 text-xs'>加入購物車</button>
      </div>`;
    grid.appendChild(card);
  });
  if (countEl) countEl.textContent = String(items.length);
}

export function initProductListAdvanced(){
  const groups = PRODUCT_DATA;
  const { items: activeItems, cat } = getActiveItems(groups);
  const productMap = buildProductMap(groups);

  // Cart init
  if (window.Cart) window.Cart.init({ productMap });

  // Build filters
  const brands = unique(activeItems.map(i => i.brand));
  const subs = unique(activeItems.map(i => i.sub));
  const brandFiltersEl = $('#brandFilters');
  const subFiltersEl = $('#subFilters');
  const featuredToggle = $('#featuredOnlyToggle');

  brands.forEach(b => brandFiltersEl.appendChild(makeCheck(b, b, 'brand')));
  subs.forEach(s => subFiltersEl.appendChild(makeCheck(s, s, 'sub')));

  const grid = $('#productsGrid');
  const pageTitle = $('#pageTitle');

  let onlyFeatured = false;
  if (featuredToggle){
    featuredToggle.checked = onlyFeatured;
    featuredToggle.addEventListener('change', () => { onlyFeatured = featuredToggle.checked; applyFilters(); });
  }

  function currentFilters(){
    const brandSelected = $$('input[data-brand]:checked').map(i => i.getAttribute('data-brand'));
    const subSelected = $$('input[data-sub]:checked').map(i => i.getAttribute('data-sub'));
    return { brandSelected, subSelected };
  }

  function applyFilters(){
    const { brandSelected, subSelected } = currentFilters();
    let filtered = activeItems.slice();
    if (onlyFeatured) filtered = filtered.filter(i => i.featured);
    if (brandSelected.length) filtered = filtered.filter(i => brandSelected.includes(i.brand));
    if (subSelected.length) filtered = filtered.filter(i => subSelected.includes(i.sub));
    renderProducts(filtered, { target: grid });
    // update title with count
    const name = cat === 'all' ? '全部商品' : (categoryNames[cat] || groups[cat]?.title || cat);
    const title = cat === 'all' ? `${name}（${filtered.length} 項）` : `全部商品 / ${name}（${filtered.length} 項）`;
    pageTitle.textContent = title;
  }

  brandFiltersEl.addEventListener('change', applyFilters);
  subFiltersEl.addEventListener('change', applyFilters);
  $('#clearFilters').addEventListener('click', () => {
    $$('input[data-brand]:checked').forEach(i => i.checked = false);
    $$('input[data-sub]:checked').forEach(i => i.checked = false);
    applyFilters();
  });

  // initial
  applyFilters();

  // card interactions
  grid.addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card) return;
    if (e.target.matches('button[data-add]')){
      const id = e.target.getAttribute('data-add');
      if (window.Cart) window.Cart.add(id, 1); else alert('加入購物車: ' + id);
      return;
    }
    if (e.target.matches('a[href^="product.html"]')) return; // let link navigate
    card.classList.toggle('ring-2'); card.classList.toggle('ring-primary-dark');
    const nameEl = card.querySelector('.product-name');
    nameEl.classList.toggle('text-primary-dark'); nameEl.classList.toggle('underline');
  });
}

document.addEventListener('DOMContentLoaded', () => initProductListAdvanced());
