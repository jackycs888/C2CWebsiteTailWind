// Home page (ESM)
import { PRODUCT_DATA } from "../data/products-data.js";

const $ = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => [...parent.querySelectorAll(sel)];

const categories = [
	{ id: "all", name: "全部", icon: "🌈" },
	{ id: "electronics", name: "3C科技", icon: "💻" },
	{ id: "fashion", name: "時尚", icon: "👗" },
	{ id: "home", name: "居家", icon: "🛋️" },
	{ id: "sports", name: "運動", icon: "⚽" },
	{ id: "beauty", name: "美妝", icon: "💄" },
	{ id: "books", name: "書籍", icon: "📚" },
	{ id: "toys", name: "玩具", icon: "🧸" },
	{ id: "food", name: "美食", icon: "🍱" },
	{ id: "handmade", name: "手作", icon: "🧵" },
];

const heroSlides = [
	{
		title: "雙11 限時狂歡 ✨",
		subtitle: "全站下殺 5 折起，錯過再等一年！",
		colors: ["#FF67A3", "#FFD166"],
	},
	{
		title: "新手賣家加速計畫 🚀",
		subtitle: "0 成本開店，立即成為賣家。",
		colors: ["#06D6A0", "#118AB2"],
	},
	{
		title: "繽紛生活靈感市集 🎨",
		subtitle: "探索手作與設計師品牌。",
		colors: ["#A78BFA", "#FB8500"],
	},
];

// ========== 分類初始化（圓形清單 + 搜尋下拉） ==========
function initCategories() {
	// 首頁分類捲動列
	const scroller = $("#categoryScroller");
	if (scroller) {
		scroller.innerHTML = "";
		categories.forEach((c) => {
			const item = document.createElement("a");
			item.href = `products.html?cat=${encodeURIComponent(c.id)}`;
			item.className = "shrink-0 w-24 snap-start flex flex-col items-center gap-2 focus:outline-none";
			item.innerHTML = `
				<div class="h-16 w-16 rounded-full bg-white text-2xl grid place-items-center shadow-hover ring-1 ring-black/5">
					<span aria-hidden="true">${c.icon || ""}</span>
				</div>
				<span class="text-xs text-gray-700">${c.name}</span>
			`;
			scroller.appendChild(item);
		});
	}

	// 搜尋列分類下拉
	const toggle = $("#categoryToggle");
	const list = $("#categoryList");
	const selected = $("#selectedCategory");
	if (toggle && list && selected) {
		// 建立選項
		list.innerHTML = "";
		categories.forEach((c) => {
			const li = document.createElement("li");
			li.setAttribute("role", "option");
			li.dataset.id = c.id;
			li.className = "px-3 py-2 flex items-center gap-2 text-sm hover:bg-gray-50 cursor-pointer";
			li.innerHTML = `<span class="text-base">${c.icon || ""}</span><span>${c.name}</span>`;
			list.appendChild(li);
		});

		const open = () => {
			list.classList.remove("hidden");
			toggle.setAttribute("aria-expanded", "true");
		};
		const close = () => {
			list.classList.add("hidden");
			toggle.setAttribute("aria-expanded", "false");
		};
		toggle.addEventListener("click", (e) => {
			e.preventDefault();
			const expanded = toggle.getAttribute("aria-expanded") === "true";
			expanded ? close() : open();
		});
		list.addEventListener("click", (e) => {
			const li = e.target.closest("[role='option']");
			if (!li) return;
			const id = li.dataset.id;
			const cat = categories.find((c) => c.id === id);
			if (cat) selected.textContent = cat.name;
			close();
		});
		document.addEventListener("click", (e) => {
			if (!list.contains(e.target) && !toggle.contains(e.target)) close();
		});
	}
}

// 構建產品映射與群組（供各頁共用，僅在需要時使用）
const productGroups = PRODUCT_DATA;
const productMap = (() => {
	const map = {};
	Object.values(PRODUCT_DATA).forEach((group) => {
		(group.items || []).forEach((item) => {
			map[item.id] = item;
		});
	});
	return map;
})();

