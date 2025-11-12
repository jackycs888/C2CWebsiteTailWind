# C2C 彩市集網站（首頁 + 商品列表 + 購物車/結帳 + 商家後台）

使用 Node.js + Express + Tailwind CSS 打造的 C2C 店商網站原型，前端已全面採用 ES Modules（ESM）架構，包含：
- 首頁（Hero、分類圓形按鈕、精選商品）
- 商品列表頁（依分類、品牌、子分類篩選；可切換只看精選；卡片選取高亮）
- 共用購物車模組（跨頁使用、折扣碼、免運門檻、Toast）
- 結帳頁（從 localStorage 讀取購物車，必要時合併遠端目錄價目）
- 商家後台（Merchant Dashboard，示範用，支援快速新增）

已套用粉色主題（字體、色票、陰影、動畫、RWD 斷點），路徑為相對路徑，支援以 `http-server` 直接起站驗證分類跳轉。

## 功能總覽
- Header：Logo、搜尋（含分類下拉）、登入/註冊 Modal、成為賣家、購物車徽章。
- Hero 輪播：自動輪播、左右切換、指示點。
- 分類圓形按鈕：點擊導向 `products.html?cat=<分類>`（相對路徑）。
- 首頁精選區塊：由管理者在資料中標記 `featured`，僅顯示精選商品，並提供「看更多」連到該分類頁。
- 商品列表頁：
  - 依 URL 參數 `cat` 顯示對應分類（或全部）。
  - 左側篩選（品牌、子分類），分類頁預設「全勾選」。
  - 「只看精選」切換（分類頁預設開啟、全部頁預設關閉）。
  - 點卡片可切換選取狀態（名稱高亮 + 下劃線），卡片內「加入購物車」整合 cart 模組。
- 購物車（跨頁）：
  - 數量增減、移除、清空/儲存、折扣碼（PINK100/OFF10/FREESHIP）、運費（滿 1000 免運或 FREESHIP）。
  - Toast 通知（可取消上一步加入）。
  - 前往結帳（`checkout.html`）。
- 結帳頁：
  - 從 localStorage 讀取購物車與本地目錄，必要時 fetch `assets/data/catalog.json` 合併補價。
  - 顯示小計/折扣/運費/總計，建立訂單後回首頁。

## 專案結構
```
C2CWebsite/
  package.json
  server.js                # Express（可選）
  src/
    input.css              # Tailwind 來源
  public/
    index.html             # 首頁
    products.html          # 商品列表頁（使用進階篩選模組）
    product.html           # 商品詳情頁（燈箱、圖廊）
    checkout.html          # 結帳頁
    merchant-dashboard.html# 商家後台（示範）
    assets/
      css/
        styles.css         # Tailwind 編譯輸出
      js/
        api.js             # 簡易 API 包裝器（可切換後端/本地 JSON）
        cart.js            # 共用購物車模組（ESM + 保留 window.Cart）
        product-detail.js  # 商品詳情頁（ESM，燈箱 50% 視窗）
        data/
          products-data.js # 商品資料（ESM，集中、含 featured，啟動時補滿每類 30 筆）
        modules/
          app.js                   # 首頁互動（Hero/分類/精選渲染）
          product-list-advanced.js # 商品列表頁（進階版：品牌/子分類/精選切換/選取高亮）
          checkout.js              # 結帳頁邏輯（合併遠端 baseline）
          merchant-dashboard.js    # 商家後台（示範表格）
      data/
        catalog.json       # 價格目錄（後備 baseline）
```

## 安裝與開發（Windows PowerShell）
需 Node.js ≥ 18。

安裝相依：
```powershell
npm install
```

同時啟動 Tailwind 編譯與 Express（選用）：
```powershell
npm run dev
# 瀏覽 http://localhost:3000
```

只建置 CSS：
```powershell
npm run build:css
```

正式啟動 Express：
```powershell
npm start
```

## 以 http-server 起站（建議用來驗證分類跳轉）
本專案已將路徑調整為相對路徑，方便以靜態伺服器直接服務 `public/`。

一次性啟動（不安裝）：
```powershell
npx http-server public -p 8080 -c-1 -o
```

或使用 npm 腳本：
```powershell
npm run serve:http
```

