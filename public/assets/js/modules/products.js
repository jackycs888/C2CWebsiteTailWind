// ESM example for products page rendering
// Usage in HTML: <script type="module" src="assets/js/modules/products.js"></script>
import { getCatalog, withLoading } from '../api.js';

export function renderProducts(products, { target = '#productsGrid' } = {}) {
  const grid = typeof target === 'string' ? document.querySelector(target) : target;
  if (!grid) return;
  grid.innerHTML = '';
  products.forEach(p => {
    const img = `https://picsum.photos/seed/${encodeURIComponent(p.id)}-card/320/320`;
    const card = document.createElement('article');
    card.className = 'card p-3 hover:shadow-hover transition flex flex-col';
    card.innerHTML = `
      <a href="product.html?id=${encodeURIComponent(p.id)}" class="block rounded-xl overflow-hidden bg-gray-100 aspect-square">
        <img src="${img}" alt="${p.name || '商品'}" class="w-full h-full object-cover" loading="lazy" />
      </a>
      <h3 class="mt-2 text-sm font-medium line-clamp-2">${p.name || '商品 ' + p.id}</h3>
      <div class="mt-1 text-primary-dark font-bold">$${p.price || 0}</div>
      <div class="mt-2 flex gap-2">
        <button class="btn-ghost text-sm add-cart" data-id="${p.id}">加入購物車</button>
        <a class="btn-primary text-sm" href="product.html?id=${encodeURIComponent(p.id)}">查看</a>
      </div>`;
    grid.appendChild(card);
  });
}

export async function initProductsPage() {
  const target = document.querySelector('#productsGrid');
  if (!target) return;
  await withLoading(target, async () => {
    const items = await getCatalog();
    renderProducts(items, { target });
  });

  // Optional: init cart resolver with a simple map
  if (window.Cart) {
    const items = await getCatalog();
    const map = Object.fromEntries(items.map(p => [p.id, { id: p.id, name: p.name, price: p.price }]));
    window.Cart.init({ productMap: map });
  }
}

// auto-run
document.addEventListener('DOMContentLoaded', () => initProductsPage());