// ========== 全域 Header 點擊處理抽出 ==========
let headerClickHandler = null; // 供解除綁定用，避免重複綁定
export function handleGlobalHeaderClick(e) {
	const loginBtn = e.target.closest("#loginOpen");
	const signupBtn = e.target.closest("#signupOpen");
	const memberBtn = e.target.closest("#memberCenter");
	const logoutBtn = e.target.closest("#logoutBtn");
	const becomeSellerBtn = e.target.closest("#becomeSeller");
	const sellerCenterBtn = e.target.closest("#sellerCenter");

	if (loginBtn) {
		e.preventDefault();
		window.location.href = "login.html";
		return;
	}
	if (signupBtn) {
		e.preventDefault();
		window.location.href = "register.html";
		return;
	}
	if (memberBtn) {
		e.preventDefault();
		window.location.href = "member.html";
		return;
	}
	if (logoutBtn) {
		e.preventDefault();
		localStorage.removeItem("isLoggedIn");
		localStorage.removeItem("userRole");
		localStorage.removeItem("C2CUser");
		alert("您已登出");
		updateHeaderByLoginState();
		window.location.href = "index.html";
		return;
	}
	if (becomeSellerBtn) {
		e.preventDefault();
		const userRaw = localStorage.getItem("C2CUser");
		const user = userRaw ? JSON.parse(userRaw) : null;
		if (!user) {
			alert("請先登入後再成為賣家！");
			window.location.href = "login.html";
			return;
		}
		user.role = "seller";
		localStorage.setItem("C2CUser", JSON.stringify(user));
		localStorage.setItem("userRole", "seller");
		alert("您已成功成為賣家！");
		updateHeaderByLoginState();
		window.location.href = "merchant-dashboard.html";
		return;
	}
	if (sellerCenterBtn) {
		e.preventDefault();
		window.location.href = "merchant-dashboard.html";
		return;
	}
	setTimeout(() => updateHeaderByLoginState(), 50);
}

// ========== Hero 初始化（原邏輯保留） ==========
function initHero() {
	const track = $("#heroTrack");
	heroSlides.forEach((s) => {
		const slide = document.createElement("div");
		slide.className = "flex-shrink-0 w-full h-full relative text-white";
		slide.style.background = `linear-gradient(135deg, ${s.colors[0]} 0%, ${s.colors[1]} 100%)`;
		slide.innerHTML = `<div class='absolute inset-0 flex flex-col justify-center px-6 md:px-12 gap-2'>
		  <h2 class='text-2xl md:text-4xl font-extrabold drop-shadow-sm'>${s.title}</h2>
		  <p class='text-sm md:text-lg opacity-90'>${s.subtitle}</p>
		  <a href='#' class='btn-primary w-max mt-2 bg-white text-gray-800 hover:bg-gray-100'>立即搶購</a>
		</div>`;
		track.appendChild(slide);
	});
	let index = 0;
	const update = () => {
		track.style.transform = `translateX(-${index * 100}%)`;
		$$("#heroDots button").forEach((b, i) =>
			b.classList.toggle("bg-white", i === index)
		);
	};

	const dots = $("#heroDots");
	heroSlides.forEach((_, i) => {
		const b = document.createElement("button");
		b.className = "h-3 w-3 rounded-full bg-white/50 border border-white";
		b.addEventListener("click", () => {
			index = i;
			update();
			restart();
		});
		dots.appendChild(b);
	});
	$("#heroPrev").addEventListener("click", () => {
		index = (index - 1 + heroSlides.length) % heroSlides.length;
		update();
		restart();
	});
	$("#heroNext").addEventListener("click", () => {
		index = (index + 1) % heroSlides.length;
		update();
		restart();
	});
	let timer;
	const start = () => {
		timer = setInterval(() => {
			index = (index + 1) % heroSlides.length;
			update();
		}, 5000);
	};
	const restart = () => {
		clearInterval(timer);
		start();
	};
	start();
	update();
}

function renderFeaturedSections() {
	const container = $("#productSections");
	if (!container) return;
	const entries = Object.entries(productGroups).filter(([_, g]) =>
		g.items.some((i) => i.featured)
	);
	entries.forEach(([key, group], idx) => {
		const section = document.createElement("div");
		section.className =
			"space-y-4 rounded-4xl p-6 md:p-8 bg-primary-light/70 backdrop-blur-sm shadow-hover ring-1 ring-primary/20";
		if (idx > 0) section.className += " mt-8 md:mt-10";
		section.innerHTML = `<div class='flex items-center justify-between'>
      <h3 class='text-lg md:text-xl font-bold font-heading text-neutral-800'>${group.title}</h3>
      <a href='products.html?cat=${key}' class='text-primary-dark text-sm hover:underline'>看更多</a>
    </div>`;
		const grid = document.createElement("div");
		grid.className = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4";
		group.items
			.filter((p) => p.featured)
			.forEach((p) => {
				const card = document.createElement("div");
				card.className = "card group";
				card.innerHTML = `<div class='card-media overflow-hidden'>
          <div class='absolute inset-0 flex items-center justify-center text-4xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3'>🛍️</div>
          <button aria-label='加入收藏' class='absolute top-2 right-2 btn-circle h-8 w-8 bg-white/80 backdrop-blur text-pink-600 hover:text-pink-800'>❤</button>
        </div>
        <div class='p-3 flex flex-col gap-2'>
          <h4 class='card-title transition-colors group-hover:text-primary-dark group-hover:underline decoration-primary/40'>${
						p.name
					}</h4>
          <div class='flex items-center justify-between'>
            <span class='card-price'>$${p.price}</span>
            <span class='text-xs text-yellow-600'>★ ${p.rating}</span>
          </div>
          <div class='flex gap-2'>
            <a href='product.html?id=${encodeURIComponent(
							p.id
						)}' class='btn-ghost flex-1 text-xs text-center'>查看</a>
            <button data-id='${
							p.id
						}' class='btn-primary flex-1 text-sm add-cart'>加入購物車</button>
          </div>
        </div>`;
				grid.appendChild(card);
			});
		section.appendChild(grid);
		container.appendChild(section);
	});
}

