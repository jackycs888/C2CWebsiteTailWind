// member-dashboard.js
// 會員中心頁專屬初始化：登入驗證、個人資訊、登出與訂單清單渲染

const qs = (sel, parent = document) => parent.querySelector(sel);
const qsa = (sel, parent = document) => [...parent.querySelectorAll(sel)];

function guardAuth() {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userRaw = localStorage.getItem("C2CUser");
  const user = userRaw ? JSON.parse(userRaw) : null;
  if (!isLoggedIn || !user) {
    alert("請先登入後再訪問會員中心");
    window.location.href = "login.html";
    return null;
  }
  return user;
}

function renderUserBlock(user) {
  const emailEl = qs("#memberEmail");
  if (emailEl) emailEl.textContent = user?.email || "-";
}

function bindLogout() {
  const btn = qs("#logoutNow");
  if (!btn) return;
  btn.addEventListener("click", () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("C2CUser");
    alert("您已登出");
    window.location.href = "index.html";
  });
}

// 假資料：示意訂單
function getMockOrders() {
  return [
    { id: "A0001", status: "processing", title: "手作帆布袋", merchant: "彩布工坊", total: 480, date: "2024-11-02" },
    { id: "A0002", status: "shipped", title: "復古藍牙喇叭", merchant: "音浪設計", total: 1290, date: "2024-11-05" },
    { id: "A0003", status: "completed", title: "有機咖啡豆 1kg", merchant: "小樹咖啡", total: 750, date: "2024-11-07" },
    { id: "A0004", status: "processing", title: "插畫週邊貼紙組", merchant: "貓貓插畫屋", total: 199, date: "2024-11-10" },
  ];
}

function renderOrders(filter = "all") {
  const list = qs("#ordersList");
  if (!list) return;
  const data = getMockOrders();
  const filtered = filter === "all" ? data : data.filter((o) => o.status === filter);
  if (filtered.length === 0) {
    list.innerHTML = `<div class="p-6 text-sm text-gray-600">目前沒有符合條件的訂單。</div>`;
    return;
  }
  list.innerHTML = filtered
    .map(
      (o) => `
      <div class="card p-4 md:p-6 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-600">訂單編號：<span class="font-mono">${o.id}</span></div>
          <span class="badge">${labelByStatus(o.status)}</span>
        </div>
        <div class="flex items-start justify-between gap-3">
          <div class="flex-1">
            <div class="font-semibold">${o.title}</div>
            <div class="text-sm text-gray-600">商家：${o.merchant}</div>
            <div class="text-sm text-gray-600">日期：${o.date}</div>
          </div>
          <div class="text-right">
            <div class="text-primary-dark font-bold">$${o.total}</div>
            <a href="#" class="btn-ghost text-sm mt-2 inline-flex">查看詳情</a>
          </div>
        </div>
      </div>`
    )
    .join("");
}

function labelByStatus(s) {
  switch (s) {
    case "processing":
      return "處理中";
    case "shipped":
      return "已出貨";
    case "completed":
      return "已完成";
    default:
      return "全部";
  }
}

function bindNav() {
  const navLinks = qsa("[data-section]", qs("#memberSidebar"));
  const sections = qsa("[data-pane]");
  const activate = (key) => {
    navLinks.forEach((a) => {
      const active = a.dataset.section === key;
      a.classList.toggle("bg-gray-50", active);
      a.classList.toggle("ring-1", active);
      a.classList.toggle("ring-primary/20", active);
    });
    sections.forEach((pane) => {
      pane.classList.toggle("hidden", pane.dataset.pane !== key);
    });
    if (key === "orders") renderOrders(currentFilter);
  };

  navLinks.forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      activate(a.dataset.section);
    });
  });

  // 預設顯示訂單
  activate("orders");
}

let currentFilter = "all";
function bindOrderTabs() {
  const tabs = qsa("[data-filter]", qs("#orderTabs"));
  tabs.forEach((t) => {
    t.addEventListener("click", (e) => {
      e.preventDefault();
      currentFilter = t.dataset.filter;
      tabs.forEach((x) => {
        const active = x === t;
        x.classList.toggle("bg-primary", active);
        x.classList.toggle("text-white", active);
        x.classList.toggle("ring-1", !active);
        x.classList.toggle("ring-primary/20", !active);
      });
      renderOrders(currentFilter);
    });
  });

  // 預設選取「全部」
  const allTab = tabs.find((t) => t.dataset.filter === "all");
  if (allTab) {
    allTab.classList.add("bg-primary", "text-white");
    allTab.classList.remove("ring-1");
    allTab.classList.remove("ring-primary/20");
  }
}

function updateYear() {
  const y = qs("#memberYear");
  if (y) y.textContent = new Date().getFullYear();
}

export function initMemberDashboard() {
  const user = guardAuth();
  if (!user) return;
  renderUserBlock(user);
  bindLogout();
  bindNav();
  bindOrderTabs();
  updateYear();
}

document.addEventListener("DOMContentLoaded", () => {
  try {
    initMemberDashboard();
  } catch (err) {
    console.error("initMemberDashboard error", err);
  }
});
