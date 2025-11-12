import { getProductById } from './api.js';
import { buildUnifiedDescription } from "./modules/product-description.js";

const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

export async function loadAndRenderProduct() {
	const params = new URLSearchParams(location.search);
	const id = params.get("id") || "unknown";
	const base = {
		id,
		name: "未知商品",
		price: 0,
		brand: "品牌",
		sub: "一般",
		rating: "4.5",
	};
	// Loading states
	const nameEl = $("#pName");
	const priceEl = $("#pPrice");
	nameEl.textContent = "載入中…";
	priceEl.textContent = "";

	const product = Object.assign(base, await getProductById(id));

	// Build images by picsum seed（調整尺寸以避免版面受大圖影響）
	const seeds = Array.from({ length: 5 }).map(
		(_, i) => `${product.id}-${i + 1}`
	);
	const THUMB_SIZE = 120; // 縮圖（頁面與燈箱側欄）
	const MAIN_SIZE = 420; // 詳情頁主圖（再次縮小）
	const LIGHTBOX_SIZE = 600; // 燈箱主圖（更小，搭配 50% 視窗）
	const urlFor = (index, size) =>
		`https://picsum.photos/seed/${encodeURIComponent(
			seeds[index]
		)}/${size}/${size}`;

	// Render basic info
	$("#pName").textContent = product.name;
	$("#pPrice").textContent = `$${product.price}`;
	$("#pBrand").textContent = product.brand || "";
	$("#pSub").textContent = product.sub || "";
	$("#pRating").textContent = product.rating || "4.5";

	// Render unified fake description for all products (to be replaced by backend later)
	const descHost = $("#pDesc");
	if (descHost) {
		descHost.innerHTML = buildUnifiedDescription(product);
	}

	const mainImage = $("#mainImage");
	const thumbs = $("#thumbs");
	let current = 0;
	function setMain(idx) {
		current = idx;
		mainImage.src = urlFor(idx, MAIN_SIZE);
		mainImage.loading = "eager";
		mainImage.decoding = "async";
	}
	setMain(0);
	seeds.forEach((_, i) => {
		const src = urlFor(i, THUMB_SIZE);
		const b = document.createElement("button");
		b.type = "button";
		b.className =
			"h-16 w-16 rounded-xl overflow-hidden border border-gray-200 shadow-card flex-shrink-0 hover:ring-2 hover:ring-primary transition";
		b.innerHTML = `<img src='${src}' alt='thumb ${
			i + 1
		}' width='${THUMB_SIZE}' height='${THUMB_SIZE}' loading='lazy' class='w-full h-full object-cover'/>`;
		b.addEventListener("click", () => setMain(i));
		thumbs.appendChild(b);
	});

	// Lightbox（主圖 + 右側縮圖 + 左右箭頭）
	const lightbox = $("#lightbox");
	const lightboxImg = $("#lightboxImg");
	const lbThumbs = $("#lbThumbs");
	const lbPrev = $("#lbPrev");
	const lbNext = $("#lbNext");

	function openLightbox() {
		lightboxImg.src = urlFor(current, LIGHTBOX_SIZE);
		lightboxImg.loading = "eager";
		lightboxImg.decoding = "async";
		renderLbThumbs();
		lightbox.classList.remove("hidden");
	}
	function closeLightbox() {
		lightbox.classList.add("hidden");
	}
	function prevImg() {
		current = (current - 1 + seeds.length) % seeds.length;
		updateLightbox();
	}
	function nextImg() {
		current = (current + 1) % seeds.length;
		updateLightbox();
	}
	function updateLightbox() {
		lightboxImg.src = urlFor(current, LIGHTBOX_SIZE);
		highlightLbActive();
	}

	function renderLbThumbs() {
		lbThumbs.innerHTML = "";
		seeds.forEach((_, i) => {
			const src = urlFor(i, THUMB_SIZE);
			const w = document.createElement("button");
			w.type = "button";
			w.className =
				"mb-2 block w-full aspect-square rounded-xl overflow-hidden border border-gray-200";
			w.innerHTML = `<img src='${src}' class='w-full h-full object-cover' alt='thumb ${
				i + 1
			}' width='${THUMB_SIZE}' height='${THUMB_SIZE}' loading='lazy' />`;
			w.addEventListener("click", () => {
				current = i;
				updateLightbox();
			});
			lbThumbs.appendChild(w);
		});
		highlightLbActive();
	}
	function highlightLbActive() {
		[...lbThumbs.children].forEach((c, idx) => {
			c.classList.remove("ring-2", "ring-primary", "border-primary");
			if (idx === current) {
				c.classList.add("ring-2", "ring-primary", "border-primary");
			}
		});
	}

	$("#mainImageWrap").addEventListener("click", openLightbox);
	lbPrev?.addEventListener("click", prevImg);
	lbNext?.addEventListener("click", nextImg);
	document.addEventListener("click", (e) => {
		if (e.target.dataset.close === "lightbox") closeLightbox();
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") closeLightbox();
		if (!lightbox.classList.contains("hidden")) {
			if (e.key === "ArrowLeft") prevImg();
			if (e.key === "ArrowRight") nextImg();
		}
	});

	// Specs and shipping options (demo)
	const specOpts = ["基本款", "進階款", "旗艦款"];
	const shipOpts = ["宅配", "超商取貨"];
	const specWrap = $("#specWrap");
	const shipWrap = $("#shipWrap");
	function makeChoice(name, group) {
		const label = document.createElement("label");
		label.className =
			"px-3 py-1 rounded-lg border bg-white cursor-pointer select-none";
		label.innerHTML = `<input type='radio' name='${group}' value='${name}' class='hidden'><span>${name}</span>`;
		label.addEventListener("click", () => {
			$$(`input[name='${group}']`).forEach((i) =>
				i.parentElement.classList.remove("ring-2", "ring-primary")
			);
			label.classList.add("ring-2", "ring-primary");
		});
		return label;
	}
	specOpts.forEach((n) => specWrap.appendChild(makeChoice(n, "spec")));
	shipOpts.forEach((n) => shipWrap.appendChild(makeChoice(n, "ship")));

	// Init cart if available
	if (window.Cart) {
		const map = {};
		map[product.id] = {
			id: product.id,
			name: product.name,
			price: product.price,
		};
		window.Cart.init({ productMap: map });
	}

	$("#addToCart").addEventListener("click", () => {
		if (window.Cart) {
			window.Cart.add(product.id, 1);
			window.Cart.open();
		} else alert("已加入購物車");
	});
	$("#buyNow").addEventListener("click", () => {
		if (window.Cart) {
			window.Cart.add(product.id, 1);
			window.location.href = "checkout.html";
		} else window.location.href = "checkout.html";
	});
}

// Bootstrap automatically
document.addEventListener('DOMContentLoaded', () => { loadAndRenderProduct(); });
