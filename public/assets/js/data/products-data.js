// Central product data with featured flags (ES Module)
// Each category has items with id, name, price, rating, brand, sub, featured

export const PRODUCT_DATA = {
  electronics: {
    title: '熱門電子商品',
    items: [
      { id: 'e0', name: '極速筆電 Pro', price: 32990, rating: '4.7', brand: 'ASUS', sub: '筆電', featured: true },
      { id: 'e1', name: '超清 4K 顯示器', price: 17990, rating: '4.5', brand: 'Samsung', sub: '顯示器', featured: true },
      { id: 'e2', name: '旗艦智慧手機 X', price: 28990, rating: '4.8', brand: 'Apple', sub: '手機', featured: true },
      { id: 'e3', name: '輕巧藍牙耳機', price: 2990, rating: '4.3', brand: 'Lenovo', sub: '配件', featured: false },
      { id: 'e4', name: '電競鍵盤 RGB', price: 2490, rating: '4.4', brand: 'ASUS', sub: '配件', featured: false },
      { id: 'e5', name: '降噪頭戴耳機', price: 6990, rating: '4.6', brand: 'Apple', sub: '配件', featured: false },
      { id: 'e6', name: '高效能工作站', price: 55990, rating: '4.9', brand: 'Lenovo', sub: '筆電', featured: false },
      { id: 'e7', name: '護眼曲面螢幕', price: 12990, rating: '4.2', brand: 'Samsung', sub: '顯示器', featured: false },
      { id: 'e8', name: '智慧家居中樞', price: 4990, rating: '4.1', brand: 'Apple', sub: '配件', featured: false },
      { id: 'e9', name: '高速外接 SSD', price: 3590, rating: '4.5', brand: 'ASUS', sub: '配件', featured: false }
    ]
  },
  fashion: {
    title: '時尚流行精選',
    items: [
      { id: 'f0', name: '輕柔長版外套', price: 2890, rating: '4.6', brand: 'Uniqlo', sub: '外套', featured: true },
      { id: 'f1', name: '機能運動上衣', price: 1290, rating: '4.4', brand: 'Nike', sub: '上衣', featured: true },
      { id: 'f2', name: '潮流休閒球鞋', price: 3590, rating: '4.7', brand: 'Adidas', sub: '配件', featured: true },
      { id: 'f3', name: '簡約牛仔褲', price: 1490, rating: '4.3', brand: 'GU', sub: '下身', featured: false },
      { id: 'f4', name: '功能防風外套', price: 3290, rating: '4.5', brand: 'Nike', sub: '外套', featured: false },
      { id: 'f5', name: '清爽短袖素T', price: 390, rating: '4.2', brand: 'Uniqlo', sub: '上衣', featured: false },
      { id: 'f6', name: '透氣運動短褲', price: 690, rating: '4.1', brand: 'Adidas', sub: '下身', featured: false },
      { id: 'f7', name: '經典棒球帽', price: 590, rating: '4.4', brand: 'Nike', sub: '配件', featured: false }
    ]
  },
  beauty: {
    title: '美妝爆款推薦',
    items: [
      { id: 'b0', name: '絲絨霧面唇膏', price: 890, rating: '4.6', brand: '3CE', sub: '唇彩', featured: true },
      { id: 'b1', name: '柔焦粉底精華', price: 1290, rating: '4.5', brand: 'Dior', sub: '底妝', featured: true },
      { id: 'b2', name: '星鑽閃耀眼影盤', price: 1590, rating: '4.7', brand: 'Chanel', sub: '眼妝', featured: true },
      { id: 'b3', name: '水感保濕遮瑕', price: 690, rating: '4.2', brand: 'Dior', sub: '底妝', featured: false },
      { id: 'b4', name: '亮采打光筆', price: 750, rating: '4.3', brand: 'Chanel', sub: '眼妝', featured: false },
      { id: 'b5', name: '輕潤持久唇釉', price: 920, rating: '4.4', brand: '3CE', sub: '唇彩', featured: false }
    ]
  },
  home: {
    title: '居家生活質感',
    items: [
      { id: 'h0', name: '多層收納抽屜櫃', price: 1990, rating: '4.5', brand: 'IKEA', sub: '收納', featured: true },
      { id: 'h1', name: '極簡原木餐桌', price: 8990, rating: '4.7', brand: 'MUJI', sub: '家具', featured: true },
      { id: 'h2', name: '柔軟透氣棉毯', price: 1290, rating: '4.4', brand: 'IKEA', sub: '家具', featured: true },
      { id: 'h3', name: '日式風格茶几', price: 2990, rating: '4.3', brand: 'MUJI', sub: '家具', featured: false },
      { id: 'h4', name: '簡潔壁掛層板', price: 690, rating: '4.2', brand: 'IKEA', sub: '收納', featured: false },
      { id: 'h5', name: '可調節工作燈', price: 1090, rating: '4.1', brand: 'IKEA', sub: '家具', featured: false }
    ]
  },
  sports: {
    title: '運動戶外必備',
    items: [
      { id: 's0', name: '慢跑透氣運動鞋', price: 2590, rating: '4.5', brand: 'Nike', sub: '鞋款', featured: true },
      { id: 's1', name: '訓練速乾上衣', price: 990, rating: '4.3', brand: 'Adidas', sub: '上衣', featured: true },
      { id: 's2', name: '高彈力瑜珈褲', price: 1290, rating: '4.4', brand: 'Lululemon', sub: '下身', featured: true },
      { id: 's3', name: '登山摺疊登山杖', price: 1590, rating: '4.2', brand: 'Naturehike', sub: '配件', featured: false },
      { id: 's4', name: '戶外防潑水外套', price: 3290, rating: '4.5', brand: 'The North Face', sub: '外套', featured: false },
      { id: 's5', name: '防滑運動水壺', price: 390, rating: '4.1', brand: 'CamelBak', sub: '配件', featured: false }
    ]
  },
  books: {
    title: '熱門書籍精選',
    items: [
      { id: 'bk0', name: '前端工程實戰指南', price: 790, rating: '4.7', brand: '技術書', sub: '程式設計', featured: true },
      { id: 'bk1', name: '使用者體驗設計學', price: 650, rating: '4.5', brand: '設計書', sub: '設計', featured: true },
      { id: 'bk2', name: '資料科學入門', price: 820, rating: '4.6', brand: '技術書', sub: '資料科學', featured: true },
      { id: 'bk3', name: '行銷思維全書', price: 580, rating: '4.2', brand: '商管', sub: '行銷', featured: false },
      { id: 'bk4', name: '影響力經典新版', price: 520, rating: '4.3', brand: '商管', sub: '心理學', featured: false },
      { id: 'bk5', name: '現代詩選', price: 420, rating: '4.1', brand: '文學', sub: '文學', featured: false }
    ]
  },
  toys: {
    title: '玩具公仔收藏',
    items: [
      { id: 't0', name: '積木創意組合', price: 1590, rating: '4.6', brand: 'LEGO', sub: '積木', featured: true },
      { id: 't1', name: '角色收藏公仔', price: 890, rating: '4.5', brand: 'Banpresto', sub: '公仔', featured: true },
      { id: 't2', name: '遙控競速車', price: 1290, rating: '4.3', brand: 'Takara', sub: '遙控', featured: true },
      { id: 't3', name: '團隊桌遊', price: 990, rating: '4.4', brand: 'Z-Man', sub: '桌遊', featured: false },
      { id: 't4', name: '教育拼圖組', price: 390, rating: '4.2', brand: 'Ravensburger', sub: '拼圖', featured: false }
    ]
  },
  food: {
    title: '美味嚴選美食',
    items: [
      { id: 'fd0', name: '手作牛軋糖禮盒', price: 520, rating: '4.6', brand: '甜點', sub: '點心', featured: true },
      { id: 'fd1', name: '單品手沖咖啡豆', price: 420, rating: '4.5', brand: '咖啡', sub: '飲品', featured: true },
      { id: 'fd2', name: '低溫慢烤堅果', price: 360, rating: '4.4', brand: '零食', sub: '點心', featured: true },
      { id: 'fd3', name: '花草舒眠茶包', price: 290, rating: '4.2', brand: '茶飲', sub: '飲品', featured: false },
      { id: 'fd4', name: '手工果醬雙入', price: 380, rating: '4.1', brand: '抹果醬', sub: '抹醬', featured: false }
    ]
  },
  handmade: {
    title: '手作職人選物',
    items: [
      { id: 'hm0', name: '植鞣皮革卡夾', price: 1290, rating: '4.7', brand: '手作皮件', sub: '皮件', featured: true },
      { id: 'hm1', name: '黃銅小物托盤', price: 890, rating: '4.5', brand: '金工', sub: '居家', featured: true },
      { id: 'hm2', name: '原木手工湯匙', price: 360, rating: '4.4', brand: '木作', sub: '餐廚', featured: true },
      { id: 'hm3', name: '乾燥花玻璃鈴', price: 680, rating: '4.2', brand: '花藝', sub: '擺飾', featured: false },
      { id: 'hm4', name: '蠟線編織手環', price: 450, rating: '4.1', brand: '編織', sub: '飾品', featured: false }
    ]
  }
};