注意：請勿用 `file://` 直接開啟 HTML，因為 `fetch('assets/data/catalog.json')` 與 localStorage 網域隔離可能導致問題。`-c-1` 會關閉快取，避免修改後被快取。

## 資料與維護指南（ESM）
本專案的商品資料集中於 `public/assets/js/data/products-data.js`（ESM 模組），每個分類包含：
```js
export const PRODUCT_DATA = {
  electronics: {
    title: '熱門電子商品',
    items: [
      { id, name, price, rating, brand, sub, featured }
    ]
  },
  // fashion, beauty, home, sports, books, toys, food, handmade
};

// 啟動時自動補滿每分類至少 30 筆（隨機生成 demo 資料）
export function ensureThirtyPerCategory(data = PRODUCT_DATA) { /* ... */ }
ensureThirtyPerCategory(PRODUCT_DATA);
```

新增或調整商品/分類：
1) 在 `products-data.js` 加入/修改對應分類的 `items`。
2) 若需顯示在首頁精選，將該商品標記 `featured: true`。
3) 為了在結帳頁可穩定取得價格，建議同步更新 `public/assets/data/catalog.json`，加入對應 `id -> { id, name, price }`（可只放會用到的 id）。
   - 實務上購物車在加入商品時也會把商品資訊存入 localStorage 的目錄，`catalog.json` 是 baseline 後備，以避免跨分頁/新 session 價格不一致。

命名建議：
- 依分類使用前綴（如：electronics → e0、fashion → f0、books → bk0 等）保持唯一性。

## 首頁與商品頁邏輯（ESM）
- 首頁模組（`assets/js/modules/app.js`）
  - 使用 `PRODUCT_DATA` 建立 `productMap`（供購物車解析品項）。
  - 僅渲染 `featured: true` 的商品作為精選區；「看更多」連結至 `products.html?cat=<分類>`。
- 商品列表頁（進階版，`assets/js/modules/product-list-advanced.js`）
  - 根據 `?cat=` 載入分類或全部商品。
  - 標題格式：`全部商品 / 分類名（N 項）` 或 `全部商品（N 項）`。
  - 左側「品牌」「子分類」由該分類的商品動態產出。
  - 「只看精選」切換、卡片選取高亮、卡片按鈕可加入購物車。
  - （已移除舊的簡版模組，避免與進階版重複）

-## 購物車與結帳
- 購物車模組（`assets/js/cart.js`，ESM + 保留全域）
  - localStorage 持久化：`c2c_cart`（id->qty）、`c2c_cart_promo`、`c2c_cart_catalog`（品項目錄）。
  - 功能：加購/移除/調整、折扣碼（PINK100/OFF10/FREESHIP）、免運門檻 1000、清空/儲存、Toast。 
  - 加入商品時會將商品資料同步寫入 `c2c_cart_catalog`，供結帳讀取。
  - 初始化會抓取 `assets/data/catalog.json` 合併本地目錄（遠端 baseline + 本地覆蓋）。
- 結帳頁（`assets/js/modules/checkout.js`）
  - 先用本地目錄渲染，若缺價格再抓 `assets/data/catalog.json` 合併後重繪。
  - 折扣與運費規則與購物車一致；下單後清除 `c2c_cart` 並回首頁。

## 佈景主題與 RWD
- Tailwind v4 採 CSS 入口 `src/input.css`（已移除 tailwind.config.js / postcss.config.js），主題色票/陰影/動畫改以 `:root` CSS 變數與自訂 utilities 維護。
- 斷點：xs(360)、sm(480)、md(768)、lg(1024)、xl(1280)、2xl(1536)
- 元件樣式與卡片互動在 `src/input.css`（經 CLI 編譯輸出）

## Tailwind v4 升級（2025-11）
- 已升級至 Tailwind CSS v4（`tailwindcss@^4` + 官方 CLI `@tailwindcss/cli`）。
- 為確保穩定編譯與樣式一致，`src/input.css` 採用：
  - `@import "tailwindcss"` 作為入口
  - 將常用 UI（按鈕、卡片、徽章、布局）改為純 CSS 實作（不依賴 `@apply`），避免 v4 對 `@apply` 的掃描限制產生錯誤。
  - 仍保留原頁面中使用的實用工具類別（在 HTML 中），由 v4 產生對應樣式。

