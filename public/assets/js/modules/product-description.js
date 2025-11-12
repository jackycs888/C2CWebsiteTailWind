// Product description template module (replace later with backend-driven content)
// Usage: import { buildUnifiedDescription } from './modules/product-description.js'

export function buildUnifiedDescription(product = {}) {
  const name = product.name || '商品';
  const brand = product.brand || '品牌';
  const sub = product.sub || '一般類別';
  const id = product.id || '—';
  const price = typeof product.price === 'number' ? `NT$ ${product.price.toLocaleString()}` : '—';

  return `
    <h3>產品介紹</h3>
    <p>${name} 為 ${brand} 旗下的 ${sub}，以日常實用與耐用為核心設計，兼具質感外型與穩定表現，適合居家、辦公與外出等多種情境。</p>
    <p>本頁為示範用統一描述，後續將由後端資料動態帶入實際內容與規格，請以最終上架資訊為準。</p>

    <h4>主要特色</h4>
    <ul>
      <li>穩定耐用：通過基本品檢測試，結構扎實。</li>
      <li>友善使用：上手容易、清潔方便、保養簡單。</li>
      <li>質感設計：外觀簡約，容易融入各式空間與穿搭。</li>
      <li>安心購物：提供七日鑑賞期，維持完整即可申請退換貨。</li>
    </ul>

    <h4>規格資訊</h4>
    <table>
      <tbody>
        <tr><td>型號</td><td>${id}</td></tr>
        <tr><td>品牌</td><td>${brand}</td></tr>
        <tr><td>類別</td><td>${sub}</td></tr>
        <tr><td>建議售價</td><td>${price}</td></tr>
        <tr><td>材質</td><td>通用材質（示意）</td></tr>
        <tr><td>尺寸／重量</td><td>依實品為準（示意）</td></tr>
        <tr><td>產地</td><td>依批次標示（示意）</td></tr>
      </tbody>
    </table>

    <h4>包裝內容</h4>
    <ul>
      <li>${name} 本體 × 1</li>
      <li>基礎使用說明 × 1</li>
      <li>基本配件（若有）</li>
    </ul>

    <h4>注意事項</h4>
    <ol>
      <li>首次使用前請詳閱使用與安全注意事項。</li>
      <li>請避免靠近高溫、潮濕或日曬環境，並遠離孩童可及範圍。</li>
      <li>商品顏色可能因螢幕設定略有差異，請以實品為準。</li>
    </ol>

    <h4>保固與售後</h4>
    <p>提供基本保固與客服協助（示意）；實際內容依賣家公告與隨附保固卡為準。如需維修服務，請備妥訂單編號與購買資訊。</p>

    <h4>運送與退貨</h4>
    <p>支援宅配與超商取貨。七日鑑賞期內（不含鑑賞期外之人為損壞與不可回復污損），請保持商品與包材完整以利退換貨申請。</p>
  `;
}