// Ensure at least 30 items per category by generating placeholders
export function ensureThirtyPerCategory(data = PRODUCT_DATA) {
  const prefixMap = {
    electronics: 'e', fashion: 'f', beauty: 'b', home: 'h',
    sports: 's', books: 'bk', toys: 't', food: 'fd', handmade: 'hm'
  };
  const brandMap = {
    electronics: ['Apple','Samsung','ASUS','Lenovo'],
    fashion: ['Uniqlo','GU','Nike','Adidas'],
    beauty: ['3CE','Chanel','Dior'],
    home: ['IKEA','MUJI'],
    sports: ['Nike','Adidas','Lululemon','The North Face'],
    books: ['技術書','設計書','商管','文學'],
    toys: ['LEGO','Banpresto','Takara','Z-Man'],
    food: ['甜點','咖啡','零食','茶飲'],
    handmade: ['手作皮件','金工','木作','編織']
  };
  const subMap = {
    electronics: ['筆電','手機','配件','顯示器'],
    fashion: ['上衣','下身','外套','配件'],
    beauty: ['唇彩','底妝','眼妝'],
    home: ['收納','家具'],
    sports: ['鞋款','上衣','下身','外套','配件'],
    books: ['程式設計','設計','資料科學','行銷','心理學','文學'],
    toys: ['積木','公仔','遙控','桌遊','拼圖'],
    food: ['點心','飲品','抹醬'],
    handmade: ['皮件','居家','餐廚','擺飾','飾品']
  };

  Object.entries(data).forEach(([cat, group]) => {
    const prefix = prefixMap[cat] || cat.slice(0,2);
    const brands = brandMap[cat] || ['品牌'];
    const subs = subMap[cat] || ['一般'];
    const items = group.items || (group.items = []);
    let i = items.length;
    while (items.length < 30) {
      const id = prefix + i;
      const priceBase = 300 + (i * 17) % 700 + (cat.length * 10);
      const rating = (3.8 + ((i % 5) * 0.3)).toFixed(1);
      items.push({
        id,
        name: `${group.title || cat} #${i + 1}`,
        price: priceBase,
        rating,
        brand: brands[i % brands.length],
        sub: subs[i % subs.length],
        featured: i < 6
      });
      i++;
    }
  });
  return data;
}

// ensure on import
ensureThirtyPerCategory(PRODUCT_DATA);