另外：
- 不再需要 `tailwind.config.js` 與 `postcss.config.js`（已移除），客製色票/陰影/動畫改在 `src/input.css` 以 CSS 變數與自訂 classes 定義（例如：`.text-primary-dark`, `.bg-primary`, `.ring-primary`, `.shadow-glow`, `.bg-gradient-pink`）。

注意事項：
- 你仍可在 HTML 使用 Tailwind 原子類別（例如 `grid`, `flex`, `gap-4`, `text-sm`, `bg-white`）。
- 自訂樣式（如 `.btn-primary`, `.card` 等）已用等效 CSS 定義，行為與外觀維持不變。
- 建置指令維持不變：`npm run build:css`（使用官方 CLI）。

## 版面與命名統一（2025-11 重構）
本次統一所有頁面版面：
- 外層：`<body class="layout-root">` → `grid min-h-screen grid-rows-[auto,1fr,auto]`
- 主要內容：`<main class="layout-main">`
- Header：`site-header`（sticky + backdrop）
- Footer：`site-footer`
- 內部主結構：上層使用 `grid`（如商品列表：`md:grid-cols-[16rem,1fr]`），區塊內部採 `flex` 排列工具列、按鈕組。
- 共用 utilities 定義於 `src/input.css`：`layout-root`, `layout-main`, `site-header`, `site-footer`
- 目的：降低重複 class、提高語意可讀性、保持 Tailwind 原子化彈性。

既有內容與功能未改，純樣式語意化與統一。

## 圖片規範（尺寸與優化）
為避免大尺寸圖片導致佈局抖動或版面撐破，請遵循以下規範：

- 推薦比例：1:1（正方形）。網站的卡片與詳情主視區域預設為方形容器，避免裁切變形。
- 尺寸建議（2025-11 二次調整）：
  - 縮圖（列表卡片/詳情頁縮圖/燈箱側欄）：120×120 px
  - 詳情頁主圖：420×420 px
  - 燈箱主圖：600×600 px（搭配燈箱容器約 50% 視窗）
- 檔案大小建議：
  - 縮圖 ≤ 35 KB
  - 主圖 ≤ 180 KB
  - 優先使用 WebP/AVIF；JPEG 請壓縮（品質 70–80）。
- 命名建議：`product-<id>-<variant>.webp`（例如：`product-e01-main.webp`、`product-e01-thumb1.webp`）。
- CDN/快取：建議啟用 CDN 與長時間快取（檔名指紋化）。

佔位圖（開發期間）使用 Picsum：

- 主圖：`https://picsum.photos/seed/<id>/420/420`
- 縮圖：`https://picsum.photos/seed/<id>/120/120`
- 燈箱：`https://picsum.photos/seed/<id>/600/600`

本專案已調整 `public/assets/js/product-detail.js` 使用上述尺寸，縮圖 `loading="lazy"` 並固定寬高降低 CLS。燈箱容器縮至約視窗 50%，右上角有關閉按鈕，點擊遮罩亦可關閉。詳情頁上半部現在為「單一卡片：左圖右功能列」，下半部獨立卡片放商品描述。

## ESM 架構與後端切換
- API 包裝器（`assets/js/api.js`）
  - `API_BASE` 與 `setApiBase(base)` 可在未來切換到後端，如 `setApiBase('/api')`；未設定時預設讀取本地 `assets/data/catalog.json`。
  - `getCatalog()`：取得品項目錄（陣列）。
  - `getProductById(id)`：依 id 取商品（未命中時以目錄或合成 demo 回傳）。
  - `withLoading(targetEl, fn)`：小型 loading 區塊輔助。
- 模組化頁面腳本
  - 首頁：`assets/js/modules/app.js`
  - 商品列表（進階）：`assets/js/modules/product-list-advanced.js`
  - 商品詳情：`assets/js/product-detail.js`
  - 購物車：`assets/js/cart.js`（同時保留 `window.Cart` 供非模組頁呼叫）
  - 結帳：`assets/js/modules/checkout.js`
  - 商家後台：`assets/js/modules/merchant-dashboard.js`（示範）