// ========== 全域函式：根據登入狀態更新 Header ==========
function updateHeaderByLoginState() {
	const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
	const role = localStorage.getItem("userRole") || "buyer";
	const userData = localStorage.getItem("C2CUser");
	const user = userData ? JSON.parse(userData) : null;

	// ✅ 嘗試抓取所有可能存在的按鈕（某些頁面可能沒有）
	const loginBtn = document.querySelector("#loginOpen");
	const signupBtn = document.querySelector("#signupOpen");
	const memberBtn = document.querySelector("#memberCenter");
	const logoutBtn = document.querySelector("#logoutBtn");
	const becomeSellerBtn = document.querySelector("#becomeSeller");
	const sellerCenterBtn = document.querySelector("#sellerCenter");

	// 沒找到元素就不執行（避免報錯）
	if (
		!loginBtn &&
		!signupBtn &&
		!memberBtn &&
		!logoutBtn &&
		!becomeSellerBtn &&
		!sellerCenterBtn
	) {
		console.log("Minimal header detected — 只更新登入狀態，不改變按鈕顯示。");
		return;
	}

	if (!isLoggedIn) {
		// 🚫 未登入：顯示登入/註冊，隱藏其他
		loginBtn.classList.remove("hidden");
		signupBtn.classList.remove("hidden");
		memberBtn.classList.add("hidden");
		logoutBtn.classList.add("hidden");
		becomeSellerBtn?.classList.add("hidden");
		sellerCenterBtn?.classList.add("hidden");
		return;
	}

	// ✅ 已登入
	loginBtn.classList.add("hidden");
	signupBtn.classList.add("hidden");
	memberBtn.classList.remove("hidden");
	logoutBtn.classList.remove("hidden");

	// 🎯 根據角色切換顯示
	if (role === "buyer") {
		becomeSellerBtn?.classList.remove("hidden");
		sellerCenterBtn?.classList.add("hidden");
	} else if (role === "seller") {
		becomeSellerBtn?.classList.add("hidden");
		sellerCenterBtn?.classList.remove("hidden");
	}
}

// ========== 主初始化 ==========
export function initApp() {
	// 分類（若相關 DOM 存在則初始化）
	initCategories();

	// 只有首頁才初始化 Hero 與精選區塊（避免在其他頁報錯）
	if (document.querySelector("#heroTrack")) {
		initHero();
	}
	if (document.querySelector("#productSections")) {
		renderFeaturedSections();
	}

	// 初始化購物車
	if (window.Cart) window.Cart.init({ productMap });

	// 更新年份
	const yearEl = document.querySelector("#year");
	if (yearEl) yearEl.textContent = new Date().getFullYear();

	// 初始化 Header 狀態
	updateHeaderByLoginState();

	// 綁定 Header 點擊（先移除舊的，避免重複）
	if (headerClickHandler) {
		document.removeEventListener("click", headerClickHandler);
	}
	headerClickHandler = handleGlobalHeaderClick;
	document.addEventListener("click", headerClickHandler);
}

// ========== 安全初始化 ==========
document.addEventListener("DOMContentLoaded", () => {
	try {
		initApp();
		updateHeaderByLoginState();

		// 確保 header 更新完成後再綁定事件
		setTimeout(() => {
			const sellerCenter = document.getElementById("sellerCenter");
			if (sellerCenter) {
				sellerCenter.addEventListener("click", (e) => {
					// 🔒 第一行立即阻止所有預設與冒泡
					e.preventDefault();
					e.stopImmediatePropagation();

					const userData = localStorage.getItem("C2CUser");
					const user = userData ? JSON.parse(userData) : null;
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

					// ✅ 驗證通過才導頁
					window.location.href = "merchant-dashboard.html";
				});
			}
		}, 50); // 50ms 的延遲可確保 header 更新完畢
	} catch (err) {
		console.error("InitApp Error:", err);
	}
});
