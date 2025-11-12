// Simple API wrapper (ES Module)
// Switch between local JSON and future backend by changing API_BASE.
// Usage: import { getCatalog, getProductById, API_BASE, setApiBase } from './api.js'

export let API_BASE = '';
export function setApiBase(base) { API_BASE = base || ''; }

const LOCAL_CATALOG_URL = 'assets/data/catalog.json';

async function fetchJson(url, { cache = 'no-store' } = {}) {
  const res = await fetch(url, { headers: { 'Accept': 'application/json' }, cache });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

export async function getCatalog() {
  // If API_BASE provided, try backend; else fall back to local catalog
  if (API_BASE) {
    try { return await fetchJson(`${API_BASE}/catalog`); } catch (e) {}
  }
  // local fallback: catalog is an object id -> { id, name, price }
  const obj = await fetchJson(LOCAL_CATALOG_URL).catch(() => ({}));
  // normalize to array
  return Object.values(obj);
}

export async function getProductById(id) {
  if (!id) throw new Error('missing id');
  if (API_BASE) {
    try { return await fetchJson(`${API_BASE}/products/${encodeURIComponent(id)}`); } catch (e) {}
  }
  // Fallback: try local catalog, or synthesize a placeholder
  try {
    const obj = await fetchJson(LOCAL_CATALOG_URL);
    if (obj && obj[id]) return obj[id];
  } catch (e) {}
  // Synthesized demo product
  const price = 300 + (id.length * 37) % 1200;
  return { id, name: `商品 ${id}`, price };
}

// Tiny loading helper
export function withLoading(targetEl, fn) {
  const el = typeof targetEl === 'string' ? document.querySelector(targetEl) : targetEl;
  if (!el) return fn();
  const prev = el.innerHTML;
  el.innerHTML = `<div class="w-full py-8 text-center text-sm text-gray-500">Loading...</div>`;
  return (async () => {
    try { const v = await fn(); return v; }
    finally { el.innerHTML = prev; }
  })();
}