使用方式：所有頁面已改為 `<script type="module">`，並以相對路徑 import 對應模組。

### 後端 API 範例（Express）
在後端新增 `/api/catalog` 與 `/api/products/:id` 路由，前端只需呼叫一次 `setApiBase('/api')` 即可切換：
```html
<!-- index.html 中（或任何入口頁） -->
<script type="module">
  import { setApiBase } from './assets/js/api.js';
  setApiBase('/api');
</script>
```

示範後端（可合併至 `server.js`）：
```js
// demo-api.js
const express = require('express');
const app = express();

// 簡化示範資料（實務上改由資料庫/ORM）
const catalog = {
  e0: { id: 'e0', name: '極速筆電 Pro', price: 32990, brand: 'ASUS' },
  f0: { id: 'f0', name: '輕柔長版外套', price: 2890, brand: 'Uniqlo' },
  b0: { id: 'b0', name: '絲絨霧面唇膏', price: 890, brand: '3CE' }
};

app.get('/api/catalog', (_req, res) => {
  // 前端 getCatalog() 會將物件正規化為陣列使用
  res.json(Object.values(catalog));
});

app.get('/api/products/:id', (req, res) => {
  const item = catalog[req.params.id];
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json(item);
});

app.listen(3000, () => console.log('API listening on :3000'));
```

### 前端契約（Contract）
- `GET /api/catalog` → `[{ id, name, price, ... }]`
- `GET /api/products/:id` → `{ id, name, price, ... }` 或 404（前端將 fallback 合成 demo）

### 錯誤與回退策略
- 404：以占位商品顯示（`getProductById` 已處理）。
- 5xx 或網路錯誤：`getCatalog` / `getProductById` 會回退至本地 `catalog.json` 或合成價格。
- 可擴充：在 `fetchJson` 加入 `AbortController` 控制逾時；重試策略（指數退避）。

### 快速驗證步驟
1. 加入上方後端路由並啟動。
2. 在首頁加入 `setApiBase('/api')` inline module。
3. 開啟 `merchant-dashboard.html` 應顯示來自後端的品項；若失敗則回退本地 catalog。

## 指令總覽（scripts）
```jsonc
{
  "dev:css": "tailwindcss -i ./src/input.css -o ./public/assets/css/styles.css --watch",
  "build:css": "tailwindcss -i ./src/input.css -o ./public/assets/css/styles.css --minify",
  "dev:server": "nodemon server.js",
  "dev": "concurrently \"npm:dev:css\" \"npm:dev:server\"",
  "build": "npm run build:css",
  "start": "node server.js",
  "serve:http": "http-server public -p 8080 -c-1 -o"
}
```

## 常見問題（Troubleshooting）
- 打不開或資源 404：請用 `http-server` 或 `npm start`，不要用 `file://` 直接開 HTML。
- 資源載入到舊版本：`http-server` 建議加 `-c-1` 關閉快取；或清除瀏覽器快取。
- 分類跳轉不正確：請確認網址為 `products.html?cat=<分類>`，並確認 `assets/js/data/products-data.js` 已載入、分類 id 拼字正確。
- 結帳顯示價格 0：請確認 `products-data.js` 的該 id 是否有 price，或在 `assets/data/catalog.json` 補上對應 id 的 baseline 價格。

## 遷移注意事項（從非模組到 ESM）
- 所有頁面 script 已改為 `type="module"`，請以 `import` 引入，不再依賴 `window.*` 全域物件。
- 保留 `window.Cart` 以相容既有按鈕事件委派（同時也可由 `import { Cart } from 'assets/js/cart.js'` 使用）。
- 若需切換到後端 API，僅需在入口模組呼叫一次 `setApiBase('/api')`，其他模組均無需修改。
- 已移除舊版非模組檔案（`app.js`, `product.js`, `products.js`, `checkout.js`）以避免混淆；請使用 `modules/*` 與 `data/products-data.js`。

## 發佈建議
- 靜態託管（GitHub Pages / Netlify）：站點根目錄指向 `public/`，相對路徑即可正常運作。
- Node 伺服器：使用 `npm start` 啟動 Express；或自行整合到既有後端。

---
© 彩市集 C2C
