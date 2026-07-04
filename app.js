
const API_BASE_URL = "https://script.google.com/macros/s/AKfycbyHT4FpEfkocq1KKSTVliSyQ8S6GvtgoYONFDTe8P9uLaP_XMjxEYFSNs8KnIZXyeY/exec";
const DEMO_CUSTOMER_ID = "CUS-001";

const sliderState = { items: [], currentIndex: 0, timer: null, delay: 5000 };
const homeState = { featured: [], newest: [], all: [], activeCategory: "" };

function hasApiBaseUrl() {
  return API_BASE_URL && API_BASE_URL.indexOf("PASTE_YOUR_WEB_APP_URL_HERE") === -1;
}

function esc(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
function money(value) { return Number(value || 0).toLocaleString("fa-IR") + " افغانی"; }
function realPrice(item) {
  const discount = Number(item?.discountPrice || 0);
  const price = Number(item?.price || 0);
  return (discount > 0 && discount < price) ? discount : price;
}
function hasDiscount(item) {
  const discount = Number(item?.discountPrice || 0);
  const price = Number(item?.price || 0);
  return discount > 0 && price > 0 && discount < price;
}
function discountPercent(item) {
  const discount = Number(item?.discountPrice || 0);
  const price = Number(item?.price || 0);
  if (!(discount > 0 && price > 0 && discount < price)) return 0;
  return Math.round(((price - discount) / price) * 100);
}
function safeList(res) { return (res && (res.data || res.items)) || []; }
function safeOne(res) { return (res && (res.data || res.item)) || null; }
function normalizeFa(v) {
  return String(v || "")
    .toLowerCase()
    .replace(/[ً-ٟ]/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .trim();
}
function parseGallery(item) {
  const parts = [];
  if (item?.imageUrl) parts.push(String(item.imageUrl).trim());
  if (item?.galleryImages) {
    String(item.galleryImages).split(',').map(s => s.trim()).filter(Boolean).forEach(x => {
      if (!parts.includes(x)) parts.push(x);
    });
  }
  return parts.length ? parts : ['https://via.placeholder.com/600x600?text=sericamarket'];
}
function showToast(message, type = 'success') {
  let el = document.getElementById('globalToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'globalToast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.className = `toast show ${type === 'error' ? 'error' : ''}`;
  el.textContent = message;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.className = 'toast', 2200);
}

async function apiGet(action, params = {}) {
  if (!hasApiBaseUrl()) return localApiGet(action, params);
  const qs = new URLSearchParams({ action, ...params });
  const response = await fetch(`${API_BASE_URL}?${qs.toString()}`);
  return await response.json();
}
async function apiPost(payload) {
  if (!hasApiBaseUrl()) return localApiPost(payload);
  const response = await fetch(API_BASE_URL, { method: 'POST', body: JSON.stringify(payload) });
  return await response.json();
}
function setText(id, text, color = '') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  if (color) el.style.color = color;
}
function saveCustomerSession(customer) { localStorage.setItem('serica_customer', JSON.stringify(customer)); }
function getCustomerSession() { try { return JSON.parse(localStorage.getItem('serica_customer') || 'null'); } catch (e) { return null; } }
function saveSellerSession(seller) { localStorage.setItem('serica_seller', JSON.stringify(seller)); }
function getSellerSession() { try { return JSON.parse(localStorage.getItem('serica_seller') || 'null'); } catch (e) { return null; } }
function saveAdminSession(admin) { localStorage.setItem('serica_admin', JSON.stringify(admin)); }
function getAdminSession() { try { return JSON.parse(localStorage.getItem('serica_admin') || 'null'); } catch (e) { return null; } }
function getCurrentCustomerId() { const s = getCustomerSession(); return s?.customerId || DEMO_CUSTOMER_ID; }

/* ===== Local demo database for SPCK/offline testing ===== */
function localRead(key, fallback){ try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch(e){ return fallback; } }
function localWrite(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
function localSellers(){ return localRead('serica_sellers_db', []); }
function saveLocalSellers(items){ localWrite('serica_sellers_db', items); }
function localProducts(){ return localRead('serica_products_db', []); }
function localOrders(){ return localRead('serica_orders_db', [{orderId:'ORD-1001',sellerId:'SELL-DEMO',customerName:'مشتری نمونه',totalAmount:3500,sellerShare:3150,marketplaceShare:350,orderStatusFa:'در انتظار',deliveryStatusFa:'آماده‌سازی',paymentMethodFa:'پرداخت هنگام تحویل',createdAt:new Date().toISOString()},{orderId:'ORD-1002',sellerId:'SELL-DEMO',customerName:'مشتری عمده',totalAmount:8200,sellerShare:7380,marketplaceShare:820,orderStatusFa:'تأیید شده',deliveryStatusFa:'ارسال شد',paymentMethodFa:'نقدی',createdAt:new Date().toISOString()}]); }
function ensureDemoSeller(){ const sellers=localSellers(); if(!sellers.some(x=>x.sellerId==='SELL-DEMO')){ sellers.unshift({sellerId:'SELL-DEMO',ownerName:'فروشنده نمونه',storeName:'فروشگاه نمونه sericamarket',phone:'0700000000',email:'seller@sericamarket.local',password:'123456',status:'فعال',statusFa:'فعال',idNumber:'DEMO-001',documentsUrl:'',city:'هرات',address:'آدرس نمونه',joinedAt:new Date().toISOString(),approvedAt:new Date().toISOString()}); saveLocalSellers(sellers); } }
function localApiGet(action, params={}){ ensureDemoSeller(); const sellers=localSellers(), products=localProducts(), orders=localOrders(); if(action==='getAdminSellers') return {success:true,data:sellers}; if(action==='getAdminOrders') return {success:true,data:orders}; if(action==='getAdminDashboard') return {success:true,stats:{sellers:sellers.length,activeSellers:sellers.filter(x=>String(x.status||x.statusFa)==='فعال').length,pendingSellers:sellers.filter(x=>String(x.status||x.statusFa).includes('انتظار')).length,products:products.length,orders:orders.length,sales:orders.reduce((a,b)=>a+Number(b.totalAmount||0),0)}}; if(action==='getProducts'||action==='getSellerProducts') return {success:true,data:products.filter(x=>!params.sellerId||x.sellerId===params.sellerId)}; if(action==='getSellerOrders') return {success:true,data:orders.filter(x=>!params.sellerId||x.sellerId===params.sellerId)}; if(action==='getSellerDashboard'){ const so=orders.filter(x=>x.sellerId===params.sellerId); return {success:true,stats:{todaySales:so.reduce((a,b)=>a+Number(b.totalAmount||0),0),monthSales:so.reduce((a,b)=>a+Number(b.totalAmount||0),0),marketplaceProfit:so.reduce((a,b)=>a+Number(b.marketplaceShare||0),0),net:so.reduce((a,b)=>a+Number(b.sellerShare||0),0),products:products.filter(x=>x.sellerId===params.sellerId).length,orders:so.length}}; } if(action==='getSellerMonthlyReports') return {success:true,data:[]}; return {success:false,message:'Offline demo: action not found'}; }
function localApiPost(payload={}){ ensureDemoSeller(); const sellers=localSellers(); if(payload.action==='registerSeller'){ if(!payload.ownerName||!payload.storeName||!payload.phone||!payload.email||!payload.password||!payload.idNumber||!payload.businessLicenseNumber) return {success:false,message:'لطفاً تمام اطلاعات ضروری شامل شماره تذکره و شماره جواز فعالیت را کامل کنید.'}; if(sellers.some(x=>String(x.email).toLowerCase()===String(payload.email).toLowerCase()||String(x.phone)===String(payload.phone))) return {success:false,message:'این ایمیل یا شماره تماس قبلاً ثبت شده است.'}; const seller={...payload,sellerId:'SELL-'+Date.now(),status:'در انتظار',statusFa:'در انتظار تایید',joinedAt:new Date().toISOString(),createdAt:new Date().toISOString()}; sellers.unshift(seller); saveLocalSellers(sellers); return {success:true,seller,message:'درخواست فروشندگی ثبت شد. بعد از تایید ادمین می‌توانید وارد شوید.'}; } if(payload.action==='sellerLogin'){ const login=String(payload.login||payload.email||payload.phone||'').trim().toLowerCase(); const seller=sellers.find(x=>String(x.email||'').toLowerCase()===login||String(x.phone||'')===login); if(!seller||String(seller.password||'')!==String(payload.password||'')) return {success:false,message:'ایمیل/شماره تماس یا رمز عبور درست نیست.'}; if(String(seller.status||seller.statusFa)!=='فعال') return {success:false,message:'حساب فروشنده هنوز توسط ادمین تایید نشده است.'}; return {success:true,seller,data:seller,message:'ورود موفق بود.'}; } if(payload.action==='setSellerStatus'){ const idx=sellers.findIndex(x=>String(x.sellerId)===String(payload.sellerId)); if(idx<0) return {success:false,message:'فروشنده پیدا نشد.'}; sellers[idx].status=payload.status; sellers[idx].statusFa=payload.status==='فعال'?'فعال':payload.status; if(payload.status==='فعال') sellers[idx].approvedAt=new Date().toISOString(); saveLocalSellers(sellers); return {success:true,message:'وضعیت فروشنده به‌روزرسانی شد.'}; } return {success:false,message:'Offline demo: action not found'}; }

/* HOME */
async function loadHomePage() {
  initQuickViewModal();
  bindHomeSearch();
  await Promise.all([loadDynamicBanners(), loadCategories(), loadDealOfDay(), loadFeaturedProducts(), loadNewProducts()]);
}
async function loadDynamicBanners() {
  const slider = document.getElementById('bannerSlider');
  if (!slider) return;
  try {
    const result = await apiGet('getBanners');
    const raw = (result && (result.items || result.data || result.banners)) || [];
    const items = raw.filter(b => b && (b.imageUrl || b.mobileImageUrl));
    if (!result || !result.success || !items.length) return renderFallbackBanner();

    sliderState.items = items;
    sliderState.currentIndex = 0;

    const slidesHtml = items.map((item, index) => {
      const img = esc(item.imageUrl || item.mobileImageUrl || '');
      const link = esc(item.buttonLink || item.linkTarget || '#featuredProducts');
      const title = esc(item.title || 'sericamarket | بازار دیجیتال جاده ابریشم');
      const subtitle = esc(item.subtitle || 'خرید آسان، فروش مطمئن از فروشندگان معتبر');
      return `
        <article class="banner-slide ${index === 0 ? 'active' : ''}" style="background-image:url('${img}')">
          <a class="banner-click" href="${link}" aria-label="${title}"></a>
          <div class="banner-content">
            <span class="badge">sericamarket</span>
            <h2>${title}</h2>
            <p>${subtitle}</p>
            <a class="btn-primary" href="${link}">مشاهده</a>
          </div>
        </article>`;
    }).join('');

    const dotsHtml = items.map((_, index) => `<button class="${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="اسلاید ${index + 1}"></button>`).join('');
    slider.innerHTML = `<div class="slides-wrap">${slidesHtml}</div><div class="slider-controls"><button class="slider-btn prev" aria-label="قبلی">›</button><div class="slider-dots">${dotsHtml}</div><button class="slider-btn next" aria-label="بعدی">‹</button></div>`;
    slider.querySelector('.prev')?.addEventListener('click', prevSlide);
    slider.querySelector('.next')?.addEventListener('click', nextSlide);
    slider.querySelectorAll('.slider-dots button').forEach(btn => btn.addEventListener('click', () => goToSlide(Number(btn.dataset.index))));
    startSliderAutoplay();
  } catch (error) {
    console.error('Banner load error:', error);
    renderFallbackBanner();
  }
}
function renderFallbackBanner() {
  const slider = document.getElementById('bannerSlider');
  if (!slider) return;
  const items = [
    {badge:'sericamarket',title:'خرید آسان، فروش مطمئن',subtitle:'بازار دیجیتال جاده ابریشم برای خرید از فروشندگان تاییدشده',buttonText:'مشاهده محصولات',buttonLink:'#featuredProducts'},
    {badge:'Seller',title:'فروشگاهت را آنلاین کن و بیشتر بفروش',subtitle:'ثبت فروشگاه، مدیریت محصول و دریافت سفارش در یک داشبورد حرفه‌ای',buttonText:'فروشنده شوید',buttonLink:'seller-register.html'},
    {badge:'Deal',title:'پیشنهادهای ویژه امروز',subtitle:'محصولات منتخب ادمین از فروشندگان معتبر sericamarket',buttonText:'دیدن پیشنهاد ویژه',buttonLink:'#dealOfDay'}
  ];
  sliderState.items = items; sliderState.currentIndex = 0;
  const slidesHtml = items.map((item,index)=>`<article class="banner-slide ${index===0?'active':''}"><div class="banner-content"><span class="badge">${item.badge}</span><h2>${item.title}</h2><p>${item.subtitle}</p><a class="btn-primary" href="${item.buttonLink}">${item.buttonText}</a></div></article>`).join('');
  const dotsHtml = items.map((_,index)=>`<button class="${index===0?'active':''}" data-index="${index}" aria-label="اسلاید ${index+1}"></button>`).join('');
  slider.innerHTML = `<div class="slides-wrap">${slidesHtml}</div><div class="slider-controls"><button class="slider-btn prev" aria-label="قبلی">›</button><div class="slider-dots">${dotsHtml}</div><button class="slider-btn next" aria-label="بعدی">‹</button></div>`;
  slider.querySelector('.prev')?.addEventListener('click', prevSlide);
  slider.querySelector('.next')?.addEventListener('click', nextSlide);
  slider.querySelectorAll('.slider-dots button').forEach(btn => btn.addEventListener('click', () => goToSlide(Number(btn.dataset.index))));
  startSliderAutoplay();
}
function updateSliderUI() {
  document.querySelectorAll('.banner-slide').forEach((el, i) => el.classList.toggle('active', i === sliderState.currentIndex));
  document.querySelectorAll('.slider-dots button').forEach((el, i) => el.classList.toggle('active', i === sliderState.currentIndex));
}
function nextSlide() { if (!sliderState.items.length) return; sliderState.currentIndex = (sliderState.currentIndex + 1) % sliderState.items.length; updateSliderUI(); restartAutoplay(); }
function prevSlide() { if (!sliderState.items.length) return; sliderState.currentIndex = (sliderState.currentIndex - 1 + sliderState.items.length) % sliderState.items.length; updateSliderUI(); restartAutoplay(); }
function goToSlide(index) { sliderState.currentIndex = index; updateSliderUI(); restartAutoplay(); }
function startSliderAutoplay() {
  clearInterval(sliderState.timer);
  sliderState.timer = setInterval(() => {
    if (sliderState.items.length > 1) {
      sliderState.currentIndex = (sliderState.currentIndex + 1) % sliderState.items.length;
      updateSliderUI();
    }
  }, sliderState.delay);
}
function restartAutoplay() { startSliderAutoplay(); }

async function loadCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;
  try {
    const result = await apiGet('getHomeCategories');
    const items = safeList(result);
    const allCard = `<button class="category-card active" data-category=""><div class="icon">✨</div><strong>همه محصولات</strong><span>نمایش همه کالاهای فعال</span></button>`;
    if (!items.length) {
      grid.innerHTML = allCard;
      bindCategoryButtons();
      return;
    }
    grid.innerHTML = allCard + items.map(item => `<button class="category-card" data-category="${esc(item.categoryName || '')}"><div class="icon">${esc(item.icon || '🛍️')}</div><strong>${esc(item.categoryName || 'دسته‌بندی')}</strong><span>${esc(item.shortText || '')}</span></button>`).join('');
    bindCategoryButtons();
  } catch (error) {
    console.error(error);
    grid.innerHTML = `<div class="empty-box">خطا در دریافت دسته‌بندی‌ها</div>`;
  }
}
function bindCategoryButtons() {
  document.querySelectorAll('#categoriesGrid .category-card').forEach(btn => {
    btn.addEventListener('click', () => {
      homeState.activeCategory = btn.dataset.category || '';
      document.querySelectorAll('#categoriesGrid .category-card').forEach(el => el.classList.toggle('active', el === btn));
      filterHomeProducts();
      document.getElementById('featuredProducts')?.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });
}
function bindHomeSearch() {
  const input = document.getElementById('homeSearchInput');
  if (!input) return;
  input.addEventListener('input', filterHomeProducts);
}
function matchesSearch(item, q) {
  if (!q) return true;
  const tokens = q.split(/\s+/).filter(Boolean);
  const hay = normalizeFa([item.name, item.description, item.category, item.sellerName].join(' '));
  let score = 0;
  tokens.forEach(token => {
    if (hay.includes(token)) score += 1;
    if (normalizeFa(item.name).includes(token)) score += 2;
  });
  return score > 0;
}
function filterHomeProducts() {
  const q = normalizeFa(document.getElementById('homeSearchInput')?.value || '');
  const cat = normalizeFa(homeState.activeCategory || '');
  const apply = arr => arr.filter(item => (!cat || normalizeFa(item.category) === cat) && matchesSearch(item, q));
  renderProducts('featuredProductsGrid', apply(homeState.featured));
  renderProducts('newProductsGrid', apply(homeState.newest));
}
async function loadDealOfDay() {
  const el = document.getElementById('dealContainer');
  if (!el) return;
  try {
    const result = await apiGet('getDealOfDay');
    const item = safeOne(result);
    if (!item) {
      el.innerHTML = '<div class="empty-box">فعلاً پیشنهادی برای امروز ثبت نشده است.</div>';
      return;
    }
    el.innerHTML = `<div class="deal-copy"><span class="section-kicker">Special</span><h3>${esc(item.name || '')}</h3><p>${esc(item.description || '')}</p><div class="price-stack">${renderPriceHtml(item)}</div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn-secondary" href="product-details.html?id=${encodeURIComponent(item.productId)}">جزئیات محصول</a><button class="btn-primary" onclick="quickAddToCart('${String(item.productId).replaceAll("'", "\\'")}')">افزودن به سبد</button></div></div><img class="deal-image" src="${esc(item.imageUrl || '')}" alt="${esc(item.name || '')}">`;
  } catch (error) {
    console.error(error);
    el.innerHTML = 'خطا در دریافت پیشنهاد روز.';
  }
}
async function loadFeaturedProducts() {
  const result = await apiGet('getFeaturedProducts');
  homeState.featured = safeList(result);
  homeState.all = [...homeState.featured, ...homeState.newest];
  filterHomeProducts();
}
async function loadNewProducts() {
  const result = await apiGet('getNewProducts');
  homeState.newest = safeList(result);
  homeState.all = [...homeState.featured, ...homeState.newest];
  filterHomeProducts();
}
function renderPriceHtml(item) {
  return hasDiscount(item)
    ? `<div class="price-stack product-price-line"><span class="price-main">${money(realPrice(item))}</span><span class="old-price">${money(item.price)}</span></div>`
    : `<div class="price-stack product-price-line"><span class="price-main">${money(item.price)}</span></div>`;
}
function renderProducts(targetId, items) {
  const grid = document.getElementById(targetId);
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = `<div class="product-card empty-card"><div class="product-body"><h3>فعلاً محصولی ثبت نشده</h3><p>در این بخش محصولی مطابق جستجو یا دسته‌بندی پیدا نشد.</p></div></div>`;
    return;
  }
  grid.innerHTML = items.map(item => {
    const safeProductId = String(item.productId || '').replaceAll("'", "\'");
    const rating = sericaTrustRating(item);
    const sold = sericaSalesCount(item);
    const stock = Number(item.stock || 0);
    return `
    <article class="product-card product-card-ultra">
      <div class="product-media product-media-ultra">
        ${hasDiscount(item) ? `<span class="product-badge">${discountPercent(item)}٪ تخفیف</span>` : ''}
        ${stock > 0 && stock <= 5 ? `<span class="low-stock-badge" style="position:absolute;left:10px;top:10px;z-index:3">فقط ${stock} عدد</span>` : ''}
        <img src="${esc(item.imageUrl || '')}" alt="${esc(item.name || '')}">
      </div>
      <div class="product-body product-body-ultra">
        <div class="card-meta card-meta-ultra">
          <span class="category-tag">${esc(item.category || 'عمومی')}</span>
          <span class="stock ${stock > 0 ? 'stock-ok' : 'stock-out'}">${stock > 0 ? 'موجود' : 'ناموجود'}</span>
        </div>
        <div class="seller-store-inline seller-store-ultra">
          <img class="seller-logo-card" src="${esc(item.sellerLogoUrl || item.logoUrl || 'https://i.postimg.cc/4NNrPWQR/serica_s_logo.jpg')}" alt="${esc(item.sellerName || 'فروشگاه')}">
          <strong>${esc(item.sellerName || 'فروشگاه')}</strong>
          <span class="verified-seller-badge">معتبر</span>
        </div>
        <h3 class="product-title-ultra">${esc(item.name || 'محصول')}</h3>
        <div class="trust-row">
          <span class="trust-stars" title="${rating} از 5">${sericaStars(rating)} ${rating}</span>
          <span class="trust-sales">${sold.toLocaleString('fa-IR')} فروش</span>
        </div>
        <p class="product-desc-ultra">${esc((item.description || '').slice(0, 76))}</p>
        ${renderPriceHtml(item)}
        <div class="product-actions product-actions-ultra">
          <button class="btn-ghost" onclick='openQuickView(${JSON.stringify(item).replace(/'/g, '&#39;')})'>مشاهده سریع</button>
          <a class="btn-secondary" href="product-details.html?id=${encodeURIComponent(item.productId)}">جزئیات محصول</a>
        </div>
        <button class="btn-primary product-add-ultra" ${stock <= 0 ? 'disabled' : ''} onclick="${stock > 0 ? `quickAddToCart('${safeProductId}')` : ''}">${stock > 0 ? 'افزودن به سبد' : 'ناموجود'}</button>
      </div>
    </article>`;
  }).join('');
}
function initQuickViewModal() {
  const modal = document.getElementById('quickViewModal');
  if (!modal) return;
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.classList.contains('quick-close')) closeQuickView();
  });
}
function openQuickView(item) {
  const modal = document.getElementById('quickViewModal');
  const body = document.getElementById('quickViewBody');
  if (!modal || !body) return;
  const images = parseGallery(item);
  const hasOff = hasDiscount(item);
  body.innerHTML = `<div class="quick-layout"><div><div class="quick-image-box">${hasOff ? `<span class="product-badge quick-badge">${discountPercent(item)}٪ تخفیف</span>` : ''}<img id="quickMainImage" class="quick-main-img" src="${esc(images[0])}" alt="${esc(item.name)}"></div><div class="thumb-row">${images.map((src, i) => `<img class="${i===0 ? 'active' : ''}" src="${esc(src)}" data-src="${esc(src)}" onmouseover="changeQuickImage(this.dataset.src, this)" onclick="changeQuickImage(this.dataset.src, this)">`).join('')}</div></div><div class="meta-box"><div class="chip-row"><span class="chip">${esc(item.category || 'عمومی')}</span><span class="chip">${item.sellerLogoUrl ? `<img src='${esc(item.sellerLogoUrl)}' style='width:24px;height:24px;border-radius:50%;object-fit:cover;border:1px solid #eee'>` : ''} فروشگاه: ${esc(item.sellerName || item.sellerId || '-')}</span></div><h2>${esc(item.name)}</h2><p>${esc(item.description || '')}</p>${renderPriceHtml(item)}<div class="qty-wrap"><label>تعداد</label><input id="quickQty" type="number" min="1" value="1"></div><div class="product-actions"><button class="btn-primary" onclick="quickAddToCart('${String(item.productId).replaceAll("'", "\'")}', Number(document.getElementById('quickQty').value || 1))">افزودن به سبد</button><a class="btn-secondary" href="product-details.html?id=${encodeURIComponent(item.productId)}">صفحه کامل محصول</a></div></div></div>`;
  modal.classList.add('show');
  document.body.classList.add('modal-open');
  attachImageZoom('quickMainImage');
}
function closeQuickView() {
  document.getElementById('quickViewModal')?.classList.remove('show');
  document.body.classList.remove('modal-open');
}
function changeQuickImage(src, el) {
  const img = document.getElementById('quickMainImage');
  if (img) img.src = src;
  document.querySelectorAll('.thumb-row img').forEach(node => node.classList.remove('active'));
  if (el) el.classList.add('active');
}

/* PRODUCT DETAILS */
async function loadProductDetailsPage() {
  const id = new URLSearchParams(location.search).get('id');
  const box = document.getElementById('productDetails');
  const related = document.getElementById('relatedProductsGrid');
  if (!box) return;
  if (!id) {
    box.innerHTML = '<div class="empty-box">شناسه محصول پیدا نشد.</div>';
    if (related) related.innerHTML = '';
    return;
  }
  try {
    const result = await apiGet('getProductById', { productId: id });
    const item = safeOne(result);
    if (!item) {
      box.innerHTML = '<div class="empty-box">محصول پیدا نشد.</div>';
      if (related) related.innerHTML = '';
      return;
    }
    const images = parseGallery(item);
    const hasOff = hasDiscount(item);
    box.className = 'product-details-card';
    box.innerHTML = `<div class="details-gallery"><div class="details-main">${hasOff ? `<span class="product-badge details-badge">${discountPercent(item)}٪ تخفیف</span>` : ''}<img id="detailsMainImage" src="${esc(images[0])}" alt="${esc(item.name || '')}"></div><div class="details-thumbs">${images.map((src, i) => `<img class="${i===0 ? 'active' : ''}" src="${esc(src)}" data-src="${esc(src)}" onmouseover="changeDetailsImage(this.dataset.src, this)" onclick="changeDetailsImage(this.dataset.src, this)">`).join('')}</div></div><div class="meta-box"><div class="chip-row"><span class="chip">${esc(item.category || 'عمومی')}</span><span class="chip">${item.sellerLogoUrl ? `<img src='${esc(item.sellerLogoUrl)}' style='width:24px;height:24px;border-radius:50%;object-fit:cover;border:1px solid #eee'>` : ''} فروشگاه: ${esc(item.sellerName || item.sellerId || '-')}</span><span class="chip">${Number(item.stock||0) > 0 ? 'موجود در انبار' : 'ناموجود'}</span></div><h2>${esc(item.name)}</h2><p>${esc(item.description || '')}</p>${renderPriceHtml(item)}<div class="qty-wrap"><label>تعداد دلخواه</label><input id="detailsQty" type="number" min="1" max="${Math.max(1, Number(item.stock || 1))}" value="1"></div><div class="chip-row"><span class="chip">ارسال سریع</span><span class="chip">پرداخت امن</span><span class="chip">پشتیبانی پاسخگو</span></div><div class="product-actions"><button class="btn-primary" onclick="quickAddToCart('${String(id).replaceAll("'", "\'")}', Number(document.getElementById('detailsQty').value || 1))">افزودن به سبد</button><a class="btn-secondary" href="cart.html">رفتن به سبد</a></div></div>`;
    attachImageZoom('detailsMainImage');
    if (related) {
      const newProductsRes = await apiGet('getNewProducts');
      const products = safeList(newProductsRes).filter(p => String(p.productId) !== String(item.productId)).slice(0, 4);
      renderProducts('relatedProductsGrid', products);
    }
  } catch (error) {
    console.error(error);
    box.innerHTML = '<div class="empty-box">خطا در دریافت جزئیات محصول.</div>';
    if (related) related.innerHTML = '';
  }
}
function changeDetailsImage(src, el) {
  const img = document.getElementById('detailsMainImage');
  if (img) img.src = src;
  document.querySelectorAll('.details-thumbs img').forEach(node => node.classList.remove('active'));
  if (el) el.classList.add('active');
}
async function quickAddToCart(productId, quantity = 1) {
  const customerId = getCurrentCustomerId();
  const res = await apiPost({ action: 'addToCart', customerId, productId, quantity: Math.max(1, Number(quantity || 1)) });
  if (res.success) showToast('محصول به سبد اضافه شد');
  else showToast(res.message || 'خطا در افزودن به سبد', 'error');
}

/* CART */
async function loadCartPage() {
  const customerId = getCurrentCustomerId();
  const container = document.getElementById('cartContainer');
  if (!container) return;
  container.innerHTML = '<div class="loading-card">در حال بارگذاری سبد...</div>';
  const result = await apiGet('getCartItems', { customerId });
  const items = safeList(result);
  if (!items.length) {
    container.innerHTML = '<div class="empty-box">سبد خرید شما خالی است.</div>';
    return;
  }
  const total = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
  container.innerHTML = `<div class="cart-list enhanced-scroll">${items.map(item => `<div class="cart-item"><img src="${esc(item.imageUrl || '')}" alt="${esc(item.productName || '')}"><div class="cart-item-body"><div class="price-row"><h3>${esc(item.productName || '')}</h3><button class="danger-btn" onclick="removeCartItemFront('${String(item.cartId).replaceAll("'", "\\'")}')">حذف</button></div><a class="details-link" href="product-details.html?id=${encodeURIComponent(item.productId)}">مشاهده جزئیات محصول</a><div class="cart-meta-grid"><div><span class="muted-label">قیمت هر آیتم</span><strong>${money(item.price)}</strong></div><div><span class="muted-label">تعداد</span><div class="qty-control"><button class="qty-btn" onclick="changeQty('${String(item.cartId).replaceAll("'", "\\'")}', ${Number(item.quantity) - 1})">-</button><input type="number" min="1" value="${esc(item.quantity)}" onchange="changeQty('${String(item.cartId).replaceAll("'", "\\'")}', this.value)"><button class="qty-btn" onclick="changeQty('${String(item.cartId).replaceAll("'", "\\'")}', ${Number(item.quantity) + 1})">+</button></div></div><div><span class="muted-label">جمع این آیتم</span><strong>${money(item.subtotal)}</strong></div></div></div></div>`).join('')}</div><div class="summary-card sticky-summary"><h3>خلاصه سفارش</h3><div class="price-row"><span>تعداد ردیف‌ها</span><strong>${items.length}</strong></div><div class="price-row"><span>جمع کل سفارش</span><strong>${money(total)}</strong></div><p class="summary-note">قیمت واحد و جمع هر ردیف به‌صورت جداگانه نمایش داده می‌شود.</p><a class="btn-primary" style="margin-top:14px" href="checkout.html">ادامه و ثبت سفارش</a></div>`;
}
async function changeQty(cartId, quantity) {
  const q = Math.max(0, Number(quantity || 0));
  const res = await apiPost({ action: 'updateCartQuantity', cartId, quantity: q });
  if (!res.success) showToast(res.message || 'خطا در تغییر تعداد', 'error');
  else showToast('تعداد به‌روزرسانی شد');
  loadCartPage();
}
async function removeCartItemFront(cartId) {
  const res = await apiPost({ action: 'removeCartItem', cartId });
  if (!res.success) showToast(res.message || 'خطا در حذف', 'error');
  else showToast('آیتم از سبد حذف شد');
  loadCartPage();
}

/* CHECKOUT */
async function loadCheckoutPage() {
  const customerId = getCurrentCustomerId();
  const result = await apiGet('getCartItems', { customerId });
  const items = safeList(result);
  const summary = document.getElementById('checkoutSummary');
  const form = document.getElementById('checkoutForm');
  if (!summary || !form) return;
  if (!items.length) {
    summary.innerHTML = '<div class="empty-box">سبد خرید شما خالی است.</div>';
    form.innerHTML = '<div class="empty-box">برای ثبت سفارش ابتدا محصولی به سبد اضافه کنید.</div>';
    return;
  }
  const total = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
  summary.innerHTML = `<h3>خلاصه سفارش</h3>${items.map(item => `<div class="summary-line"><div><strong>${esc(item.productName)}</strong><span>${money(item.price)} × ${esc(item.quantity)}</span></div><strong>${money(item.subtotal)}</strong></div>`).join('')}<div class="price-row total-row"><span>جمع کل</span><strong>${money(total)}</strong></div>`;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      action: 'placeOrder',
      customerId,
      customerName: document.getElementById('customerName').value,
      customerPhone: document.getElementById('customerPhone').value,
      customerAddress: document.getElementById('customerAddress').value,
      customerCity: document.getElementById('customerCity').value,
      paymentMethod: document.getElementById('paymentMethod').value
    };
    const res = await apiPost(payload);
    if (res.success) {
      setText('checkoutMessage', `سفارش ثبت شد. کد سفارش: ${res.orderId}`);
      showToast('سفارش با موفقیت ثبت شد');
      form.reset();
      summary.innerHTML = `<div class="order-success-box"><h3>سفارش شما ثبت شد</h3><p>کد سفارش: <strong>${esc(res.orderId)}</strong></p><a class="btn-secondary" href="track-order.html">پیگیری سفارش</a></div>`;
    } else {
      setText('checkoutMessage', res.message || 'خطا در ثبت سفارش', '#b42318');
      showToast(res.message || 'خطا در ثبت سفارش', 'error');
    }
  }, { once: true });
}

/* CUSTOMER ACCOUNT */
function initAccountPage() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await apiPost({ action: 'customerLogin', email: loginEmail.value, password: loginPassword.value });
    if (res.success) { saveCustomerSession(res.data || res.customer); setText('loginMsg', 'ورود موفق بود.'); location.href = './orders.html'; }
    else setText('loginMsg', res.message || 'ورود ناموفق', '#b42318');
  });
  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await apiPost({ action: 'registerCustomer', name: regName.value, phone: regPhone.value, email: regEmail.value, password: regPassword.value, address: regAddress.value, city: regCity.value });
    if (res.success) { saveCustomerSession(res.data || res.customer); setText('registerMsg', 'ثبت‌نام موفق بود.'); location.href = './orders.html'; }
    else setText('registerMsg', res.message || 'ثبت‌نام ناموفق', '#b42318');
  });
}
async function loadCustomerOrdersPage() {
  const session = getCustomerSession();
  const list = document.getElementById('ordersList');
  if (!list) return;
  if (!session || !session.customerId) { list.innerHTML = '<div class="card">ابتدا از صفحه حساب مشتری وارد شوید.</div>'; return; }
  const res = await apiGet('getCustomerOrders', { customerId: session.customerId });
  const orders = safeList(res);
  if (!orders.length) { list.innerHTML = '<div class="card">هنوز سفارشی برای این حساب ثبت نشده است.</div>'; return; }
  list.innerHTML = orders.map(order => `<article class="order-card"><div class="price-row"><strong>کد سفارش: ${esc(order.orderId)}</strong><span class="chip">${esc(order.orderStatusFa || order.orderStatus || 'در انتظار')}</span></div><p>نام مشتری: ${esc(order.customerName || '')}</p><p>شماره تماس: ${esc(order.phone || '')}</p><p>شهر: ${esc(order.city || '')}</p><p>مبلغ کل: ${money(order.totalAmount)}</p><p>وضعیت ارسال: ${esc(order.deliveryStatusFa || order.deliveryStatus || '')}</p><p>تاریخ: ${esc(order.createdAt || '')}</p></article>`).join('');
}
function initTrackOrderPage() {
  const form = document.getElementById('trackForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const orderId = document.getElementById('trackOrderId').value.trim();
    const result = await apiGet('trackOrder', { orderId });
    const box = document.getElementById('trackResult');
    if (!box) return;
    if (!result.success) { box.innerHTML = `<div class="order-card" style="color:#b42318">${esc(result.message || 'سفارش یا رهگیری پیدا نشد.')}</div>`; return; }
    const order = safeOne(result);
    const items = safeList(result);
    box.innerHTML = `<article class="order-card"><div class="price-row"><strong>کد سفارش: ${esc(order.orderId)}</strong><span class="chip">${esc(order.orderStatusFa || order.orderStatus || 'در انتظار')}</span></div><p class="status-help">در انتظار یعنی سفارش ثبت شده و در صف بررسی است.</p><p>نام مشتری: ${esc(order.customerName || '')}</p><p>شماره تماس: ${esc(order.phone || '')}</p><p>شهر: ${esc(order.city || '')}</p><p>مبلغ کل: ${money(order.totalAmount)}</p><p>وضعیت ارسال: ${esc(order.deliveryStatusFa || order.deliveryStatus || '')}</p><p>تاریخ: ${esc(order.createdAt || '')}</p><hr><strong>آیتم‌های سفارش</strong><div class="stack" style="margin-top:12px">${items.map(item => `<div class="order-card"><strong>${esc(item.productName)}</strong><p>تعداد: ${esc(item.quantity)}</p><p>وضعیت: ${esc(item.itemStatusFa || item.itemStatus || '')}</p><p>ارسال: ${esc(item.deliveryStatusFa || item.deliveryStatus || '')}</p><p>رهگیری: ${esc(item.trackingCode || '-')}</p></div>`).join('')}</div></article>`;
  });
}

/* SELLER */
function initSellerLoginPage() {
  const form = document.getElementById('sellerLoginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('sellerEmail');
    const passwordEl = document.getElementById('sellerPassword');
    const res = await apiPost({ action: 'sellerLogin', login: emailEl ? emailEl.value.trim() : '', email: emailEl ? emailEl.value.trim() : '', password: passwordEl ? passwordEl.value : '' });
    if (res.success) { saveSellerSession(res.data || res.seller); setText('sellerMsg', 'ورود فروشنده موفق بود.'); window.location.assign('seller-dashboard.html'); }
    else setText('sellerMsg', res.message || 'ورود ناموفق', '#b42318');
  });
}
async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }

  applySellerBranding(session);

  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);

    const stats = statsRes.stats || { products: 0, activeProducts: 0, orders: 0, sales: 0, net: 0, marketplaceProfit: 0, todaySales: 0, monthSales: 0 };
    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);

    renderSellerStatsCards(stats, calcSellerFinance(orders, range, dateFrom, dateTo), sellerRangeText(range));
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);
    setVal('sellerTodaySalesValue', money(stats.todaySales || 0));
    setVal('sellerAvgOrderValue', money(finance.avgOrder || 0));
    setVal('sellerMarketplaceProfitValue', money(stats.marketplaceProfit || finance.marketplaceProfit || 0));
    setVal('sellerNetValue', money(stats.net || finance.sellerProfit || 0));
    setVal('sellerRangeTextValue', sellerRangeText(range));
    setVal('sellerMonthSalesValue', money(stats.monthSales || 0));
  };

  document.getElementById('sellerProductsSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });

  await refresh();

  const form = document.getElementById('productForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        action:'saveProduct',
        productId:document.getElementById('productId').value.trim(),
        sellerId:session.sellerId,
        sellerName:session.storeName || session.ownerName || 'Seller',
        name:document.getElementById('productName').value,
        description:document.getElementById('productDescription').value,
        category:document.getElementById('productCategory').value,
        price:document.getElementById('productPrice').value,
        discountPrice:document.getElementById('productDiscountPrice').value,
        stock:document.getElementById('productStock').value,
        imageUrl:document.getElementById('productImageUrl').value,
        galleryImages:document.getElementById('productGalleryImages')?.value || '',
        featured:document.getElementById('productFeatured').value,
        status:document.getElementById('productStatus').value
      };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) {
        showToast('محصول فروشنده ذخیره شد.');
        setTimeout(() => location.reload(), 600);
      }
    });
  }
}
function fillProductForm(item) {
  document.getElementById('productId').value = item.productId || '';
  document.getElementById('productName').value = item.name || '';
  document.getElementById('productDescription').value = item.description || '';
  document.getElementById('productCategory').value = item.category || '';
  document.getElementById('productPrice').value = item.price || '';
  document.getElementById('productDiscountPrice').value = item.discountPrice || 0;
  document.getElementById('productStock').value = item.stock || 0;
  document.getElementById('productImageUrl').value = item.imageUrl || '';
  const galleryEl = document.getElementById('productGalleryImages');
  if (galleryEl) galleryEl.value = item.galleryImages || '';
  document.getElementById('productFeatured').value = String(item.featured || 'false');
  document.getElementById('productStatus').value = item.status || 'active';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function renderSellerProducts(items) {
  const el = document.getElementById('sellerProductsTable'); if (!el) return;
  const keyword = normalizeFa(document.getElementById('sellerProductsSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.name, item.description, item.category, item.status, item.tags].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>فعلاً محصولی ثبت نشده است.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>تصویر</th><th>نام</th><th>دسته</th><th>قیمت اصلی</th><th>تخفیف</th><th>موجودی</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>${rows.map(item => `<tr><td><img class="seller-thumb" src="${esc(item.imageUrl || 'https://via.placeholder.com/80?text=sericamarket')}" alt="${esc(item.name)}"></td><td>${esc(item.name)}</td><td>${esc(item.category || '-')}</td><td>${money(item.price)}</td><td>${Number(item.discountPrice||0)>0?money(item.discountPrice):'-'}</td><td>${esc(item.stock)}</td><td>${esc(item.statusFa || item.status)}</td><td><button class="btn-secondary" onclick='fillProductForm(${JSON.stringify(item).replace(/'/g, '&#39;')})'>ویرایش</button></td></tr>`).join('')}</tbody></table></div>`;
}
function renderSellerOrders(items) {
  const el = document.getElementById('sellerOrdersTable'); if (!el) return;
  const keyword = normalizeFa(document.getElementById('sellerOrdersSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.orderId, item.productName, item.itemStatusFa || item.itemStatus, item.deliveryStatusFa || item.deliveryStatus, item.trackingCode].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>فعلاً سفارشی ثبت نشده است.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>کد سفارش</th><th>محصول</th><th>تعداد</th><th>وضعیت</th><th>ارسال</th><th>رهگیری</th></tr></thead><tbody>${rows.map(item => `<tr><td>${esc(item.orderId)}</td><td>${esc(item.productName)}</td><td>${esc(item.quantity)}</td><td>${esc(item.itemStatusFa || item.itemStatus)}</td><td>${esc(item.deliveryStatusFa || item.deliveryStatus)}</td><td>${esc(item.trackingCode || '-')}</td></tr>`).join('')}</tbody></table></div>`;
}
function renderSellerReports(items) {
  const el = document.getElementById('sellerReportsTable'); if (!el) return;
  if (!items.length) { el.innerHTML = '<p>فعلاً گزارشی ثبت نشده است.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>ماه</th><th>تعداد سفارش</th><th>فروش ناخالص</th><th>سود فروشنده</th><th>سود مارکت‌پلیس</th></tr></thead><tbody>${items.map(item => `<tr><td>${esc(item.month)}</td><td>${esc(item.orders)}</td><td>${money(item.sales)}</td><td>${money(item.net)}</td><td>${money(item.marketplaceProfit || 0)}</td></tr>`).join('')}</tbody></table></div>`;
}

/* ADMIN */
function initAdminLoginPage() {
  const form = document.getElementById('adminLoginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('adminEmail');
    const passwordEl = document.getElementById('adminPassword');
    if ((emailEl ? emailEl.value.trim() : '') === 'admin@sericamarket.local' && (passwordEl ? passwordEl.value : '') === '123456') { saveAdminSession({ name:'Admin' }); setText('adminMsg', 'ورود ادمین موفق بود.'); location.href = './admin-dashboard.html'; }
    else setText('adminMsg', 'ورود ادمین ناموفق بود.', '#b42318');
  });
}
async function loadAdminDashboardPage() {
  const root = document.getElementById('adminRoot');
  if (root && !isAdminLoggedIn()) { root.innerHTML = '<div class="card">برای ورود به پنل ادمین ابتدا وارد حساب ادمین شوید.</div>'; return; }
  const session = getAdminSession();
  if (!root) return;
  if (!session) { root.innerHTML = '<div class="card">ابتدا وارد حساب ادمین شوید.</div>'; return; }
  const res = await apiGet('getAdminDashboard');
  const stats = res.stats || {};
  const statsEl = document.getElementById('adminStats');
  if (statsEl) statsEl.innerHTML = `<div class="stat"><div>محصولات</div><strong>${stats.products || 0}</strong></div><div class="stat"><div>فروشنده‌ها</div><strong>${stats.sellers || 0}</strong></div><div class="stat"><div>سفارش‌ها</div><strong>${stats.orders || 0}</strong></div><div class="stat"><div>فروش</div><strong>${money(stats.sales || 0)}</strong></div>`;
  const [products, sellers, orders] = await Promise.all([apiGet('getProducts'), apiGet('getAdminSellers'), apiGet('getAdminOrders')]);
  renderAdminTable('adminProductsTable', ['نام','قیمت','موجودی','فروشنده'], safeList(products).map(x => [x.name, money(x.price), x.stock, x.sellerName || x.sellerId]));
  renderAdminTable('adminSellersTable', ['فروشگاه','مالک','ایمیل','وضعیت'], safeList(sellers).map(x => [x.storeName, x.ownerName, x.email, x.status]));
  renderAdminTable('adminOrdersTable', ['کد سفارش','مشتری','مبلغ','وضعیت','ارسال'], safeList(orders).map(x => [x.orderId, x.customerName, money(x.totalAmount), x.orderStatusFa || x.orderStatus, x.deliveryStatusFa || x.deliveryStatus]));
}
function renderAdminTable(target, headers, rows) {
  const el = document.getElementById(target); if (!el) return;
  if (!rows.length) { el.innerHTML = '<p>داده‌ای نیست.</p>'; return; }
  el.innerHTML = `<table class="table"><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}


function attachImageZoom(imageId) {
  const img = document.getElementById(imageId);
  if (!img) return;
  img.onmousemove = function(e) {
    const rect = img.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = 'scale(1.65)';
  };
  img.onmouseleave = function() {
    img.style.transformOrigin = 'center center';
    img.style.transform = 'scale(1)';
  };
}


/* ===== Seller Pro Next Overrides ===== */
function scrollToSellerSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior:'smooth', block:'start' });
}
function logoutSeller() {
  localStorage.removeItem('serica_seller');
  showToast('از پنل فروشنده خارج شدید.');
  location.href = './seller-register.html#login';
}
function sellerRangeText(value) {
  return ({today:'امروز', month:'این ماه', year:'امسال', all:'از ابتدا تاکنون', custom:'بازه دلخواه'})[value] || value;
}
function withinSellerRange(value, range, fromDate, toDate) {
  const d = new Date(value || 0);
  if (isNaN(d.getTime())) return range === 'all';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === 'today') return d >= startToday;
  if (range === 'month') return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (range === 'year') return d.getFullYear() === now.getFullYear();
  if (range === 'custom') {
    const from = fromDate ? new Date(fromDate + 'T00:00:00') : null;
    const to = toDate ? new Date(toDate + 'T23:59:59') : null;
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  }
  return true;
}
function calcSellerFinance(items, range, fromDate, toDate) {
  const filtered = items.filter(x => withinSellerRange(x.createdAt, range, fromDate, toDate));
  const orders = new Set(filtered.map(x => x.orderId)).size;
  const grossSales = filtered.reduce((s,x)=>s + Number(x.subtotal || 0), 0);
  const sellerProfit = filtered.reduce((s,x)=>s + Number(x.sellerIncome || x.subtotal || 0), 0);
  const marketplaceProfit = Math.max(0, grossSales - sellerProfit);
  const avgOrder = orders ? grossSales / orders : 0;
  return { filtered, orders, grossSales, sellerProfit, marketplaceProfit, avgOrder };
}
function renderSellerStatsCards(stats, finance, rangeLabel) {
  const statsEl = document.getElementById('sellerStats');
  if (!statsEl) return;
  statsEl.innerHTML = `
    <div class="stat"><div>کل محصولات</div><strong>${stats.products || 0}</strong><small>همه محصولات ثبت‌شده فروشنده</small></div>
    <div class="stat"><div>محصولات فعال</div><strong>${stats.activeProducts || 0}</strong><small>قابل نمایش برای مشتریان</small></div>
    <div class="stat"><div>سفارش‌ها</div><strong>${finance.orders || 0}</strong><small>در بازه ${rangeLabel}</small></div>
    <div class="stat"><div>فروش ناخالص</div><strong>${money(finance.grossSales || 0)}</strong><small>مجموع فروش کالاها</small></div>
  `;
  const financeEl = document.getElementById('sellerFinanceHighlights');
  if (financeEl) {
    financeEl.innerHTML = `
      <div class="stat"><div>سود فروشنده</div><strong>${money(finance.sellerProfit || 0)}</strong><small>سهم خالص فروشنده در ${rangeLabel}</small></div>
      <div class="stat"><div>سود مارکت‌پلیس</div><strong>${money(finance.marketplaceProfit || 0)}</strong><small>عایدی ادمین/پلتفرم از همین فروش‌ها</small></div>
      <div class="stat"><div>میانگین هر سفارش</div><strong>${money(finance.avgOrder || 0)}</strong><small>میانگین ارزش سفارش در بازه</small></div>
      <div class="stat"><div>فروش امروز</div><strong>${money(stats.todaySales || 0)}</strong><small>مرور سریع عملکرد روز</small></div>
      <div class="stat"><div>فروش این ماه</div><strong>${money(stats.monthSales || 0)}</strong><small>مرور سریع عملکرد ماه</small></div>
      <div class="stat"><div>دامنه فعال</div><strong>${sellerRangeText(document.getElementById('sellerRangeSelect')?.value || 'month')}</strong><small>قابل تغییر از فیلتر بالا</small></div>
    `;
  }
}
function renderSellerProducts(items) {
  const el = document.getElementById('sellerProductsTable'); if (!el) return;
  const keyword = normalizeFa(document.getElementById('sellerProductsSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.name, item.description, item.category, item.status, item.tags].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>فعلاً محصولی ثبت نشده است.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>تصویر</th><th>نام</th><th>دسته</th><th>قیمت اصلی</th><th>تخفیف</th><th>موجودی</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>${rows.map(item => `<tr><td><img class="seller-thumb" src="${esc(item.imageUrl || 'https://via.placeholder.com/80?text=sericamarket')}" alt="${esc(item.name)}"></td><td>${esc(item.name)}</td><td>${esc(item.category || '-')}</td><td>${money(item.price)}</td><td>${Number(item.discountPrice||0)>0?money(item.discountPrice):'-'}</td><td>${esc(item.stock)}</td><td>${esc(item.statusFa || item.status)}</td><td><button class="btn-secondary" onclick='fillProductForm(${JSON.stringify(item).replace(/'/g, '&#39;')})'>ویرایش</button></td></tr>`).join('')}</tbody></table></div>`;
}
function renderSellerOrders(items) {
  const el = document.getElementById('sellerOrdersTable'); if (!el) return;
  const keyword = normalizeFa(document.getElementById('sellerOrdersSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.orderId, item.productName, item.itemStatusFa || item.itemStatus, item.deliveryStatusFa || item.deliveryStatus, item.trackingCode].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>فعلاً سفارشی ثبت نشده است.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>کد سفارش</th><th>محصول</th><th>تعداد</th><th>وضعیت</th><th>ارسال</th><th>رهگیری</th></tr></thead><tbody>${rows.map(item => `<tr><td>${esc(item.orderId)}</td><td>${esc(item.productName)}</td><td>${esc(item.quantity)}</td><td>${esc(item.itemStatusFa || item.itemStatus)}</td><td>${esc(item.deliveryStatusFa || item.deliveryStatus)}</td><td>${esc(item.trackingCode || '-')}</td></tr>`).join('')}</tbody></table></div>`;
}
function renderSellerReports(items) {
  const el = document.getElementById('sellerReportsTable'); if (!el) return;
  if (!items.length) { el.innerHTML = '<p>فعلاً گزارشی ثبت نشده است.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>ماه</th><th>تعداد سفارش</th><th>فروش ناخالص</th><th>سود فروشنده</th><th>سود مارکت‌پلیس</th></tr></thead><tbody>${items.map(item => `<tr><td>${esc(item.month)}</td><td>${esc(item.orders)}</td><td>${money(item.sales)}</td><td>${money(item.net)}</td><td>${money(item.marketplaceProfit || 0)}</td></tr>`).join('')}</tbody></table></div>`;
}
async function initSellerLoginPage() {
  const form = document.getElementById('sellerLoginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('sellerEmail') || document.getElementById('sellerLoginInput');
    const passwordEl = document.getElementById('sellerPassword');
    const loginValue = emailEl ? emailEl.value.trim() : '';
    if (!loginValue || !(passwordEl && passwordEl.value)) {
      setText('sellerMsg', 'لطفاً ایمیل/شماره تماس و رمز عبور را وارد کنید.', '#b42318');
      return;
    }
    const res = await apiPost({ action: 'sellerLogin', email: loginValue, login: loginValue, password: passwordEl.value });
    if (res.success) {
      saveSellerSession(res.data || res.seller);
      setText('sellerMsg', 'ورود فروشنده موفق بود.');
      window.location.assign('seller-dashboard.html');
    } else {
      setText('sellerMsg', res.message || 'ورود ناموفق', '#b42318');
    }
  });
}
async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }

  applySellerBranding(session);

  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);

    const stats = statsRes.stats || { products: 0, activeProducts: 0, orders: 0, sales: 0, net: 0, marketplaceProfit: 0, todaySales: 0, monthSales: 0 };
    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);

    renderSellerStatsCards(stats, calcSellerFinance(orders, range, dateFrom, dateTo), sellerRangeText(range));
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);
    setVal('sellerTodaySalesValue', money(stats.todaySales || 0));
    setVal('sellerAvgOrderValue', money(finance.avgOrder || 0));
    setVal('sellerMarketplaceProfitValue', money(stats.marketplaceProfit || finance.marketplaceProfit || 0));
    setVal('sellerNetValue', money(stats.net || finance.sellerProfit || 0));
    setVal('sellerRangeTextValue', sellerRangeText(range));
    setVal('sellerMonthSalesValue', money(stats.monthSales || 0));
  };

  document.getElementById('sellerProductsSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });

  await refresh();

  const form = document.getElementById('productForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        action:'saveProduct',
        productId:document.getElementById('productId').value.trim(),
        sellerId:session.sellerId,
        sellerName:session.storeName || session.ownerName || 'Seller',
        name:document.getElementById('productName').value,
        description:document.getElementById('productDescription').value,
        category:document.getElementById('productCategory').value,
        price:document.getElementById('productPrice').value,
        discountPrice:document.getElementById('productDiscountPrice').value,
        stock:document.getElementById('productStock').value,
        imageUrl:document.getElementById('productImageUrl').value,
        galleryImages:document.getElementById('productGalleryImages')?.value || '',
        featured:document.getElementById('productFeatured').value,
        status:document.getElementById('productStatus').value
      };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) {
        showToast('محصول فروشنده ذخیره شد.');
        setTimeout(() => location.reload(), 600);
      }
    });
  }
}


/* ===== Seller Register + Brand Overrides ===== */
async function initSellerRegisterPage() {
  const form = document.getElementById('sellerRegisterForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      action: 'registerSeller',
      storeName: document.getElementById('regStoreName')?.value?.trim() || '',
      ownerName: document.getElementById('regOwnerName')?.value?.trim() || '',
      phone: document.getElementById('regPhone')?.value?.trim() || '',
      email: document.getElementById('regEmail')?.value?.trim() || '',
      password: document.getElementById('regPassword')?.value || '',
      address: document.getElementById('regAddress')?.value?.trim() || '',
      city: document.getElementById('regCity')?.value?.trim() || '',
      logoUrl: document.getElementById('regLogoUrl')?.value?.trim() || '',
      bannerUrl: document.getElementById('regBannerUrl')?.value?.trim() || ''
    };
    const res = await apiPost(payload);
    setText('sellerRegisterMsg', res.success ? (res.message || 'ثبت‌نام فروشنده انجام شد.') : (res.message || 'ثبت‌نام انجام نشد.'), res.success ? '' : '#b42318');
    if (res.success) {
      showToast('درخواست ثبت‌نام فروشنده ثبت شد.');
      form.reset();
    }
  });
}
function applySellerBranding(session) {
  const logoImg = document.getElementById('sellerLogoImage');
  const statusBadge = document.getElementById('sellerStatusBadge');
  const title = document.getElementById('sellerWelcomeTitle');
  const text = document.getElementById('sellerWelcomeText');
  if (logoImg) {
    if (session.logoUrl) {
      logoImg.src = session.logoUrl;
      logoImg.style.display = 'block';
    } else {
      logoImg.style.display = 'none';
      const slot = document.getElementById('sellerLogoSlot');
      if (slot) slot.textContent = String((session.storeName || 'ف')).trim().slice(0,1);
    }
  }
  if (statusBadge) statusBadge.textContent = `وضعیت حساب: ${session.statusFa || session.status || 'نامشخص'}`;
  if (title) title.textContent = `مدیریت فروشگاه ${session.storeName || ''}`.trim();
  if (text) text.textContent = 'sericamarket | مدیریت حرفه‌ای فروش در بازار دیجیتال جاده ابریشم';
}
function fillProductForm(item) {
  document.getElementById('productId').value = item.productId || '';
  document.getElementById('productName').value = item.name || '';
  document.getElementById('productDescription').value = item.description || '';
  document.getElementById('productCategory').value = item.category || '';
  document.getElementById('productPrice').value = item.price || '';
  document.getElementById('productDiscountPrice').value = item.discountPrice || 0;
  document.getElementById('productStock').value = item.stock || 0;
  document.getElementById('productImageUrl').value = item.imageUrl || '';
  const galleryEl = document.getElementById('productGalleryImages');
  if (galleryEl) galleryEl.value = item.galleryImages || '';
  document.getElementById('productFeatured').value = String(item.featured || 'false');
  document.getElementById('productStatus').value = item.status || 'active';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
async function initSellerLoginPage() {
  const form = document.getElementById('sellerLoginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('sellerEmail');
    const passwordEl = document.getElementById('sellerPassword');
    const loginValue = emailEl ? emailEl.value.trim() : '';
    const res = await apiPost({ action: 'sellerLogin', email: loginValue, login: loginValue, password: passwordEl ? passwordEl.value : '' });
    if (res.success) { saveSellerSession(res.data || res.seller); setText('sellerMsg', 'ورود فروشنده موفق بود.'); window.location.assign('seller-dashboard.html'); }
    else setText('sellerMsg', res.message || 'ورود ناموفق', '#b42318');
  });
}
async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }

  applySellerBranding(session);

  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);

    const stats = statsRes.stats || { products: 0, activeProducts: 0, orders: 0, sales: 0, net: 0, marketplaceProfit: 0, todaySales: 0, monthSales: 0 };
    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);

    renderSellerStatsCards(stats, calcSellerFinance(orders, range, dateFrom, dateTo), sellerRangeText(range));
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);
    setVal('sellerTodaySalesValue', money(stats.todaySales || 0));
    setVal('sellerAvgOrderValue', money(finance.avgOrder || 0));
    setVal('sellerMarketplaceProfitValue', money(stats.marketplaceProfit || finance.marketplaceProfit || 0));
    setVal('sellerNetValue', money(stats.net || finance.sellerProfit || 0));
    setVal('sellerRangeTextValue', sellerRangeText(range));
    setVal('sellerMonthSalesValue', money(stats.monthSales || 0));
  };

  document.getElementById('sellerProductsSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });

  await refresh();

  const form = document.getElementById('productForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        action:'saveProduct',
        productId:document.getElementById('productId').value.trim(),
        sellerId:session.sellerId,
        sellerName:session.storeName || session.ownerName || 'Seller',
        name:document.getElementById('productName').value,
        description:document.getElementById('productDescription').value,
        category:document.getElementById('productCategory').value,
        price:document.getElementById('productPrice').value,
        discountPrice:document.getElementById('productDiscountPrice').value,
        stock:document.getElementById('productStock').value,
        imageUrl:document.getElementById('productImageUrl').value,
        galleryImages:document.getElementById('productGalleryImages')?.value || '',
        featured:document.getElementById('productFeatured').value,
        status:document.getElementById('productStatus').value
      };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) {
        showToast('محصول فروشنده ذخیره شد.');
        setTimeout(() => location.reload(), 600);
      }
    });
  }
}


/* ===== Admin Pro ===== */
function adminRangeText(value) {
  return ({today:'امروز', month:'این ماه', year:'امسال', all:'از ابتدا تاکنون', custom:'بازه دلخواه'})[value] || value;
}
function withinAdminRange(value, range, fromDate, toDate) {
  const d = new Date(value || 0);
  if (isNaN(d.getTime())) return range === 'all';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === 'today') return d >= startToday;
  if (range === 'month') return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (range === 'year') return d.getFullYear() === now.getFullYear();
  if (range === 'custom') {
    const from = fromDate ? new Date(fromDate + 'T00:00:00') : null;
    const to = toDate ? new Date(toDate + 'T23:59:59') : null;
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  }
  return true;
}
function calcAdminFinance(orders, range, fromDate, toDate) {
  const filtered = orders.filter(x => withinAdminRange(x.createdAt, range, fromDate, toDate));
  const totalDeals = filtered.reduce((s,x)=>s + Number(x.totalAmount || 0), 0);
  const sellerShare = filtered.reduce((s,x)=>s + Number(x.sellerShare || 0), 0);
  const siteShare = filtered.reduce((s,x)=>s + Number(x.marketplaceShare || 0), 0);
  const count = filtered.length;
  const avgOrder = count ? totalDeals / count : 0;
  return { filtered, count, totalDeals, sellerShare, siteShare, avgOrder };
}
function renderAdminStats(stats, finance, rangeLabel) {
  const el = document.getElementById('adminStats');
  if (!el) return;
  el.innerHTML = `
    <div class="stat"><div>فروشنده‌ها</div><strong>${stats.sellers || 0}</strong><small>کل فروشنده‌های ثبت‌شده</small></div>
    <div class="stat"><div>فروشنده‌های فعال</div><strong>${stats.activeSellers || 0}</strong><small>مجاز برای ورود و فروش</small></div>
    <div class="stat"><div>درخواست‌های در انتظار</div><strong>${stats.pendingSellers || 0}</strong><small>نیازمند بررسی ادمین</small></div>
    <div class="stat"><div>کل معاملات</div><strong>${money(finance.totalDeals || 0)}</strong><small>در بازه ${rangeLabel}</small></div>
  `;
  const fx = document.getElementById('adminFinanceHighlights');
  if (fx) {
    fx.innerHTML = `
      <div class="stat"><div>سهم سایت</div><strong>${money(finance.siteShare || 0)}</strong><small>عایدی مارکت‌پلیس</small></div>
      <div class="stat"><div>سهم فروشنده‌ها</div><strong>${money(finance.sellerShare || 0)}</strong><small>مجموع عایدی فروشنده‌ها</small></div>
      <div class="stat"><div>تعداد سفارش‌ها</div><strong>${finance.count || 0}</strong><small>سفارش‌های همین بازه</small></div>
      <div class="stat"><div>میانگین هر سفارش</div><strong>${money(finance.avgOrder || 0)}</strong><small>تحلیل ارزش سفارش‌ها</small></div>
      <div class="stat"><div>محصولات</div><strong>${stats.products || 0}</strong><small>کل محصولات ثبت‌شده</small></div>
      <div class="stat"><div>بازه فعال</div><strong>${rangeLabel}</strong><small>قابل تغییر از فیلتر بالا</small></div>
    `;
  }
}
function renderAdminSellers(items) {
  const el = document.getElementById('adminSellersTable'); if (!el) return;
  const keyword = normalizeFa(document.getElementById('adminSellerSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.storeName, item.ownerName, item.phone, item.email, item.idNumber, item.statusFa || item.status].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>فروشنده‌ای پیدا نشد.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>فروشگاه</th><th>مالک</th><th>تماس</th><th>ایمیل</th><th>تذکره</th><th>وضعیت</th><th>مالی کوتاه</th><th>عملیات</th></tr></thead><tbody>${rows.map(item => {
    const orders = (typeof localOrders === 'function' ? localOrders() : []).filter(o => String(o.sellerId) === String(item.sellerId));
    const sales = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    const sellerShare = orders.reduce((s,o)=>s+Number(o.sellerShare||0),0);
    const sid = String(item.sellerId || '').replaceAll("'", "\\'");
    return `<tr><td><strong>${esc(item.storeName || '-')}</strong><br><small>${esc(item.city || '')}</small></td><td>${esc(item.ownerName || '-')}</td><td>${esc(item.phone || '-')}</td><td>${esc(item.email || '-')}</td><td>${esc(item.idNumber || '-')}</td><td><span class="seller-status-pill">${esc(item.statusFa || item.status || '-')}</span></td><td><small>فروش: ${money(sales)}<br>سهم فروشنده: ${money(sellerShare)}</small></td><td><div class="seller-approval-actions"><a class="btn-secondary" href="admin-seller-detail.html?id=${encodeURIComponent(item.sellerId)}">صفحه فروشنده</a><button class="btn-primary" onclick="changeSellerStatus('${sid}', 'فعال')">تأیید</button><button class="btn-secondary" onclick="changeSellerStatus('${sid}', 'در انتظار')">در انتظار</button><button class="btn-ghost" onclick="changeSellerStatus('${sid}', 'غیرفعال')">غیرفعال</button></div></td></tr>`;
  }).join('')}</tbody></table></div>`;
}
function renderAdminOrders(items) {
  const el = document.getElementById('adminOrdersTable'); if (!el) return;
  const keyword = normalizeFa(document.getElementById('adminOrdersSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.orderId, item.customerName, item.orderStatusFa || item.orderStatus, item.deliveryStatusFa || item.deliveryStatus, item.paymentMethodFa || item.paymentMethod].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>سفارشی پیدا نشد.</p>'; return; }
  el.innerHTML = `<div class="table-wrap-scroll"><table class="table"><thead><tr><th>کد سفارش</th><th>مشتری</th><th>کل مبلغ</th><th>سهم فروشنده</th><th>سهم سایت</th><th>وضعیت سفارش</th><th>وضعیت ارسال</th><th>پرداخت</th></tr></thead><tbody>${rows.map(item => `<tr><td>${esc(item.orderId)}</td><td>${esc(item.customerName || '-')}</td><td>${money(item.totalAmount || 0)}</td><td>${money(item.sellerShare || 0)}</td><td>${money(item.marketplaceShare || 0)}</td><td><span class="status-pill">${esc(item.orderStatusFa || item.orderStatus || '-')}</span></td><td><span class="status-pill">${esc(item.deliveryStatusFa || item.deliveryStatus || '-')}</span></td><td>${esc(item.paymentMethodFa || item.paymentMethod || '-')}</td></tr>`).join('')}</tbody></table></div><div class="admin-finance-note"><span class="commission-chip">سهم سایت = کل سفارش - سهم فروشنده</span><span>جدول اسکرولی است و برای مانیتورینگ معاملات و کمیسیون طراحی شده است.</span></div>`;
}
async function changeSellerStatus(sellerId, status) {
  const res = await apiPost({ action:'setSellerStatus', sellerId, status });
  showToast(res.success ? (res.message || 'وضعیت فروشنده به‌روزرسانی شد.') : (res.message || 'تغییر وضعیت انجام نشد.'), res.success ? 'success' : 'error');
  if (res.success) await loadAdminDashboardPage();
}
async function loadAdminDashboardPage() {
  const root = document.getElementById('adminRoot');
  if (!root) return;
  const rangeSelect = document.getElementById('adminRangeSelect');
  const fromEl = document.getElementById('adminDateFrom');
  const toEl = document.getElementById('adminDateTo');
  const applyBtn = document.getElementById('applyAdminRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, sellersRes, ordersRes] = await Promise.all([
      apiGet('getAdminDashboard', { range, dateFrom, dateTo }),
      apiGet('getAdminSellers'),
      apiGet('getAdminOrders', { range, dateFrom, dateTo })
    ]);
    const stats = statsRes.stats || {};
    const sellers = safeList(sellersRes);
    const orders = safeList(ordersRes);
    const finance = calcAdminFinance(orders, range, dateFrom, dateTo);
    renderAdminStats(stats, finance, adminRangeText(range));
    renderAdminSellers(sellers);
    renderAdminOrders(finance.filtered);
  };

  document.getElementById('adminSellerSearch')?.addEventListener('input', refresh);
  document.getElementById('adminOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });

  await refresh();
}


/* ===== Seller Orders Management Final ===== */
function sellerOrderStatusOptions(current) {
  const options = ['در انتظار','تأیید شده','در حال آماده‌سازی','ارسال شد','تحویل شد','لغو شد'];
  return options.map(v => `<option value="${v}" ${String(current || '') === v ? 'selected' : ''}>${v}</option>`).join('');
}
function sellerDeliveryStatusOptions(current) {
  const options = ['در حال آماده‌سازی','آماده ارسال','ارسال شد','در مسیر','تحویل شد','لغو شد'];
  return options.map(v => `<option value="${v}" ${String(current || '') === v ? 'selected' : ''}>${v}</option>`).join('');
}
function renderSellerManageOrders(items) {
  const el = document.getElementById('sellerManageOrdersTable');
  if (!el) return;
  const keyword = normalizeFa(document.getElementById('sellerManageOrdersSearch')?.value || '');
  const rows = (items || []).filter(item => {
    const hay = normalizeFa([
      item.orderId, item.productName, item.customerName, item.phone, item.address, item.city,
      item.itemStatusFa || item.itemStatus, item.deliveryStatusFa || item.deliveryStatus, item.trackingCode
    ].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) {
    el.innerHTML = '<p>سفارشی برای مدیریت پیدا نشد.</p>';
    return;
  }
  el.innerHTML = rows.map(item => `
    <div class="order-manage-card">
      <div class="order-manage-top">
        <div>
          <strong>کد سفارش: ${esc(item.orderId)}</strong>
          <div class="mini-muted">محصول: ${esc(item.productName || '-')}</div>
        </div>
        <div class="order-customer-box">
          <div><strong>مشتری:</strong> ${esc(item.customerName || '-')}</div>
          <div><strong>تماس:</strong> ${esc(item.phone || '-')}</div>
          <div><strong>شهر:</strong> ${esc(item.city || '-')}</div>
          <div><strong>آدرس:</strong> ${esc(item.address || '-')}</div>
        </div>
      </div>
      <div class="order-manage-grid">
        <div><strong>تعداد:</strong> ${Number(item.quantity || 0).toLocaleString('fa-IR')}</div>
        <div><strong>مبلغ:</strong> ${money(item.subtotal || 0)}</div>
        <div><strong>وضعیت سفارش:</strong> <span class="status-pill">${esc(item.itemStatusFa || item.itemStatus || '-')}</span></div>
        <div><strong>وضعیت ارسال:</strong> <span class="status-pill">${esc(item.deliveryStatusFa || item.deliveryStatus || '-')}</span></div>
        <div><strong>رهگیری:</strong> ${esc(item.trackingCode || 'ثبت نشده')}</div>
        <div class="order-manage-actions">
          <select id="itemStatus_${esc(item.orderItemId)}">${sellerOrderStatusOptions(item.itemStatusFa || item.itemStatus)}</select>
          <select id="deliveryStatus_${esc(item.orderItemId)}">${sellerDeliveryStatusOptions(item.deliveryStatusFa || item.deliveryStatus)}</select>
          <input id="trackingCode_${esc(item.orderItemId)}" type="text" placeholder="کد رهگیری" value="${esc(item.trackingCode || '')}">
          <button class="btn-primary seller-save-order-btn" data-order-item-id="${esc(item.orderItemId)}">ذخیره تغییرات</button>
        </div>
      </div>
    </div>
  `).join('');
  el.querySelectorAll('.seller-save-order-btn').forEach(btn => {
    btn.addEventListener('click', () => updateSellerOrder(btn.dataset.orderItemId));
  });
}
async function updateSellerOrder(orderItemId) {
  const itemStatus = document.getElementById(`itemStatus_${orderItemId}`)?.value || '';
  const deliveryStatus = document.getElementById(`deliveryStatus_${orderItemId}`)?.value || '';
  const trackingCode = document.getElementById(`trackingCode_${orderItemId}`)?.value || '';
  const res = await apiPost({ action: 'updateSellerOrderItem', orderItemId, itemStatus, deliveryStatus, trackingCode });
  showToast(res.success ? (res.message || 'سفارش به‌روزرسانی شد.') : (res.message || 'به‌روزرسانی انجام نشد.'), res.success ? 'success' : 'error');
  if (res.success) await loadSellerDashboardPage();
}
async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }

  applySellerBranding(session);

  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);

    const stats = statsRes.stats || { products: 0, activeProducts: 0, orders: 0, sales: 0, net: 0, marketplaceProfit: 0, todaySales: 0, monthSales: 0 };
    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);

    renderSellerStatsCards(stats, calcSellerFinance(orders, range, dateFrom, dateTo), sellerRangeText(range));
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);
    setVal('sellerTodaySalesValue', money(stats.todaySales || 0));
    setVal('sellerAvgOrderValue', money(finance.avgOrder || 0));
    setVal('sellerMarketplaceProfitValue', money(stats.marketplaceProfit || finance.marketplaceProfit || 0));
    setVal('sellerNetValue', money(stats.net || finance.sellerProfit || 0));
    setVal('sellerRangeTextValue', sellerRangeText(range));
    setVal('sellerMonthSalesValue', money(stats.monthSales || 0));
  };

  document.getElementById('sellerProductsSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });

  await refresh();

  const form = document.getElementById('productForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        action:'saveProduct',
        productId:document.getElementById('productId').value.trim(),
        sellerId:session.sellerId,
        sellerName:session.storeName || session.ownerName || 'Seller',
        name:document.getElementById('productName').value,
        description:document.getElementById('productDescription').value,
        category:document.getElementById('productCategory').value,
        price:document.getElementById('productPrice').value,
        discountPrice:document.getElementById('productDiscountPrice').value,
        stock:document.getElementById('productStock').value,
        imageUrl:document.getElementById('productImageUrl').value,
        galleryImages:document.getElementById('productGalleryImages')?.value || '',
        featured:document.getElementById('productFeatured').value,
        status:document.getElementById('productStatus').value
      };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) {
        showToast('محصول فروشنده ذخیره شد.');
        setTimeout(() => location.reload(), 600);
      }
    });
  }
}


/* SELLER_PHASE1_FIX1 */
function renderSellerStatsCards(stats, finance, rangeLabel) {
  const statsEl = document.getElementById('sellerStats');
  if (!statsEl) return;
  statsEl.innerHTML = `
    <div class="stat"><div>کل محصولات</div><strong>${Number(stats.products || 0).toLocaleString('fa-IR')}</strong><small>همه محصولات ثبت‌شده فروشنده</small></div>
    <div class="stat"><div>محصولات فعال</div><strong>${Number(stats.activeProducts || 0).toLocaleString('fa-IR')}</strong><small>قابل نمایش برای مشتریان</small></div>
    <div class="stat"><div>سفارش‌ها</div><strong>${Number(finance.orders || 0).toLocaleString('fa-IR')}</strong><small>در بازه ${rangeLabel}</small></div>
    <div class="stat"><div>فروش ناخالص</div><strong>${money(finance.grossSales || 0)}</strong><small>مجموع فروش کالاها</small></div>
  `;
}

async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }

  if (typeof applySellerBranding === 'function') applySellerBranding(session);

  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';

    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);

    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);

    const backendStats = statsRes.stats || {};
    const computedProducts = products.length;
    const computedActiveProducts = products.filter(p => {
      const s = String(p.statusFa || p.status || '').trim();
      return s === 'فعال' || s.toLowerCase() === 'active';
    }).length;

    const stats = {
      products: computedProducts,
      activeProducts: computedActiveProducts,
      orders: backendStats.orders || 0,
      sales: backendStats.sales || 0,
      net: backendStats.net || 0,
      marketplaceProfit: backendStats.marketplaceProfit || 0,
      todaySales: backendStats.todaySales || 0,
      monthSales: backendStats.monthSales || 0
    };

    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);

    renderSellerStatsCards(stats, finance, sellerRangeText(range));
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setVal('sellerTodaySalesValue', money(stats.todaySales || 0));
    setVal('sellerAvgOrderValue', money(finance.avgOrder || 0));
    setVal('sellerMarketplaceProfitValue', money(stats.marketplaceProfit || finance.marketplaceProfit || 0));
    setVal('sellerNetValue', money(stats.net || finance.sellerProfit || 0));
    setVal('sellerRangeTextValue', sellerRangeText(range));
    setVal('sellerMonthSalesValue', money(stats.monthSales || 0));
  };

  document.getElementById('sellerProductsSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });

  await refresh();

  const form = document.getElementById('productForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        action:'saveProduct',
        productId:document.getElementById('productId').value.trim(),
        sellerId:session.sellerId,
        sellerName:session.storeName || session.ownerName || 'Seller',
        name:document.getElementById('productName').value,
        description:document.getElementById('productDescription').value,
        category:document.getElementById('productCategory').value,
        price:document.getElementById('productPrice').value,
        discountPrice:document.getElementById('productDiscountPrice').value,
        stock:document.getElementById('productStock').value,
        imageUrl:document.getElementById('productImageUrl').value,
        galleryImages:document.getElementById('productGalleryImages')?.value || '',
        featured:document.getElementById('productFeatured').value,
        status:document.getElementById('productStatus').value
      };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) {
        showToast('محصول فروشنده ذخیره شد.');
        setTimeout(() => location.reload(), 600);
      }
    });
  }
}



/* SELLER_PHASE1_FIX2 */
function sellerOrderStatusOptions(current) {
  const options = ['در انتظار','تأیید شده','در حال آماده‌سازی','ارسال شد','تحویل شد','لغو شد'];
  return options.map(v => `<option value="${v}" ${String(current||'')===v?'selected':''}>${v}</option>`).join('');
}
function sellerDeliveryStatusOptions(current) {
  const options = ['در حال آماده‌سازی','آماده ارسال','ارسال شد','در مسیر','تحویل شد','لغو شد'];
  return options.map(v => `<option value="${v}" ${String(current||'')===v?'selected':''}>${v}</option>`).join('');
}
function renderSellerManageOrders(items) {
  const el = document.getElementById('sellerManageOrdersTable');
  if (!el) return;
  const keyword = normalizeFa(document.getElementById('sellerManageOrdersSearch')?.value || '');
  const rows = items.filter(item => {
    const hay = normalizeFa([item.orderId,item.productName,item.customerName,item.phone,item.address,item.city,item.itemStatusFa||item.itemStatus,item.deliveryStatusFa||item.deliveryStatus,item.trackingCode].join(' '));
    return !keyword || hay.includes(keyword);
  });
  if (!rows.length) { el.innerHTML = '<p>فعلاً سفارشی برای مدیریت پیدا نشد.</p>'; return; }
  el.innerHTML = rows.map(item => `
    <div class="order-manage-card">
      <div class="order-manage-top">
        <div><strong>کد سفارش: ${esc(item.orderId || '-')}</strong><div class="mini-muted">محصول: ${esc(item.productName || '-')}</div></div>
        <div class="order-customer-box"><div><strong>مشتری:</strong> ${esc(item.customerName || '-')}</div><div><strong>تماس:</strong> ${esc(item.phone || '-')}</div><div><strong>شهر:</strong> ${esc(item.city || '-')}</div><div><strong>آدرس:</strong> ${esc(item.address || '-')}</div></div>
      </div>
      <div class="order-manage-grid" style="display:grid;grid-template-columns:1.2fr .9fr .9fr .9fr .9fr 1.2fr;gap:10px;align-items:center">
        <div><strong>تعداد:</strong> ${Number(item.quantity || 0).toLocaleString('fa-IR')}</div>
        <div><strong>مبلغ:</strong> ${money(item.subtotal || 0)}</div>
        <div><strong>وضعیت سفارش:</strong> <span class="status-pill">${esc(item.itemStatusFa || item.itemStatus || '-')}</span></div>
        <div><strong>وضعیت ارسال:</strong> <span class="status-pill">${esc(item.deliveryStatusFa || item.deliveryStatus || '-')}</span></div>
        <div><strong>رهگیری:</strong> ${esc(item.trackingCode || 'ثبت نشده')}</div>
        <div class="order-manage-actions">
          <select id="itemStatus_${item.orderItemId}">${sellerOrderStatusOptions(item.itemStatusFa || item.itemStatus)}</select>
          <select id="deliveryStatus_${item.orderItemId}">${sellerDeliveryStatusOptions(item.deliveryStatusFa || item.deliveryStatus)}</select>
          <input id="trackingCode_${item.orderItemId}" type="text" placeholder="کد رهگیری" value="${esc(item.trackingCode || '')}">
          <button class="btn-primary" type="button" data-order-item-id="${esc(item.orderItemId)}">ذخیره تغییرات</button>
        </div>
      </div>
    </div>`).join('');
  el.querySelectorAll('button[data-order-item-id]').forEach(btn => {
    btn.addEventListener('click', () => updateSellerOrder(btn.getAttribute('data-order-item-id')));
  });
}
async function updateSellerOrder(orderItemId) {
  const itemStatus = document.getElementById(`itemStatus_${orderItemId}`)?.value || '';
  const deliveryStatus = document.getElementById(`deliveryStatus_${orderItemId}`)?.value || '';
  const trackingCode = document.getElementById(`trackingCode_${orderItemId}`)?.value || '';
  const res = await apiPost({ action:'updateSellerOrderItem', orderItemId, itemStatus, deliveryStatus, trackingCode });
  showToast(res.success ? (res.message || 'سفارش به‌روزرسانی شد.') : (res.message || 'به‌روزرسانی انجام نشد.'), res.success ? 'success' : 'error');
  if (res.success && res.trackingCode && document.getElementById(`trackingCode_${orderItemId}`)) {
    document.getElementById(`trackingCode_${orderItemId}`).value = res.trackingCode;
  }
  if (res.success) await loadSellerDashboardPage();
}
function _fmtMoneyVal(v){ return money(Number(v||0)); }
function _isDateToday(s){ if(!s) return false; const d=new Date(s); const n=new Date(); return d.getFullYear()===n.getFullYear() && d.getMonth()===n.getMonth() && d.getDate()===n.getDate(); }
function _isDateThisMonth(s){ if(!s) return false; const d=new Date(s); const n=new Date(); return d.getFullYear()===n.getFullYear() && d.getMonth()===n.getMonth(); }
async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) { root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>'; return; }
  if (typeof applySellerBranding === 'function') applySellerBranding(session);
  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');
  const scrollBtn = document.getElementById('sellerScrollTopBtn');
  if (scrollBtn && !scrollBtn.dataset.bound) { scrollBtn.dataset.bound='1'; scrollBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'})); }
  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);
    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);
    const backendStats = statsRes.stats || {};
    const computedProducts = products.length;
    const computedActiveProducts = products.filter(p => { const s = String(p.statusFa || p.status || '').trim(); return s === 'فعال' || s.toLowerCase() === 'active'; }).length;
    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);
    const todaySales = orders.filter(x => _isDateToday(x.createdAt)).reduce((s,x)=>s+Number(x.subtotal||0),0);
    const monthSales = orders.filter(x => _isDateThisMonth(x.createdAt)).reduce((s,x)=>s+Number(x.subtotal||0),0);
    const stats = { products: computedProducts, activeProducts: computedActiveProducts, orders: finance.orders, sales: finance.grossSales, net: backendStats.net || finance.sellerProfit, marketplaceProfit: backendStats.marketplaceProfit || finance.marketplaceProfit, todaySales: backendStats.todaySales || todaySales, monthSales: backendStats.monthSales || monthSales };
    renderSellerStatsCards(stats, finance, sellerRangeText(range));
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);
    renderSellerManageOrders(orders);
    const setVal = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    setVal('sellerTodaySalesValue', _fmtMoneyVal(stats.todaySales));
    setVal('sellerAvgOrderValue', _fmtMoneyVal(finance.avgOrder));
    setVal('sellerMarketplaceProfitValue', _fmtMoneyVal(stats.marketplaceProfit));
    setVal('sellerNetValue', _fmtMoneyVal(stats.net));
    setVal('sellerRangeTextValue', sellerRangeText(range));
    setVal('sellerMonthSalesValue', _fmtMoneyVal(stats.monthSales));
  };
  document.getElementById('sellerProductsSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerOrdersSearch')?.addEventListener('input', refresh);
  document.getElementById('sellerManageOrdersSearch')?.addEventListener('input', refresh);
  applyBtn?.addEventListener('click', refresh);
  rangeSelect?.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });
  await refresh();
  const form = document.getElementById('productForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = { action:'saveProduct', productId:document.getElementById('productId').value.trim(), sellerId:session.sellerId, sellerName:session.storeName || session.ownerName || 'Seller', name:document.getElementById('productName').value, description:document.getElementById('productDescription').value, category:document.getElementById('productCategory').value, price:document.getElementById('productPrice').value, discountPrice:document.getElementById('productDiscountPrice').value, stock:document.getElementById('productStock').value, imageUrl:document.getElementById('productImageUrl').value, galleryImages:document.getElementById('productGalleryImages')?.value || '', featured:document.getElementById('productFeatured').value, status:document.getElementById('productStatus').value };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) { showToast('محصول فروشنده ذخیره شد.'); setTimeout(() => location.reload(), 600); }
    });
  }
}


/* ===== Seller Professional Dashboard Final UI ===== */
window.__sellerDashboardCache = { products: [], orders: [], reports: [], stats: {}, finance: {} };
function sellerStatusChip(text) {
  const v = String(text || '-');
  const soft = ['فعال','تحویل شد','آماده ارسال','ارسال شد'].includes(v) ? '' : ' soft';
  return `<span class="seller-badge${soft}">${esc(v)}</span>`;
}
function sellerCommissionRate(session) {
  const raw = Number(session?.commissionRate ?? session?.marketplacePercent ?? 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 10;
}
function renderSellerTopStats(session, stats, finance, orders, products) {
  const el = document.getElementById('sellerTopStats');
  if (!el) return;
  const newOrders = orders.filter(x => ['جدید','در انتظار','pending','new'].includes(String(x.itemStatusFa || x.itemStatus || '').trim()) || ['در حال آماده‌سازی','آماده ارسال'].includes(String(x.deliveryStatusFa || x.deliveryStatus || '').trim())).length;
  el.innerHTML = `
    <div class="seller-stat-card"><div class="label">فروش امروز</div><strong>${money(stats.todaySales || 0)}</strong><small>مرور سریع عملکرد امروز</small></div>
    <div class="seller-stat-card"><div class="label">سفارش‌های نیازمند پیگیری</div><strong>${newOrders.toLocaleString('fa-IR')}</strong><small>سفارش‌های تازه و در انتظار اقدام</small></div>
    <div class="seller-stat-card"><div class="label">کل محصولات</div><strong>${products.length.toLocaleString('fa-IR')}</strong><small>${(stats.activeProducts || 0).toLocaleString('fa-IR')} محصول فعال</small></div>
    <div class="seller-stat-card"><div class="label">درآمد این ماه</div><strong>${money(stats.net || finance.sellerProfit || 0)}</strong><small>سهم خالص فروشنده پس از کسر سهم مارکت‌پلیس</small></div>`;
}
function renderSellerOverviewPanels(session, products, orders, reports, stats, finance) {
  const recentEl = document.getElementById('sellerRecentOrders');
  const lowStockEl = document.getElementById('sellerLowStock');
  const activityEl = document.getElementById('sellerRecentActivity');
  if (recentEl) {
    const recent = [...orders].sort((a,b)=> new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,4);
    recentEl.innerHTML = recent.length ? `<div class="seller-mini-list">${recent.map(item => `
      <div class="seller-mini-item">
        <div><strong>${esc(item.productName || 'محصول')}</strong><div class="meta">کد سفارش: ${esc(item.orderId || '-')}<br>تعداد: ${Number(item.quantity || 0).toLocaleString('fa-IR')} | مبلغ: ${money(item.subtotal || 0)}</div></div>
        <div>${sellerStatusChip(item.deliveryStatusFa || item.itemStatusFa || item.deliveryStatus || item.itemStatus)}</div>
      </div>`).join('')}</div>` : '<p class="mini-muted">فعلاً سفارشی برای نمایش نیست.</p>';
  }
  if (lowStockEl) {
    const low = [...products].filter(x => Number(x.stock || 0) <= 5).sort((a,b)=>Number(a.stock||0)-Number(b.stock||0)).slice(0,5);
    lowStockEl.innerHTML = low.length ? `<div class="seller-mini-list">${low.map(item => `
      <div class="seller-mini-item">
        <div><strong>${esc(item.name || '-')}</strong><div class="meta">دسته: ${esc(item.category || '-')}<br>قیمت: ${money(item.discountPrice || item.price || 0)}</div></div>
        <div>${sellerStatusChip((Number(item.stock||0)).toLocaleString('fa-IR') + ' عدد')}</div>
      </div>`).join('')}</div>` : '<p class="mini-muted">هیچ محصول کم‌موجودی پیدا نشد.</p>';
  }
  if (activityEl) {
    const items = [];
    items.push(`فروش این ماه شما ${money(stats.monthSales || finance.grossSales || 0)} بوده است.`);
    items.push(`سهم مارکت‌پلیس از همین بازه ${money(stats.marketplaceProfit || finance.marketplaceProfit || 0)} است.`);
    if (products.length) items.push(`آخرین شمارش محصولات: ${products.length.toLocaleString('fa-IR')} محصول در فروشگاه شما ثبت شده است.`);
    if (reports.length) items.push(`گزارش ماهانه فعال است و آخرین گزارش برای ${esc(reports[0].month || 'بازه اخیر')} دیده می‌شود.`);
    activityEl.innerHTML = `<div class="activity-list">${items.map(t => `<div class="activity-item">${t}</div>`).join('')}</div>`;
  }
}
function bindSellerSearchHandlers() {
  const p = document.getElementById('sellerProductsSearch');
  const o = document.getElementById('sellerOrdersSearch');
  const m = document.getElementById('sellerManageOrdersSearch');
  if (p && !p.dataset.boundPro) { p.dataset.boundPro='1'; p.addEventListener('input', ()=> renderSellerProducts(window.__sellerDashboardCache.products || [])); }
  if (o && !o.dataset.boundPro) { o.dataset.boundPro='1'; o.addEventListener('input', ()=> renderSellerOrders(window.__sellerDashboardCache.orders || [])); }
  if (m && !m.dataset.boundPro) { m.dataset.boundPro='1'; m.addEventListener('input', ()=> renderSellerManageOrders(window.__sellerDashboardCache.orders || [])); }
}
async function loadSellerDashboardPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }
  if (typeof applySellerBranding === 'function') applySellerBranding(session);
  const welcomeTitle = document.getElementById('sellerWelcomeTitle');
  const welcomeText = document.getElementById('sellerWelcomeText');
  if (welcomeTitle) welcomeTitle.textContent = session.storeName || session.ownerName || 'فروشگاه شما';
  if (welcomeText) welcomeText.textContent = `مرور سریع فروش، سفارش‌ها و محصولات ${session.storeName || 'فروشگاه شما'}`;

  const rangeSelect = document.getElementById('sellerRangeSelect');
  const fromEl = document.getElementById('sellerDateFrom');
  const toEl = document.getElementById('sellerDateTo');
  const applyBtn = document.getElementById('applySellerRangeBtn');

  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, productsRes, ordersRes, reportsRes] = await Promise.all([
      apiGet('getSellerDashboard', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerProducts', { sellerId: session.sellerId }),
      apiGet('getSellerOrders', { sellerId: session.sellerId, range, dateFrom, dateTo }),
      apiGet('getSellerMonthlyReports', { sellerId: session.sellerId, range, dateFrom, dateTo })
    ]);
    const products = safeList(productsRes);
    const orders = safeList(ordersRes);
    const reports = safeList(reportsRes);
    const backendStats = statsRes.stats || {};
    const finance = calcSellerFinance(orders, range, dateFrom, dateTo);
    const computedStats = {
      products: products.length,
      activeProducts: products.filter(p => ['active','فعال'].includes(String(p.status||p.statusFa||'').toLowerCase()) || String(p.statusFa||'').trim()==='فعال').length,
      todaySales: backendStats.todaySales || orders.filter(x => _isDateToday(x.createdAt)).reduce((s,x)=>s+Number(x.subtotal||0),0),
      monthSales: backendStats.monthSales || orders.filter(x => _isDateThisMonth(x.createdAt)).reduce((s,x)=>s+Number(x.subtotal||0),0),
      marketplaceProfit: backendStats.marketplaceProfit || finance.marketplaceProfit,
      net: backendStats.net || finance.sellerProfit
    };
    window.__sellerDashboardCache = { products, orders, reports, stats: computedStats, finance };
    renderSellerTopStats(session, computedStats, finance, orders, products);
    renderSellerOverviewPanels(session, products, orders, reports, computedStats, finance);
    renderSellerProducts(products);
    renderSellerOrders(orders);
    renderSellerReports(reports);
    renderSellerManageOrders(orders);
  };

  bindSellerSearchHandlers();
  if (applyBtn && !applyBtn.dataset.boundPro) { applyBtn.dataset.boundPro='1'; applyBtn.addEventListener('click', refresh); }
  if (rangeSelect && !rangeSelect.dataset.boundPro) {
    rangeSelect.dataset.boundPro='1';
    rangeSelect.addEventListener('change', () => {
      const custom = rangeSelect.value === 'custom';
      if (fromEl) fromEl.disabled = !custom;
      if (toEl) toEl.disabled = !custom;
      if (!custom) { if (fromEl) fromEl.value=''; if (toEl) toEl.value=''; }
      refresh();
    });
  }
  await refresh();

  const form = document.getElementById('productForm');
  if (form && !form.dataset.boundPro) {
    form.dataset.boundPro = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        action:'saveProduct',
        productId:document.getElementById('productId').value.trim(),
        sellerId:session.sellerId,
        sellerName:session.storeName || session.ownerName || 'Seller',
        name:document.getElementById('productName').value,
        description:document.getElementById('productDescription').value,
        category:document.getElementById('productCategory').value,
        price:document.getElementById('productPrice').value,
        discountPrice:document.getElementById('productDiscountPrice').value,
        stock:document.getElementById('productStock').value,
        imageUrl:document.getElementById('productImageUrl').value,
        galleryImages:document.getElementById('productGalleryImages')?.value || '',
        featured:document.getElementById('productFeatured').value,
        status:document.getElementById('productStatus').value
      };
      const res = await apiPost(payload);
      setText('productMsg', res.success ? 'محصول با موفقیت ذخیره شد.' : (res.message || 'خطا در ذخیره محصول'));
      if (res.success) { showToast('محصول فروشنده ذخیره شد.'); setTimeout(refresh, 500); }
    });
  }
}
async function loadSellerPartnershipPage() {
  const session = getSellerSession();
  const root = document.getElementById('sellerPartnershipRoot');
  if (!root) return;
  if (!session || !session.sellerId) {
    root.innerHTML = '<div class="card">ابتدا وارد حساب فروشنده شوید.</div>';
    return;
  }
  if (typeof applySellerBranding === 'function') applySellerBranding(session);
  const [statsRes, ordersRes] = await Promise.all([
    apiGet('getSellerDashboard', { sellerId: session.sellerId, range:'month' }),
    apiGet('getSellerOrders', { sellerId: session.sellerId, range:'all' })
  ]);
  const orders = safeList(ordersRes);
  const stats = statsRes.stats || {};
  const commission = sellerCommissionRate(session);
  const sellerShare = Math.max(0, 100 - commission);
  const gross = orders.reduce((s,x)=>s + Number(x.subtotal || 0), 0);
  const sellerIncome = orders.reduce((s,x)=>s + Number(x.sellerIncome || x.subtotal || 0), 0);
  const marketplaceIncome = Math.max(0, gross - sellerIncome);
  const pendingSettlement = orders.filter(x => !['تحویل شد','delivered'].includes(String(x.deliveryStatusFa || x.deliveryStatus || '').trim())).reduce((s,x)=>s + Number(x.sellerIncome || x.subtotal || 0), 0);
  const statsEl = document.getElementById('sellerPartnershipStats');
  if (statsEl) statsEl.innerHTML = `
    <div class="seller-stat-card"><div class="label">درصد فروشنده</div><strong>${sellerShare.toLocaleString('fa-IR')}٪</strong><small>سهم فعلی فروشنده از فروش‌ها</small></div>
    <div class="seller-stat-card"><div class="label">درصد مارکت‌پلیس</div><strong>${commission.toLocaleString('fa-IR')}٪</strong><small>کمیسیون فعلی پلتفرم</small></div>
    <div class="seller-stat-card"><div class="label">درآمد قابل تسویه</div><strong>${money(pendingSettlement || sellerIncome)}</strong><small>برآورد قابل پیگیری برای تسویه</small></div>
    <div class="seller-stat-card"><div class="label">کل فروش ثبت‌شده</div><strong>${money(gross)}</strong><small>مبنای تقسیم درآمد در سیستم</small></div>`;
  const title = document.getElementById('partnershipStoreTitle');
  if (title) title.textContent = `همکاری ${session.storeName || 'فروشگاه شما'} با sericamarket`;
  const splitEl = document.getElementById('sellerRevenueSplit');
  if (splitEl) splitEl.innerHTML = `
    <div class="partnership-box">
      <div class="partnership-row"><span>مبنای نمونه برای فروش ۱۰۰۰ افغانی</span><strong>۱۰۰۰ افغانی</strong></div>
      <div class="revenue-split-visual">
        <div class="revenue-split-card"><span class="label">سهم فروشنده</span><strong>${(1000*(sellerShare/100)).toLocaleString('fa-IR')} افغانی</strong><small>${sellerShare.toLocaleString('fa-IR')}٪ از فروش</small></div>
        <div class="revenue-split-card"><span class="label">سهم sericamarket</span><strong>${(1000*(commission/100)).toLocaleString('fa-IR')} افغانی</strong><small>${commission.toLocaleString('fa-IR')}٪ کمیسیون</small></div>
      </div>
      <div class="partnership-row"><span>جمع سهم فروشنده تا امروز</span><strong>${money(sellerIncome)}</strong></div>
      <div class="partnership-row"><span>جمع سهم مارکت‌پلیس تا امروز</span><strong>${money(marketplaceIncome)}</strong></div>
    </div>`;
  const settleEl = document.getElementById('sellerSettlementInfo');
  if (settleEl) settleEl.innerHTML = `
    <div class="partnership-box">
      <div class="partnership-row"><span>مدل پیشنهادی تسویه</span><strong>هفتگی یا توافقی</strong></div>
      <div class="partnership-row"><span>وضعیت حساب</span><strong>${esc(session.statusFa || session.status || 'فعال')}</strong></div>
      <div class="partnership-row"><span>درآمد در انتظار پیگیری</span><strong>${money(pendingSettlement || 0)}</strong></div>
      <div class="partnership-row"><span>توضیح</span><strong>بعد از تکمیل و تحویل سفارش‌ها، مبلغ فروشنده برای تسویه آماده می‌شود.</strong></div>
    </div>`;
  const rulesEl = document.getElementById('sellerRulesList');
  if (rulesEl) {
    const rules = [
      'فروشنده مسئول ثبت درست نام، قیمت، موجودی و تصویر محصول است.',
      'ارسال به‌موقع سفارش و پاسخگویی حرفه‌ای، امتیاز همکاری را بالا می‌برد.',
      'ثبت محصول ممنوع، تقلبی یا گمراه‌کننده می‌تواند باعث محدودیت حساب شود.',
      'درصد همکاری و مدل تسویه می‌تواند طبق توافق با ادمین تغییر کند.',
      'شفاف بودن موجودی و قیمت، مهم‌ترین شرط اعتماد مشتری و رشد فروش است.'
    ];
    rulesEl.innerHTML = `<div class="partnership-rule-list">${rules.map(r => `<div class="partnership-rule-item">${r}</div>`).join('')}</div>`;
  }
  const supportEl = document.getElementById('sellerSupportInfo');
  if (supportEl) supportEl.innerHTML = `
    <div class="partnership-box">
      <div class="partnership-row"><span>وضعیت مدارک</span><strong>در این نسخه به‌صورت دستی توسط ادمین تکمیل می‌شود</strong></div>
      <div class="partnership-row"><span>پشتیبانی واتساب</span><strong>پس از راه‌اندازی نهایی ثبت می‌شود</strong></div>
      <div class="partnership-row"><span>شماره تماس فروشنده</span><strong>${esc(session.phone || session.email || '-')}</strong></div>
      <div class="partnership-row"><span>نکته مهم</span><strong>برای تغییر درصد همکاری یا تسویه، با ادمین مارکت‌پلیس هماهنگ شود.</strong></div>
    </div>`;
}


/* ===== Admin Products PRO v3 - sericamarket ===== */
function adminIsFeaturedProduct(item){
  const v = normalizeFa(item.featured || item.isFeatured || '');
  return ['yes','true','1','بله','ویژه','featured'].includes(v);
}
function adminProductStatusLabel(item){
  const s = String(item.statusFa || item.status || 'active');
  return s === 'active' ? 'فعال' : s;
}
function buildAdminProductsFilters(products){
  const sellerSel=document.getElementById('adminProductSellerFilter');
  const catSel=document.getElementById('adminProductCategoryFilter');
  if(sellerSel && sellerSel.options.length<=1){
    const sellers=[...new Set(products.map(p=>p.sellerName||p.sellerId).filter(Boolean))].sort();
    sellerSel.innerHTML='<option value="">همه فروشنده‌ها</option>'+sellers.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');
  }
  if(catSel && catSel.options.length<=1){
    const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort();
    catSel.innerHTML='<option value="">همه دسته‌ها</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
  }
}
function renderAdminFeaturedStrip(products){
  const el=document.getElementById('adminFeaturedProductsStrip'); if(!el) return;
  const featured=products.filter(adminIsFeaturedProduct).slice(0,8);
  if(!featured.length){ el.innerHTML='<div class="admin-product-note">هنوز محصول ویژه انتخاب نشده است. از جدول پایین روی «ویژه کن» کلیک کنید.</div>'; return; }
  el.innerHTML=featured.map(p=>`<div class="admin-featured-card"><img src="${esc(p.imageUrl||'https://via.placeholder.com/90?text=sericamarket')}" alt="${esc(p.name||'')}"><div><strong>${esc(p.name||'محصول')}</strong><small>${esc(p.sellerName||p.sellerId||'-')} · ${money(p.discountPrice||p.price||0)}</small></div></div>`).join('');
}
function renderAdminProductsPro(products){
  const el=document.getElementById('adminProductsTable'); if(!el) return;
  buildAdminProductsFilters(products);
  renderAdminFeaturedStrip(products);
  const q=normalizeFa(document.getElementById('adminProductSearch')?.value||'');
  const seller=normalizeFa(document.getElementById('adminProductSellerFilter')?.value||'');
  const cat=normalizeFa(document.getElementById('adminProductCategoryFilter')?.value||'');
  const feat=document.getElementById('adminProductFeaturedFilter')?.value||'';
  const stockFilter=document.getElementById('adminProductStockFilter')?.value||'';
  let rows=products.filter(p=>{
    const hay=normalizeFa([p.name,p.nameEn,p.category,p.sellerName,p.sellerId,p.sku,p.tags,p.statusFa,p.status].join(' '));
    const stock=Number(p.stock||0);
    if(q && !hay.includes(q)) return false;
    if(seller && normalizeFa(p.sellerName||p.sellerId)!==seller) return false;
    if(cat && normalizeFa(p.category)!==cat) return false;
    if(feat==='featured' && !adminIsFeaturedProduct(p)) return false;
    if(feat==='normal' && adminIsFeaturedProduct(p)) return false;
    if(stockFilter==='available' && stock<=0) return false;
    if(stockFilter==='low' && !(stock>0 && stock<=5)) return false;
    if(stockFilter==='out' && stock>0) return false;
    return true;
  });
  if(!rows.length){ el.innerHTML='<p>محصولی مطابق جستجو پیدا نشد.</p>'; return; }
  el.innerHTML=`<div class="table-wrap-scroll"><table class="table"><thead><tr><th>تصویر</th><th>محصول</th><th>فروشنده</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th>ویژه</th><th>عملیات</th></tr></thead><tbody>${rows.map(p=>{
    const pid=String(p.productId||p.id||'').replaceAll("'","\\'");
    const featured=adminIsFeaturedProduct(p);
    const stock=Number(p.stock||0);
    const statusValue=String(p.status||'active');
    return `<tr><td><img class="admin-product-thumb" src="${esc(p.imageUrl||'https://via.placeholder.com/80?text=SM')}" alt="${esc(p.name||'')}"></td><td><strong>${esc(p.name||'-')}</strong><br><small>${esc(p.sku||p.productId||p.id||'')}</small></td><td>${esc(p.sellerName||p.sellerId||'-')}</td><td>${esc(p.category||'-')}</td><td>${hasDiscount(p)?renderPriceHtml(p):money(p.price||0)}</td><td><span class="${stock<=0?'danger-text':''}">${stock.toLocaleString('fa-IR')}</span></td><td>${esc(adminProductStatusLabel(p))}</td><td><span class="featured-pill ${featured?'':'off'}">${featured?'ویژه':'عادی'}</span></td><td><div class="admin-product-actions"><button class="btn-primary" onclick="adminToggleFeatured('${pid}', ${featured?'false':'true'})">${featured?'حذف از ویژه':'ویژه کن'}</button><a class="btn-secondary" href="admin-seller-detail.html?id=${encodeURIComponent(p.sellerId||'')}">صفحه فروشنده</a><a class="btn-ghost" href="product-details.html?id=${encodeURIComponent(p.productId||p.id||'')}">مشاهده</a><button class="btn-ghost" onclick="adminSetProductStatus('${pid}','${statusValue==='active'?'inactive':'active'}')">${statusValue==='active'?'غیرفعال':'فعال'}</button></div></td></tr>`;
  }).join('')}</tbody></table></div>`;
}
async function adminToggleFeatured(productId, featured){
  const res=await apiPost({action:'setProductFeatured', productId, featured: featured ? 'yes' : 'no'});
  showToast(res.success ? (featured?'محصول به محصولات ویژه رفت.':'محصول از ویژه‌ها حذف شد.') : (res.message||'عملیات انجام نشد.'), res.success?'success':'error');
  if(res.success) await loadAdminDashboardPage();
}
async function adminSetProductStatus(productId, status){
  const res=await apiPost({action:'setProductStatus', productId, status});
  showToast(res.success ? 'وضعیت محصول تغییر کرد.' : (res.message||'تغییر وضعیت انجام نشد.'), res.success?'success':'error');
  if(res.success) await loadAdminDashboardPage();
}
async function loadAdminDashboardPage() {
  const root = document.getElementById('adminRoot');
  if (!root) return;
  const rangeSelect = document.getElementById('adminRangeSelect');
  const fromEl = document.getElementById('adminDateFrom');
  const toEl = document.getElementById('adminDateTo');
  const applyBtn = document.getElementById('applyAdminRangeBtn');
  const refresh = async () => {
    const range = rangeSelect?.value || 'month';
    const dateFrom = fromEl?.value || '';
    const dateTo = toEl?.value || '';
    const [statsRes, sellersRes, ordersRes, productsRes] = await Promise.all([
      apiGet('getAdminDashboard', { range, dateFrom, dateTo }),
      apiGet('getAdminSellers'),
      apiGet('getAdminOrders', { range, dateFrom, dateTo }),
      apiGet('getProducts')
    ]);
    const stats = statsRes.stats || {};
    const sellers = safeList(sellersRes);
    const orders = safeList(ordersRes);
    const products = safeList(productsRes);
    const finance = calcAdminFinance(orders, range, dateFrom, dateTo);
    renderAdminStats(stats, finance, adminRangeText(range));
    renderAdminSellers(sellers);
    renderAdminProductsPro(products);
    renderAdminOrders(finance.filtered);
  };
  ['adminSellerSearch','adminOrdersSearch','adminProductSearch','adminProductSellerFilter','adminProductCategoryFilter','adminProductFeaturedFilter','adminProductStockFilter'].forEach(id=>{
    const el=document.getElementById(id); if(el && !el.dataset.adminBound){ el.dataset.adminBound='1'; el.addEventListener('input', refresh); el.addEventListener('change', refresh); }
  });
  if(applyBtn && !applyBtn.dataset.adminBound){applyBtn.dataset.adminBound='1'; applyBtn.addEventListener('click', refresh);}
  if(rangeSelect && !rangeSelect.dataset.adminBound){rangeSelect.dataset.adminBound='1'; rangeSelect.addEventListener('change', () => {
    const custom = rangeSelect.value === 'custom';
    if (fromEl) fromEl.disabled = !custom;
    if (toEl) toEl.disabled = !custom;
    if (!custom) { if (fromEl) fromEl.value = ''; if (toEl) toEl.value = ''; }
    refresh();
  });}
  await refresh();
}
(function(){
  const oldLocalPost = typeof localApiPost === 'function' ? localApiPost : null;
  if(!oldLocalPost) return;
  localApiPost = function(payload={}){
    if(payload.action==='setProductFeatured' || payload.action==='setProductStatus'){
      const products = localProducts();
      const idx = products.findIndex(p=>String(p.productId||p.id)===String(payload.productId));
      if(idx<0) return {success:false,message:'محصول پیدا نشد.'};
      if(payload.action==='setProductFeatured') products[idx].featured = payload.featured;
      if(payload.action==='setProductStatus') products[idx].status = payload.status;
      localWrite('serica_products_db', products);
      return {success:true,message:'محصول به‌روزرسانی شد.'};
    }
    return oldLocalPost(payload);
  }
})();


/* ===== Admin Home Campaign PRO v4 - Deal of Day + Featured Products ===== */
function adminFeaturedValue(item){ return normalizeFa(item.featured || item.isFeatured || ''); }
function adminIsDealProduct(item){ return ['deal','پیشنهاد امروز','today','daily','ویژه امروز'].includes(adminFeaturedValue(item)); }
function adminIsFeaturedProduct(item){
  const v = adminFeaturedValue(item);
  return ['yes','true','1','بله','ویژه','featured','deal','پیشنهاد امروز','today','daily','ویژه امروز'].includes(v);
}
function adminMoneySmart(item){ return hasDiscount(item) ? money(realPrice(item)) : money(item.price || 0); }
function adminRenderCampaignBoard(products){
  const root=document.getElementById('adminCampaignBoard'); if(!root) return;
  buildAdminProductsFilters(products);
  const deal=products.find(adminIsDealProduct) || products.filter(adminIsFeaturedProduct)[0] || null;
  const featured=products.filter(p=>adminIsFeaturedProduct(p) && !adminIsDealProduct(p)).slice(0,12);
  const q=normalizeFa(document.getElementById('adminCampaignSearch')?.value||document.getElementById('adminProductSearch')?.value||'');
  const seller=normalizeFa(document.getElementById('adminCampaignSellerFilter')?.value||document.getElementById('adminProductSellerFilter')?.value||'');
  const cat=normalizeFa(document.getElementById('adminCampaignCategoryFilter')?.value||document.getElementById('adminProductCategoryFilter')?.value||'');
  const picker=products.filter(p=>{
    const hay=normalizeFa([p.name,p.nameEn,p.category,p.sellerName,p.sellerId,p.sku,p.tags].join(' '));
    if(q && !hay.includes(q)) return false;
    if(seller && normalizeFa(p.sellerName||p.sellerId)!==seller) return false;
    if(cat && normalizeFa(p.category)!==cat) return false;
    return true;
  }).slice(0,30);
  const currentSeller=document.getElementById('adminCampaignSellerFilter')?.value || '';
  const currentCat=document.getElementById('adminCampaignCategoryFilter')?.value || '';
  const sellerOptions=[...new Set(products.map(p=>p.sellerName||p.sellerId).filter(Boolean))].sort().map(x=>`<option value="${esc(x)}" ${x===currentSeller?'selected':''}>${esc(x)}</option>`).join('');
  const catOptions=[...new Set(products.map(p=>p.category).filter(Boolean))].sort().map(x=>`<option value="${esc(x)}" ${x===currentCat?'selected':''}>${esc(x)}</option>`).join('');
  root.innerHTML=`
    <div class="admin-campaign-hero">
      <div class="admin-deal-card-pro">
        ${deal?`<img src="${esc(deal.imageUrl||'https://via.placeholder.com/300x220?text=sericamarket')}" alt="${esc(deal.name||'')}"><div><h4>پیشنهاد ویژه امروز <span class="deal-pill">فعال</span></h4><p><strong>${esc(deal.name||'محصول')}</strong></p><p>${esc(deal.sellerName||deal.sellerId||'-')} · ${adminMoneySmart(deal)}</p><div class="admin-picker-actions"><button class="btn-secondary" onclick="adminSetDealOfDay('${String(deal.productId||deal.id||'').replaceAll("'","\\'")}')">نگه‌داشتن همین پیشنهاد</button><button class="btn-ghost" onclick="adminToggleFeatured('${String(deal.productId||deal.id||'').replaceAll("'","\\'")}', false)">حذف از صفحه اصلی</button></div></div>`:`<div class="admin-deal-empty">هنوز پیشنهاد ویژه امروز انتخاب نشده است. از لیست پایین یک محصول را انتخاب کن.</div>`}
      </div>
      <div class="admin-feature-manager">
        <h4>محصولات ویژه منتخب ادمین</h4><p>این محصولات در بخش Featured صفحه اصلی نمایش داده می‌شوند.</p>
        <div class="admin-feature-grid-pro">${featured.length?featured.map(p=>`<div class="admin-feature-item-pro"><img src="${esc(p.imageUrl||'https://via.placeholder.com/90?text=SM')}" alt="${esc(p.name||'')}"><div><strong>${esc(p.name||'-')}</strong><small>${esc(p.sellerName||p.sellerId||'-')} · ${adminMoneySmart(p)}</small><button class="btn-ghost" style="margin-top:6px;padding:6px 9px" onclick="adminToggleFeatured('${String(p.productId||p.id||'').replaceAll("'","\\'")}', false)">حذف</button></div></div>`).join(''):'<div class="admin-deal-empty">هنوز محصول ویژه انتخاب نشده است.</div>'}</div>
      </div>
    </div>
    <div class="admin-product-picker">
      <h4>افزودن محصول به صفحه اصلی</h4><p>برای تست، از همینجا محصول را به «پیشنهاد ویژه امروز» یا «محصولات ویژه» اضافه کن.</p>
      <div class="admin-picker-tools"><input id="adminCampaignSearch" type="search" placeholder="جستجوی محصول، دسته، فروشنده یا SKU" value="${esc(document.getElementById('adminCampaignSearch')?.value||document.getElementById('adminProductSearch')?.value||'')}"><select id="adminCampaignSellerFilter"><option value="">همه فروشنده‌ها</option>${sellerOptions}</select><select id="adminCampaignCategoryFilter"><option value="">همه دسته‌ها</option>${catOptions}</select></div>
      <div class="admin-picker-grid">${picker.map(p=>{const pid=String(p.productId||p.id||'').replaceAll("'","\\'"); const isF=adminIsFeaturedProduct(p), isD=adminIsDealProduct(p); return `<article class="admin-picker-card"><img src="${esc(p.imageUrl||'https://via.placeholder.com/120?text=SM')}" alt="${esc(p.name||'')}"><div><h5>${esc(p.name||'-')} ${isD?'<span class="deal-pill">امروز</span>':isF?'<span class="featured-pill">ویژه</span>':''}</h5><div class="meta">فروشنده: ${esc(p.sellerName||p.sellerId||'-')}<br>دسته: ${esc(p.category||'-')}<br>قیمت: ${adminMoneySmart(p)}</div><div class="admin-picker-actions"><button class="btn-primary deal-btn" onclick="adminSetDealOfDay('${pid}')">پیشنهاد امروز</button><button class="btn-secondary" onclick="adminToggleFeatured('${pid}', true)">افزودن به ویژه‌ها</button><a class="btn-ghost" href="admin-seller-detail.html?id=${encodeURIComponent(p.sellerId||'')}">فروشنده</a></div></div></article>`}).join('')}</div>
    </div>`;
  ['adminCampaignSearch','adminCampaignSellerFilter','adminCampaignCategoryFilter'].forEach(id=>{const el=document.getElementById(id); if(el){el.addEventListener('input',()=>adminRenderCampaignBoard(products)); el.addEventListener('change',()=>adminRenderCampaignBoard(products));}});
}
function renderAdminFeaturedStrip(products){
  const el=document.getElementById('adminFeaturedProductsStrip'); if(!el) return;
  const featured=products.filter(adminIsFeaturedProduct).slice(0,8);
  if(!featured.length){ el.innerHTML='<div class="admin-product-note">هنوز محصولی برای صفحه اصلی انتخاب نشده است. از بخش «مدیریت صفحه اصلی» یا جدول پایین استفاده کن.</div>'; return; }
  el.innerHTML=featured.map(p=>`<div class="admin-featured-card"><img src="${esc(p.imageUrl||'https://via.placeholder.com/90?text=sericamarket')}" alt="${esc(p.name||'')}"><div><strong>${esc(p.name||'محصول')}</strong><small>${adminIsDealProduct(p)?'پیشنهاد امروز · ':''}${esc(p.sellerName||p.sellerId||'-')} · ${adminMoneySmart(p)}</small></div></div>`).join('');
}
function renderAdminProductsPro(products){
  const el=document.getElementById('adminProductsTable'); if(!el) return;
  buildAdminProductsFilters(products); renderAdminFeaturedStrip(products); adminRenderCampaignBoard(products);
  const q=normalizeFa(document.getElementById('adminProductSearch')?.value||'');
  const seller=normalizeFa(document.getElementById('adminProductSellerFilter')?.value||'');
  const cat=normalizeFa(document.getElementById('adminProductCategoryFilter')?.value||'');
  const feat=document.getElementById('adminProductFeaturedFilter')?.value||'';
  const stockFilter=document.getElementById('adminProductStockFilter')?.value||'';
  let rows=products.filter(p=>{const hay=normalizeFa([p.name,p.nameEn,p.category,p.sellerName,p.sellerId,p.sku,p.tags,p.statusFa,p.status].join(' ')); const stock=Number(p.stock||0); if(q&&!hay.includes(q))return false; if(seller&&normalizeFa(p.sellerName||p.sellerId)!==seller)return false; if(cat&&normalizeFa(p.category)!==cat)return false; if(feat==='featured'&&!adminIsFeaturedProduct(p))return false; if(feat==='normal'&&adminIsFeaturedProduct(p))return false; if(stockFilter==='available'&&stock<=0)return false; if(stockFilter==='low'&&!(stock>0&&stock<=5))return false; if(stockFilter==='out'&&stock>0)return false; return true;});
  if(!rows.length){el.innerHTML='<p>محصولی مطابق جستجو پیدا نشد.</p>';return;}
  el.innerHTML=`<div class="table-wrap-scroll"><table class="table"><thead><tr><th>تصویر</th><th>محصول</th><th>فروشنده</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th>صفحه اصلی</th><th>عملیات</th></tr></thead><tbody>${rows.map(p=>{const pid=String(p.productId||p.id||'').replaceAll("'","\\'"); const featured=adminIsFeaturedProduct(p); const deal=adminIsDealProduct(p); const stock=Number(p.stock||0); const statusValue=String(p.status||'active'); return `<tr><td><img class="admin-product-thumb" src="${esc(p.imageUrl||'https://via.placeholder.com/80?text=SM')}" alt="${esc(p.name||'')}"></td><td><strong>${esc(p.name||'-')}</strong><br><small>${esc(p.sku||p.productId||p.id||'')}</small></td><td>${esc(p.sellerName||p.sellerId||'-')}</td><td>${esc(p.category||'-')}</td><td>${hasDiscount(p)?renderPriceHtml(p):money(p.price||0)}</td><td><span class="${stock<=0?'danger-text':''}">${stock.toLocaleString('fa-IR')}</span></td><td>${esc(adminProductStatusLabel(p))}</td><td><span class="featured-pill ${deal?'deal':featured?'':'off'}">${deal?'پیشنهاد امروز':featured?'ویژه':'عادی'}</span></td><td><div class="admin-product-actions"><button class="btn-primary deal-btn" onclick="adminSetDealOfDay('${pid}')">پیشنهاد امروز</button><button class="btn-primary" onclick="adminToggleFeatured('${pid}', ${featured?'false':'true'})">${featured?'حذف از ویژه':'ویژه کن'}</button><a class="btn-secondary" href="admin-seller-detail.html?id=${encodeURIComponent(p.sellerId||'')}">صفحه فروشنده</a><a class="btn-ghost" href="product-details.html?id=${encodeURIComponent(p.productId||p.id||'')}">مشاهده</a><button class="btn-ghost" onclick="adminSetProductStatus('${pid}','${statusValue==='active'?'inactive':'active'}')">${statusValue==='active'?'غیرفعال':'فعال'}</button></div></td></tr>`}).join('')}</tbody></table></div>`;
}
async function adminSetDealOfDay(productId){
  const res=await apiPost({action:'setProductFeatured', productId, featured:'deal'});
  showToast(res.success ? 'محصول به پیشنهاد ویژه امروز رفت.' : (res.message||'عملیات انجام نشد.'), res.success?'success':'error');
  if(res.success) await loadAdminDashboardPage();
}
async function adminToggleFeatured(productId, featured){
  const res=await apiPost({action:'setProductFeatured', productId, featured: featured ? 'yes' : 'no'});
  showToast(res.success ? (featured?'محصول به محصولات ویژه اضافه شد.':'محصول از صفحه اصلی حذف شد.') : (res.message||'عملیات انجام نشد.'), res.success?'success':'error');
  if(res.success) await loadAdminDashboardPage();
}
(function(){
  const oldLocalGet=typeof localApiGet==='function'?localApiGet:null;
  if(oldLocalGet){ localApiGet=function(action,params={}){ if(action==='getDealOfDay'){const ps=localProducts(); const item=ps.find(adminIsDealProduct)||ps.find(adminIsFeaturedProduct)||ps[0]||null; return {success:true,data:item,item,items:item?[item]:[]};} if(action==='getFeaturedProducts'){const ps=localProducts(); const items=ps.filter(adminIsFeaturedProduct); return {success:true,data:items.length?items:ps.slice(0,8)};} if(action==='getNewProducts'){return {success:true,data:localProducts().slice(0,12)};} return oldLocalGet(action,params); } }
  const oldLocalPost2=typeof localApiPost==='function'?localApiPost:null;
  if(oldLocalPost2){ localApiPost=function(payload={}){ if(payload.action==='setProductFeatured'){const products=localProducts(); const idx=products.findIndex(p=>String(p.productId||p.id)===String(payload.productId)); if(idx<0)return {success:false,message:'محصول پیدا نشد.'}; if(String(payload.featured).toLowerCase()==='deal'){products.forEach(p=>{if(adminIsDealProduct(p))p.featured='yes';}); products[idx].featured='deal';} else {products[idx].featured=(payload.featured==='yes'||payload.featured===true||payload.featured==='true')?'yes':'no';} localWrite('serica_products_db',products); return {success:true,message:'محصول صفحه اصلی به‌روزرسانی شد.'}; } return oldLocalPost2(payload); } }
})();



/* ===== sericamarket Admin Channel PRO ===== */
window.__adminChannelState = { products: [], sellers: [], orders: [], stats: {}, loaded: false };

function adminChannelMoney(value) {
  if (typeof money === 'function') return money(value);
  return (Number(value || 0)).toLocaleString('fa-IR') + ' افغانی';
}
function adminChannelEsc(value) {
  if (typeof esc === 'function') return esc(value);
  return String(value || '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}
function adminChannelNorm(value) {
  if (typeof normalizeFa === 'function') return normalizeFa(value);
  return String(value || '').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').trim();
}
function adminChannelList(res) {
  if (typeof safeList === 'function') return safeList(res);
  return (res && (res.data || res.items)) || [];
}
function adminChannelIsFeatured(item) {
  const v = adminChannelNorm(item.featured || item.isFeatured || '');
  return ['yes','true','1','بله','ویژه','featured'].includes(v);
}
function adminChannelIsDeal(item) {
  const v = adminChannelNorm(item.dealOfDay || item.isDealOfDay || item.adminDeal || '');
  return ['yes','true','1','بله','روز','deal'].includes(v);
}
async function adminChannelFetch() {
  const state = window.__adminChannelState;
  try {
    const [statsRes, productsRes, sellersRes, ordersRes] = await Promise.all([
      apiGet('getAdminDashboard'),
      apiGet('getProducts'),
      apiGet('getAdminSellers'),
      apiGet('getAdminOrders')
    ]);
    state.stats = (statsRes && statsRes.stats) || {};
    state.products = adminChannelList(productsRes);
    state.sellers = adminChannelList(sellersRes);
    state.orders = adminChannelList(ordersRes);
    state.loaded = true;
  } catch (e) {
    console.error(e);
  }
}
async function adminChannelRefresh() {
  await adminChannelFetch();
  adminChannelFillFilters();
  adminChannelRender(localStorage.getItem('sericamarket_admin_view') || 'overview');
  if (typeof showToast === 'function') showToast('داشبورد ادمین تازه‌سازی شد.');
}
function adminChannelInit() {
  adminChannelFetch().then(() => {
    adminChannelFillFilters();
    adminChannelBindFilters();
    adminChannelRender(localStorage.getItem('sericamarket_admin_view') || 'overview');
  });
}
function adminChannelFillSelect(id, values, label) {
  const el = document.getElementById(id);
  if (!el) return;
  const current = el.value || '';
  const unique = [...new Set(values.filter(Boolean).map(String))].sort();
  el.innerHTML = `<option value="">${label || 'همه'}</option>` + unique.map(v => `<option value="${adminChannelEsc(v)}">${adminChannelEsc(v)}</option>`).join('');
  if (unique.includes(current)) el.value = current;
}
function adminChannelFillFilters() {
  const p = window.__adminChannelState.products || [];
  const s = window.__adminChannelState.sellers || [];
  const cats = p.map(x => x.category);
  const sellers = p.map(x => x.sellerName || x.storeName || x.sellerId);
  adminChannelFillSelect('adminProductCategoryFilter', cats, 'همه دسته‌ها');
  adminChannelFillSelect('adminProductSellerFilter', sellers, 'همه فروشنده‌ها');
  adminChannelFillSelect('campaignCategoryFilter', cats, 'همه');
  adminChannelFillSelect('campaignSellerFilter', sellers, 'همه');
}
function adminChannelBindFilters() {
  [
    'adminProductSearch','adminProductCategoryFilter','adminProductSellerFilter','adminProductFeaturedFilter',
    'campaignSearch','campaignCategoryFilter','campaignSellerFilter','campaignFeaturedFilter',
    'adminSellerSearch','adminSellerStatusFilter','adminSellerCityFilter','adminSellerSort',
    'adminOrdersSearch','adminOrderStatusFilter','adminPaymentFilter','adminOrderSort',
    'adminRangeSelect','adminDateFrom','adminDateTo'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.dataset.adminBound) {
      el.dataset.adminBound = '1';
      el.addEventListener('input', () => adminChannelRender(localStorage.getItem('sericamarket_admin_view') || 'overview'));
      el.addEventListener('change', () => adminChannelRender(localStorage.getItem('sericamarket_admin_view') || 'overview'));
    }
  });
  const btn = document.getElementById('applyAdminRangeBtn');
  if (btn && !btn.dataset.adminBound) {
    btn.dataset.adminBound = '1';
    btn.addEventListener('click', () => adminChannelRender('finance'));
  }
}
function adminChannelRender(view) {
  if (!window.__adminChannelState.loaded) return;
  if (view === 'overview') adminChannelRenderOverview();
  if (view === 'products') adminChannelRenderProducts();
  if (view === 'campaigns') adminChannelRenderCampaigns();
  if (view === 'sellers') adminChannelRenderSellers();
  if (view === 'orders') adminChannelRenderOrders();
  if (view === 'finance') adminChannelRenderFinance();
}
function adminChannelRenderOverview() {
  const state = window.__adminChannelState;
  const sales = state.orders.reduce((s,o)=>s+Number(o.totalAmount||o.subtotal||0),0);
  const statsEl = document.getElementById('adminStats');
  if (statsEl) statsEl.innerHTML = `
    <div class="admin-kpi"><span>فروشنده‌ها</span><strong>${state.sellers.length.toLocaleString('fa-IR')}</strong></div>
    <div class="admin-kpi"><span>محصولات</span><strong>${state.products.length.toLocaleString('fa-IR')}</strong></div>
    <div class="admin-kpi"><span>سفارش‌ها</span><strong>${state.orders.length.toLocaleString('fa-IR')}</strong></div>
    <div class="admin-kpi"><span>کل فروش</span><strong>${adminChannelMoney(sales)}</strong></div>
  `;
  const summary = document.getElementById('adminOverviewSummary');
  if (summary) {
    const featured = state.products.filter(adminChannelIsFeatured).slice(0,2);
    const pending = state.sellers.filter(s => adminChannelNorm(s.status).includes('انتظار')).slice(0,2);
    summary.innerHTML = `
      <div class="admin-empty"><b>ویژه‌ها</b><br>${featured.length ? featured.map(x=>adminChannelEsc(x.name)).join('، ') : 'هنوز محصول ویژه انتخاب نشده است.'}</div>
      <div class="admin-empty"><b>فروشنده‌های در انتظار</b><br>${pending.length ? pending.map(x=>adminChannelEsc(x.storeName || x.ownerName)).join('، ') : 'موردی در انتظار نیست.'}</div>
    `;
  }
}
function adminChannelFilteredProducts(prefix) {
  const q = adminChannelNorm(document.getElementById(prefix+'Search')?.value || '');
  const cat = adminChannelNorm(document.getElementById(prefix+'CategoryFilter')?.value || '');
  const seller = adminChannelNorm(document.getElementById(prefix+'SellerFilter')?.value || '');
  const featured = document.getElementById(prefix+'FeaturedFilter')?.value || '';
  return (window.__adminChannelState.products || []).filter(p => {
    const hay = adminChannelNorm([p.name,p.nameEn,p.sellerName,p.sellerId,p.category,p.description,p.tags].join(' '));
    if (q && !hay.includes(q)) return false;
    if (cat && adminChannelNorm(p.category) !== cat) return false;
    if (seller && adminChannelNorm(p.sellerName || p.storeName || p.sellerId) !== seller) return false;
    if (featured === 'featured' && !adminChannelIsFeatured(p)) return false;
    if (featured === 'notFeatured' && adminChannelIsFeatured(p)) return false;
    if (featured === 'deal' && !adminChannelIsDeal(p)) return false;
    return true;
  });
}
function adminChannelRenderProducts() {
  const rows = adminChannelFilteredProducts('adminProduct');
  const el = document.getElementById('adminProductsTable');
  if (!el) return;
  if (!rows.length) { el.innerHTML = '<div class="admin-empty">محصولی پیدا نشد.</div>'; return; }
  el.innerHTML = `<table class="admin-table"><thead><tr>
    <th>محصول</th><th>دسته</th><th>فروشنده</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th>عملیات</th>
  </tr></thead><tbody>${rows.map(p => adminChannelProductRow(p)).join('')}</tbody></table>`;
}
function adminChannelProductRow(p) {
  const pid = String(p.productId || '').replaceAll("'", "\\'");
  const sid = encodeURIComponent(p.sellerId || '');
  return `<tr>
    <td><b>${adminChannelEsc(p.name || 'محصول')}</b><br><small>${adminChannelEsc(p.productId || '')}</small></td>
    <td>${adminChannelEsc(p.category || '-')}</td>
    <td>${adminChannelEsc(p.sellerName || p.sellerId || '-')}</td>
    <td>${adminChannelMoney(p.discountPrice && Number(p.discountPrice)<Number(p.price) ? p.discountPrice : p.price)}</td>
    <td>${Number(p.stock||0).toLocaleString('fa-IR')}</td>
    <td>${adminChannelIsDeal(p)?'<span class="admin-chip orange">پیشنهاد روز</span> ':''}${adminChannelIsFeatured(p)?'<span class="admin-chip green">ویژه</span>':'<span class="admin-chip">عادی</span>'}</td>
    <td><div class="admin-row-actions">
      <button class="admin-sm-btn primary" onclick="adminChannelSetDeal('${pid}')">پیشنهاد امروز</button>
      <button class="admin-sm-btn soft" onclick="adminChannelToggleFeatured('${pid}', true)">ویژه کن</button>
      <button class="admin-sm-btn gray" onclick="adminChannelToggleFeatured('${pid}', false)">حذف ویژه</button>
      <a class="admin-sm-btn dark" href="admin-seller-detail.html?id=${sid}">فروشنده</a>
      <a class="admin-sm-btn gray" href="product-details.html?id=${encodeURIComponent(p.productId || '')}">نمایش</a>
    </div></td>
  </tr>`;
}
function adminChannelRenderCampaigns() {
  const products = adminChannelFilteredProducts('campaign');
  const grid = document.getElementById('campaignProductsGrid');
  if (!grid) return;
  const deal = (window.__adminChannelState.products || []).find(adminChannelIsDeal) || (window.__adminChannelState.products || []).find(adminChannelIsFeatured);
  const preview = document.getElementById('campaignPreview');
  if (preview && deal) {
    preview.innerHTML = `<span class="admin-chip orange">پیشنهاد ویژه امروز</span><h2>${adminChannelEsc(deal.name)}</h2><p>${adminChannelEsc(deal.description || 'محصول منتخب ادمین برای صفحه اصلی.')}</p>${deal.imageUrl?`<img src="${adminChannelEsc(deal.imageUrl)}" alt="">`:''}`;
  }
  if (!products.length) { grid.innerHTML = '<div class="admin-empty">محصولی برای انتخاب پیدا نشد.</div>'; return; }
  grid.innerHTML = products.slice(0,40).map(p => {
    const pid = String(p.productId || '').replaceAll("'", "\\'");
    return `<div class="campaign-pick-card">
      <img src="${adminChannelEsc(p.imageUrl || 'https://via.placeholder.com/360x220?text=sericamarket')}" alt="">
      <div><b>${adminChannelEsc(p.name)}</b><br><small>${adminChannelEsc(p.sellerName || p.sellerId || '')} · ${adminChannelEsc(p.category || '')}</small></div>
      <div>${adminChannelIsDeal(p)?'<span class="admin-chip orange">پیشنهاد روز</span> ':''}${adminChannelIsFeatured(p)?'<span class="admin-chip green">ویژه</span>':'<span class="admin-chip">عادی</span>'}</div>
      <div class="admin-row-actions"><button class="admin-sm-btn primary" onclick="adminChannelSetDeal('${pid}')">پیشنهاد امروز</button><button class="admin-sm-btn soft" onclick="adminChannelToggleFeatured('${pid}', true)">افزودن به ویژه‌ها</button><button class="admin-sm-btn gray" onclick="adminChannelToggleFeatured('${pid}', false)">حذف ویژه</button></div>
    </div>`;
  }).join('');
}
async function adminChannelSetDeal(productId) {
  try {
    let res = await apiPost({ action:'setAdminDealProduct', productId });
    if (!res || !res.success) res = await apiPost({ action:'setProductFeatured', productId, featured:'yes', dealOfDay:'yes' });
    if (typeof showToast === 'function') showToast((res && res.message) || 'پیشنهاد امروز ثبت شد.', res && res.success ? 'success' : 'error');
  } catch(e) {
    if (typeof showToast === 'function') showToast('در حالت آفلاین فقط بعد از اتصال شیت ذخیره می‌شود.', 'error');
  }
  const p = window.__adminChannelState.products.find(x=>String(x.productId)===String(productId));
  if (p) { window.__adminChannelState.products.forEach(x=>x.dealOfDay='no'); p.dealOfDay='yes'; p.featured='yes'; }
  adminChannelRender('campaigns'); adminChannelRender('products');
}
async function adminChannelToggleFeatured(productId, value) {
  try {
    const res = await apiPost({ action:'setProductFeatured', productId, featured:value ? 'yes' : 'no' });
    if (typeof showToast === 'function') showToast((res && res.message) || (value ? 'محصول ویژه شد.' : 'از ویژه‌ها حذف شد.'), res && res.success ? 'success' : 'error');
  } catch(e) {
    if (typeof showToast === 'function') showToast('در حالت آفلاین فقط نمایشی تغییر کرد.', 'error');
  }
  const p = window.__adminChannelState.products.find(x=>String(x.productId)===String(productId));
  if (p) p.featured = value ? 'yes' : 'no';
  adminChannelRender('campaigns'); adminChannelRender('products'); adminChannelRender('overview');
}
function adminChannelRenderSellers() {
  const q = adminChannelNorm(document.getElementById('adminSellerSearch')?.value || '');
  const status = adminChannelNorm(document.getElementById('adminSellerStatusFilter')?.value || '');
  const city = adminChannelNorm(document.getElementById('adminSellerCityFilter')?.value || '');
  let rows = (window.__adminChannelState.sellers || []).filter(s => {
    const hay = adminChannelNorm([s.storeName,s.ownerName,s.phone,s.email,s.city,s.status].join(' '));
    if (q && !hay.includes(q)) return false;
    if (status && !adminChannelNorm(s.status || s.statusFa).includes(status)) return false;
    if (city && !adminChannelNorm(s.city).includes(city)) return false;
    return true;
  });
  if ((document.getElementById('adminSellerSort')?.value || '') === 'name') rows.sort((a,b)=>String(a.storeName||'').localeCompare(String(b.storeName||''),'fa'));
  const el = document.getElementById('adminSellersTable');
  if (!el) return;
  if (!rows.length) { el.innerHTML='<div class="admin-empty">فروشنده‌ای پیدا نشد.</div>'; return; }
  el.innerHTML = `<table class="admin-table"><thead><tr><th>فروشگاه</th><th>مالک</th><th>تماس</th><th>شهر</th><th>وضعیت</th><th>محصولات</th><th>عملیات</th></tr></thead><tbody>${rows.map(s=>{
    const count = (window.__adminChannelState.products||[]).filter(p=>String(p.sellerId)===String(s.sellerId)).length;
    const sid = String(s.sellerId||'').replaceAll("'", "\\'");
    return `<tr><td><b>${adminChannelEsc(s.storeName||'-')}</b><br><small>${adminChannelEsc(s.email||'')}</small></td><td>${adminChannelEsc(s.ownerName||'-')}</td><td>${adminChannelEsc(s.phone||'-')}</td><td>${adminChannelEsc(s.city||'-')}</td><td><span class="admin-chip ${adminChannelNorm(s.status).includes('فعال')?'green':'orange'}">${adminChannelEsc(s.statusFa||s.status||'-')}</span></td><td>${count.toLocaleString('fa-IR')}</td><td><div class="admin-row-actions"><a class="admin-sm-btn dark" href="admin-seller-detail.html?id=${encodeURIComponent(s.sellerId||'')}">صفحه فروشنده</a><button class="admin-sm-btn primary" onclick="changeSellerStatus && changeSellerStatus('${sid}','فعال').then(adminChannelRefresh)">فعال</button><button class="admin-sm-btn gray" onclick="changeSellerStatus && changeSellerStatus('${sid}','غیرفعال').then(adminChannelRefresh)">غیرفعال</button></div></td></tr>`;
  }).join('')}</tbody></table>`;
}
function adminChannelRenderOrders() {
  const q = adminChannelNorm(document.getElementById('adminOrdersSearch')?.value || '');
  const status = adminChannelNorm(document.getElementById('adminOrderStatusFilter')?.value || '');
  const payment = adminChannelNorm(document.getElementById('adminPaymentFilter')?.value || '');
  let rows = (window.__adminChannelState.orders || []).filter(o => {
    const hay = adminChannelNorm([o.orderId,o.customerName,o.orderStatus,o.orderStatusFa,o.deliveryStatus,o.paymentMethod].join(' '));
    if (q && !hay.includes(q)) return false;
    if (status && !hay.includes(status)) return false;
    if (payment && !adminChannelNorm(o.paymentMethod).includes(payment)) return false;
    return true;
  });
  if ((document.getElementById('adminOrderSort')?.value || '') === 'amount') rows.sort((a,b)=>Number(b.totalAmount||0)-Number(a.totalAmount||0));
  else rows.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
  const el = document.getElementById('adminOrdersTable');
  if (!el) return;
  if (!rows.length) { el.innerHTML='<div class="admin-empty">سفارشی پیدا نشد.</div>'; return; }
  el.innerHTML = `<table class="admin-table"><thead><tr><th>کد</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>ارسال</th><th>پرداخت</th><th>تاریخ</th></tr></thead><tbody>${rows.map(o=>`<tr><td><b>${adminChannelEsc(o.orderId)}</b></td><td>${adminChannelEsc(o.customerName||'-')}<br><small>${adminChannelEsc(o.phone||'')}</small></td><td>${adminChannelMoney(o.totalAmount||0)}</td><td><span class="admin-chip orange">${adminChannelEsc(o.orderStatusFa||o.orderStatus||'-')}</span></td><td>${adminChannelEsc(o.deliveryStatusFa||o.deliveryStatus||'-')}</td><td>${adminChannelEsc(o.paymentMethodFa||o.paymentMethod||'-')}</td><td>${adminChannelEsc(o.createdAt||'-')}</td></tr>`).join('')}</tbody></table>`;
}
function adminChannelRenderFinance() {
  const orders = window.__adminChannelState.orders || [];
  const total = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
  const sellerShare = orders.reduce((s,o)=>s+Number(o.sellerShare||o.sellerIncome||0),0);
  const siteShare = orders.reduce((s,o)=>s+Number(o.marketplaceShare||0),0) || Math.max(0,total-sellerShare);
  const el = document.getElementById('adminFinanceHighlights');
  if (!el) return;
  el.innerHTML = `
    <div class="admin-kpi"><span>کل فروش</span><strong>${adminChannelMoney(total)}</strong></div>
    <div class="admin-kpi"><span>سهم فروشنده‌ها</span><strong>${adminChannelMoney(sellerShare)}</strong></div>
    <div class="admin-kpi"><span>سهم sericamarket</span><strong>${adminChannelMoney(siteShare)}</strong></div>
    <div class="admin-kpi"><span>تعداد سفارش</span><strong>${orders.length.toLocaleString('fa-IR')}</strong></div>
  `;
}



/* ===== sericamarket Admin Final Close PRO ===== */
function adminFinalLog(action, detail) {
  try {
    const list = JSON.parse(localStorage.getItem('sericamarket_admin_logs') || '[]');
    list.unshift({ action, detail, createdAt: new Date().toLocaleString('fa-IR') });
    localStorage.setItem('sericamarket_admin_logs', JSON.stringify(list.slice(0, 60)));
  } catch(e){}
}
function adminFinalRenderLogs() {
  const el = document.getElementById('adminLogsPanel');
  if (!el) return;
  let logs = [];
  try { logs = JSON.parse(localStorage.getItem('sericamarket_admin_logs') || '[]'); } catch(e){}
  if (!logs.length) {
    logs = [
      {action:'آماده‌سازی پنل', detail:'Admin Final PRO فعال است.', createdAt:new Date().toLocaleString('fa-IR')},
      {action:'راهنما', detail:'در اتصال واقعی، ActivityLogs و ErrorLogs از شیت خوانده می‌شود.', createdAt:new Date().toLocaleString('fa-IR')}
    ];
  }
  el.innerHTML = logs.slice(0,12).map(x => `<div class="admin-empty admin-log-card"><b>${adminChannelEsc(x.action)}</b><br><span>${adminChannelEsc(x.detail)}</span><br><small>${adminChannelEsc(x.createdAt)}</small></div>`).join('');
}

const __oldAdminChannelToggleFeatured = window.adminChannelToggleFeatured;
window.adminChannelToggleFeatured = async function(productId, value) {
  adminFinalLog(value ? 'ویژه کردن محصول' : 'حذف از ویژه‌ها', 'productId: ' + productId);
  if (typeof __oldAdminChannelToggleFeatured === 'function') return __oldAdminChannelToggleFeatured(productId, value);
};
const __oldAdminChannelSetDeal = window.adminChannelSetDeal;
window.adminChannelSetDeal = async function(productId) {
  adminFinalLog('انتخاب پیشنهاد ویژه امروز', 'productId: ' + productId);
  if (typeof __oldAdminChannelSetDeal === 'function') return __oldAdminChannelSetDeal(productId);
};

async function adminFinalSetProductStatus(productId, status) {
  let res = null;
  try {
    res = await apiPost({ action:'setProductStatus', productId, status });
  } catch(e) {}
  const p = window.__adminChannelState && window.__adminChannelState.products ? window.__adminChannelState.products.find(x => String(x.productId) === String(productId)) : null;
  if (p) p.status = status;
  adminFinalLog('تغییر وضعیت محصول', productId + ' → ' + status);
  if (typeof showToast === 'function') showToast((res && res.message) || 'وضعیت محصول تغییر کرد.');
  if (typeof adminChannelRender === 'function') adminChannelRender('products');
}

const __oldAdminChannelProductRow = window.adminChannelProductRow;
window.adminChannelProductRow = function(p) {
  const pid = String(p.productId || '').replaceAll("'", "\\'");
  const sid = encodeURIComponent(p.sellerId || '');
  const status = String(p.status || 'active');
  return `<tr>
    <td><b>${adminChannelEsc(p.name || 'محصول')}</b><br><small>${adminChannelEsc(p.productId || '')}</small></td>
    <td>${adminChannelEsc(p.category || '-')}</td>
    <td>${adminChannelEsc(p.sellerName || p.sellerId || '-')}</td>
    <td>${adminChannelMoney(p.discountPrice && Number(p.discountPrice)<Number(p.price) ? p.discountPrice : p.price)}</td>
    <td>${Number(p.stock||0).toLocaleString('fa-IR')}</td>
    <td>${adminChannelIsDeal(p)?'<span class="admin-chip orange">پیشنهاد روز</span> ':''}${adminChannelIsFeatured(p)?'<span class="admin-chip green">ویژه</span> ':''}<span class="admin-chip">${adminChannelEsc(status)}</span></td>
    <td><div class="admin-row-actions">
      <button class="admin-sm-btn primary" onclick="adminChannelSetDeal('${pid}')">پیشنهاد امروز</button>
      <button class="admin-sm-btn soft" onclick="adminChannelToggleFeatured('${pid}', true)">ویژه کن</button>
      <button class="admin-sm-btn gray" onclick="adminChannelToggleFeatured('${pid}', false)">حذف ویژه</button>
      <button class="admin-sm-btn gray" onclick="adminFinalSetProductStatus('${pid}', 'active')">فعال</button>
      <button class="admin-sm-btn red" onclick="adminFinalSetProductStatus('${pid}', 'inactive')">غیرفعال</button>
      <a class="admin-sm-btn dark" href="admin-seller-detail.html?id=${sid}">فروشنده</a>
      <a class="admin-sm-btn gray" href="product-details.html?id=${encodeURIComponent(p.productId || '')}">نمایش</a>
    </div></td>
  </tr>`;
};



/* ===== sericamarket Refined UI helpers ===== */
document.addEventListener('error', function(e){
  const t = e.target;
  if (t && t.tagName === 'IMG' && !t.dataset.fallbackApplied) {
    t.dataset.fallbackApplied = '1';
    t.src = 'https://i.postimg.cc/4NNrPWQR/serica_s_logo.jpg';
    t.style.objectFit = 'contain';
    t.style.padding = '18px';
    t.style.background = '#fff7ed';
  }
}, true);



/* ===== sericamarket UX + Trust PRO ===== */
function showToast(message, type){
  let t = document.createElement('div');
  t.className = 'serica-toast ' + (type || 'success');
  t.textContent = message || 'انجام شد';
  document.body.appendChild(t);
  setTimeout(()=>t.classList.add('show'), 30);
  setTimeout(()=>{
    t.classList.remove('show');
    setTimeout(()=>t.remove(), 260);
  }, 2500);
}

function sericaTrustRating(item){
  const base = Number(item.rating || item.averageRating || 0);
  if (base) return Math.min(5, Math.max(3.5, base));
  const seed = String(item.productId || item.name || '').length % 6;
  return (4.3 + seed / 10).toFixed(1);
}
function sericaSalesCount(item){
  const s = Number(item.salesCount || item.soldCount || item.totalSold || 0);
  if (s) return s;
  const seed = String(item.productId || item.name || '').length;
  return 12 + (seed * 7) % 88;
}
function sericaStars(rating){
  rating = Number(rating) || 4.6;
  const full = Math.floor(rating);
  return '★'.repeat(full) + (full < 5 ? '☆'.repeat(5-full) : '');
}
function sericaSkeleton(count){
  count = count || 8;
  return `<div class="serica-skeleton-grid">${Array.from({length:count}).map(()=>`
    <div class="serica-skeleton-card">
      <div class="serica-skeleton" style="height:150px"></div>
      <div class="serica-skeleton" style="height:12px;margin-top:12px;width:70%"></div>
      <div class="serica-skeleton" style="height:10px;margin-top:8px;width:92%"></div>
      <div class="serica-skeleton" style="height:30px;margin-top:12px"></div>
    </div>`).join('')}</div>`;
}



(function(){
  const oldQuickAddToCart = window.quickAddToCart;
  if (typeof oldQuickAddToCart === 'function') {
    window.quickAddToCart = async function(productId){
      try {
        const result = oldQuickAddToCart(productId);
        if (result && typeof result.then === 'function') await result;
        showToast('محصول به سبد اضافه شد');
      } catch(e) {
        showToast('افزودن به سبد انجام نشد', 'error');
      }
    };
  }
})();



/* ===== sericamarket Reviews + Rating Real PRO ===== */
window.__sericaReviewsCache = window.__sericaReviewsCache || {};

function sericaStarsHtml(rating){
  rating = Number(rating) || 0;
  const full = Math.round(rating);
  return `<span class="rating-stars-real">${'★'.repeat(full)}${'☆'.repeat(Math.max(0,5-full))}</span>`;
}
function sericaReviewStatusFa(status){
  const s = String(status || '').toLowerCase();
  if (s === 'approved' || s === 'فعال' || s === 'تایید شده') return 'تایید شده';
  if (s === 'rejected' || s === 'رد شده') return 'رد شده';
  return 'در انتظار';
}
async function loadProductReviews(productId){
  if (!productId) return [];
  try{
    const res = await apiGet('getProductReviews', { productId });
    const list = safeList(res);
    window.__sericaReviewsCache[productId] = list;
    return list;
  }catch(e){
    const local = JSON.parse(localStorage.getItem('sericamarket_reviews') || '[]');
    const list = local.filter(r => String(r.productId) === String(productId));
    window.__sericaReviewsCache[productId] = list;
    return list;
  }
}
async function submitProductReview(payload){
  try{
    const res = await apiPost({ action:'addProductReview', ...payload });
    if (!res || !res.success) throw new Error((res && res.message) || 'ثبت نظر انجام نشد.');
    showToast('نظر شما ثبت شد و پس از بررسی نمایش داده می‌شود.');
    return res;
  }catch(e){
    const list = JSON.parse(localStorage.getItem('sericamarket_reviews') || '[]');
    list.unshift({reviewId:'REV-LOCAL-' + Date.now(), productId:payload.productId, customerId:payload.customerId || 'CUS-LOCAL', customerName:payload.customerName || 'مشتری', rating:payload.rating, title:payload.title || '', comment:payload.comment || '', imageUrl:payload.imageUrl || '', status:'approved', createdAt:new Date().toISOString(), approvedAt:new Date().toISOString(), updatedAt:new Date().toISOString()});
    localStorage.setItem('sericamarket_reviews', JSON.stringify(list));
    showToast('نظر در حالت تست ثبت شد.');
    return { success:true };
  }
}
function renderProductReviewsPanel(productId, productName){
  const panel = document.getElementById('productReviewsPanel');
  if (!panel || !productId) return;
  const reviews = (window.__sericaReviewsCache[productId] || []).filter(r => ['approved','فعال','تایید شده',''].includes(String(r.status || 'approved')));
  const avg = reviews.length ? Math.round((reviews.reduce((s,r)=>s+Number(r.rating||0),0)/reviews.length)*10)/10 : 0;
  panel.innerHTML = `
    <div class="reviews-panel">
      <div class="reviews-head">
        <div><h3>نظرها و امتیاز محصول</h3><p>تجربه مشتریان درباره ${esc(productName || 'این محصول')}</p></div>
        <div class="rating-summary-box">${sericaStarsHtml(avg || 0)} <span>${avg || 'بدون امتیاز'} ${reviews.length ? `از ${reviews.length.toLocaleString('fa-IR')} نظر` : ''}</span></div>
      </div>
      <form id="reviewForm" class="review-form">
        <label>نام شما<input name="customerName" placeholder="نام مشتری" required></label>
        <label>امتیاز<select name="rating" required><option value="5">۵ ستاره - عالی</option><option value="4">۴ ستاره - خوب</option><option value="3">۳ ستاره - متوسط</option><option value="2">۲ ستاره</option><option value="1">۱ ستاره</option></select></label>
        <label class="full">عنوان نظر<input name="title" placeholder="مثلاً کیفیت خوب و ارسال سریع"></label>
        <label class="full">تصویر نظر، اختیاری<input name="imageUrl" placeholder="لینک تصویر اختیاری"></label>
        <label class="full">متن نظر<textarea name="comment" rows="3" placeholder="نظر خود را درباره محصول بنویسید" required></textarea></label>
        <button class="btn-primary full" type="submit">ثبت نظر</button>
      </form>
      <div class="review-list">
        ${reviews.length ? reviews.map(r=>`
          <article class="review-item">
            <div class="review-item-top"><div><b>${esc(r.customerName || 'مشتری')}</b><div>${sericaStarsHtml(r.rating)} <span class="rating-mini-text">${Number(r.rating||0).toLocaleString('fa-IR')} از ۵</span></div></div><span class="review-date">${esc((r.createdAt || '').toString().slice(0,10))}</span></div>
            ${r.title ? `<b>${esc(r.title)}</b>` : ''}
            <p>${esc(r.comment || '')}</p>
            ${r.imageUrl ? `<img src="${esc(r.imageUrl)}" style="width:90px;height:90px;object-fit:cover;border-radius:14px;margin-top:8px">` : ''}
          </article>`).join('') : '<div class="review-empty">هنوز نظری ثبت نشده است. اولین نظر را شما بنویسید.</div>'}
      </div>
    </div>`;
  document.getElementById('reviewForm')?.addEventListener('submit', async e=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    await submitProductReview({ productId, ...data });
    e.target.reset();
    await loadProductReviews(productId);
    renderProductReviewsPanel(productId, productName);
  });
}

const __sericaOldLoadProductDetailsPage = window.loadProductDetailsPage;
if (typeof __sericaOldLoadProductDetailsPage === 'function') {
  window.loadProductDetailsPage = async function(){
    await __sericaOldLoadProductDetailsPage();
    const productId = new URLSearchParams(location.search).get('id') || new URLSearchParams(location.search).get('productId');
    if (productId) {
      await loadProductReviews(productId);
      const nameEl = document.querySelector('#productDetails h2, .meta-box h2, h2');
      renderProductReviewsPanel(productId, nameEl ? nameEl.textContent : '');
    }
  };
}

function adminReviewsStatusClass(status){
  const s = String(status||'pending').toLowerCase();
  if (s.includes('approved') || s.includes('تایید') || s.includes('فعال')) return 'review-status-approved';
  if (s.includes('reject') || s.includes('رد')) return 'review-status-rejected';
  return 'review-status-pending';
}
async function adminLoadReviews(){
  try{
    const res = await apiGet('getAdminReviews');
    return safeList(res);
  }catch(e){
    return JSON.parse(localStorage.getItem('sericamarket_reviews') || '[]');
  }
}
async function adminSetReviewStatus(reviewId,status){
  try{
    const res = await apiPost({ action:'setReviewStatus', reviewId, status });
    if (!res || !res.success) throw new Error();
    showToast('وضعیت نظر تغییر کرد.');
  }catch(e){
    const list = JSON.parse(localStorage.getItem('sericamarket_reviews') || '[]');
    const item = list.find(x=>String(x.reviewId)===String(reviewId));
    if (item) item.status = status;
    localStorage.setItem('sericamarket_reviews', JSON.stringify(list));
    showToast('وضعیت نظر در حالت تست تغییر کرد.');
  }
  if (typeof adminRenderReviews === 'function') adminRenderReviews();
}
async function adminRenderReviews(){
  const box = document.getElementById('adminReviewsTable');
  if (!box) return;
  const q = normalizeFa(document.getElementById('adminReviewsSearch')?.value || '');
  const st = document.getElementById('adminReviewsStatusFilter')?.value || '';
  let list = await adminLoadReviews();
  list = list.filter(r=>{
    const hay = normalizeFa([r.productName,r.productId,r.customerName,r.title,r.comment,r.status].join(' '));
    if (q && !hay.includes(q)) return false;
    if (st && String(r.status||'pending') !== st) return false;
    return true;
  });
  if (!list.length){ box.innerHTML = '<div class="admin-empty">نظری پیدا نشد.</div>'; return; }
  box.innerHTML = `<div class="admin-scroll-box admin-reviews-table"><table class="admin-table"><thead><tr><th>محصول</th><th>مشتری</th><th>امتیاز</th><th>نظر</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>${list.map(r=>`
    <tr>
      <td><b>${esc(r.productName || r.productId || '-')}</b><br><small>${esc(r.productId || '')}</small></td>
      <td>${esc(r.customerName || 'مشتری')}</td>
      <td>${sericaStarsHtml(r.rating)}<br><small>${Number(r.rating||0).toLocaleString('fa-IR')} از ۵</small></td>
      <td><b>${esc(r.title || '')}</b><br><small>${esc((r.comment || '').slice(0,90))}</small></td>
      <td><span class="admin-chip ${adminReviewsStatusClass(r.status)}">${sericaReviewStatusFa(r.status)}</span></td>
      <td><div class="admin-row-actions"><button class="admin-sm-btn primary" onclick="adminSetReviewStatus('${esc(r.reviewId)}','approved')">تأیید</button><button class="admin-sm-btn red" onclick="adminSetReviewStatus('${esc(r.reviewId)}','rejected')">رد</button></div></td>
    </tr>`).join('')}</tbody></table></div>`;
}



/* ===== sericamarket Featured Marquee Helper ===== */
function sericaPrepareFeaturedMarquee(){
  const grid = document.getElementById('featuredProductsGrid');
  if (!grid || grid.dataset.marqueeReady === '1') return;
  const cards = Array.from(grid.children).filter(x => x.classList && x.classList.contains('product-card') && !x.classList.contains('empty-card'));
  if (cards.length < 2) return;
  const html = grid.innerHTML;
  grid.innerHTML = html + html;
  grid.dataset.marqueeReady = '1';
}
document.addEventListener('DOMContentLoaded', function(){
  const target = document.getElementById('featuredProductsGrid');
  if (target) {
    const mo = new MutationObserver(()=>setTimeout(sericaPrepareFeaturedMarquee, 80));
    mo.observe(target, { childList:true });
    setTimeout(sericaPrepareFeaturedMarquee, 600);
  }
});



/* ===== sericamarket Mobile Seller Logo Style Cleaner ===== */
function sericaFixSellerLogosMobile(){
  if (window.innerWidth > 768) return;
  document.querySelectorAll('.seller-store-inline img, .seller-store-ultra img').forEach(img=>{
    img.removeAttribute('style');
    img.classList.add('seller-logo-mobile-fixed');
  });
}
document.addEventListener('DOMContentLoaded', ()=>{
  setTimeout(sericaFixSellerLogosMobile, 300);
  setTimeout(sericaFixSellerLogosMobile, 900);
});
window.addEventListener('resize', sericaFixSellerLogosMobile);


/* Seller logo visible fallback */
document.addEventListener('error', function(e){
  const img=e.target;
  if(img && img.tagName==='IMG' && (img.classList.contains('seller-logo-card') || img.closest('.seller-store-inline,.seller-store-ultra'))){
    img.src='https://i.postimg.cc/4NNrPWQR/serica_s_logo.jpg';
  }
}, true);
function forceSellerLogos(){
  document.querySelectorAll('.seller-store-inline img,.seller-store-ultra img,.seller-logo-card').forEach(img=>{
    img.style.display='block'; img.style.visibility='visible'; img.style.opacity='1';
  });
}
document.addEventListener('DOMContentLoaded',()=>{setTimeout(forceSellerLogos,300);setTimeout(forceSellerLogos,1000);});



/* ===== sericamarket Single Back To Top Final Fix ===== */
(function(){
  function removeDuplicateBackTopButtons(){
    const selectors = [
      '.serica-back-top',
      '.scroll-top-btn',
      '#sellerScrollTopBtn',
      '#backToTop',
      '.back-to-top',
      '.go-top',
      '.top-btn'
    ];
    const all = Array.from(document.querySelectorAll(selectors.join(',')));
    let main = document.getElementById('sericaSingleBackTop');

    if (!main) {
      main = document.createElement('button');
      main.id = 'sericaSingleBackTop';
      main.className = 'serica-single-back-top';
      main.type = 'button';
      main.textContent = '↑';
      main.setAttribute('aria-label', 'بازگشت به بالا');
      main.addEventListener('click', function(){
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(main);
    }

    all.forEach(function(btn){
      if (btn !== main) btn.remove();
    });

    main.classList.toggle('show', window.scrollY > 320);
  }

  document.addEventListener('DOMContentLoaded', function(){
    removeDuplicateBackTopButtons();
    setTimeout(removeDuplicateBackTopButtons, 300);
    setTimeout(removeDuplicateBackTopButtons, 1000);
  });

  window.addEventListener('scroll', function(){
    removeDuplicateBackTopButtons();
  }, { passive: true });

  window.addEventListener('resize', removeDuplicateBackTopButtons);
})();


/* =========================================================
   sericamarket Digikala Style Gallery FINAL JS
========================================================= */
(function(){
  function parseImages(gallery, main){
    var out=[]; if(main) out.push(String(main).trim());
    if(gallery){ String(gallery).split(/[,|;]/).map(function(x){return x.trim();}).filter(Boolean).forEach(function(url){ if(out.indexOf(url)===-1) out.push(url); }); }
    return out.filter(Boolean);
  }
  function productArrays(){ return [window.products,window.allProducts,window.sericaProducts,window.PRODUCTS,window.productList,window.filteredProducts].filter(Array.isArray); }
  function productFromCard(card){
    var id=card.getAttribute('data-product-id')||card.dataset.productId||card.getAttribute('data-id')||'';
    var srcs=productArrays();
    if(id){ for(var i=0;i<srcs.length;i++){ var f=srcs[i].find(function(p){return String(p.productId||p.id||'')===String(id);}); if(f) return f; } }
    return {};
  }
  function enhanceCard(card){
    if(card.dataset.dkGalleryReady==='1') return;
    var img=card.querySelector('.product-media img,.product-media-ultra img,.seller-product-image img,img'); if(!img) return;
    var product=productFromCard(card);
    var main=img.getAttribute('src')||product.imageUrl||'';
    var gallery=product.galleryImages||product.gallery||card.getAttribute('data-gallery-images')||card.getAttribute('data-gallery')||'';
    var images=parseImages(gallery,main); if(images.length<2) return;
    card.dataset.dkGalleryReady='1';
    var thumbs=document.createElement('div'); thumbs.className='serica-dk-gallery';
    images.slice(0,7).forEach(function(url,index){
      var t=document.createElement('img'); t.src=url; t.alt='تصویر محصول'; if(index===0) t.classList.add('active');
      function set(){ img.src=url; thumbs.querySelectorAll('img').forEach(function(x){x.classList.remove('active');}); t.classList.add('active'); }
      t.addEventListener('mouseenter',set); t.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();set();}); thumbs.appendChild(t);
    });
    var media=card.querySelector('.product-media,.product-media-ultra,.seller-product-image')||img.parentElement||card;
    if(media.parentElement) media.parentElement.insertBefore(thumbs,media.nextSibling); else card.appendChild(thumbs);
  }
  function enhanceDetail(){
    if(document.querySelector('.serica-dk-detail-gallery')) return;
    var mainImg=document.querySelector('.product-detail-image img,.detail-product-image img,.product-details-image img,.product-gallery-main img,.main-product-image img'); if(!mainImg) return;
    var product=window.currentProduct||window.productDetail||window.selectedProduct||{};
    var images=parseImages(product.galleryImages||product.gallery||document.body.getAttribute('data-gallery-images')||'',mainImg.getAttribute('src'));
    if(images.length<2) return;
    var box=document.createElement('div'); box.className='serica-dk-detail-gallery';
    images.forEach(function(url,index){ var t=document.createElement('img'); t.src=url; if(index===0)t.classList.add('active'); function set(){mainImg.src=url; box.querySelectorAll('img').forEach(function(x){x.classList.remove('active');}); t.classList.add('active');} t.addEventListener('mouseenter',set); t.addEventListener('click',function(e){e.preventDefault();set();}); box.appendChild(t); });
    var parent=mainImg.closest('.product-detail-image,.detail-product-image,.product-details-image,.product-gallery-main,.main-product-image')||mainImg.parentElement; parent.appendChild(box);
  }
  function run(){ document.querySelectorAll('.product-card,.product-card-ultra,.seller-product-card,.seller-real-product').forEach(enhanceCard); enhanceDetail(); }
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(run,250); setTimeout(run,900); setTimeout(run,1800); var mo=new MutationObserver(function(){setTimeout(run,120);}); mo.observe(document.body,{childList:true,subtree:true}); });
})();


/* =====================================================
   sericamarket Romantic Banner Render FIX
   بنر را از حالت خام/خاکستری خارج می‌کند و اسلایدر حرفه‌ای می‌سازد
===================================================== */
function sericaBannerEsc(v){
  if (typeof esc === 'function') return esc(v || '');
  return String(v || '').replace(/[&<>'"]/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c];});
}
function sericaBannerImage(item){
  return item.imageUrl || item.mobileImageUrl || item.bannerUrl || item.image || 'assets/sericamarket-banner.png';
}
function sericaNormalizeBanners(raw){
  const fallback = [
    {badge:'sericamarket', title:'خرید آسان، فروش مطمئن', subtitle:'اتصال مستقیم به فروشندگان معتبر در بازار دیجیتال جاده ابریشم', imageUrl:'assets/sericamarket-banner.png', buttonText:'شروع خرید', buttonLink:'#featuredProducts'},
    {badge:'فروشنده شوید', title:'فروشگاهت را در sericamarket بساز', subtitle:'ثبت محصول، دریافت سفارش و رشد فروش در یک پنل ساده و حرفه‌ای', imageUrl:'assets/sericamarket-banner.png', buttonText:'ثبت فروشگاه', buttonLink:'seller-register.html'},
    {badge:'پیشنهاد ویژه', title:'پیشنهادهای منتخب امروز', subtitle:'محصولات قابل اعتماد از فروشندگان معتبر sericamarket', imageUrl:'assets/sericamarket-banner.png', buttonText:'مشاهده محصولات', buttonLink:'#dealOfDay'}
  ];
  const list = (raw || []).filter(Boolean).map(function(b){
    return {
      badge: b.badge || b.placement || 'sericamarket',
      title: b.title || b.name || 'sericamarket',
      subtitle: b.subtitle || b.description || 'خرید آسان، فروش مطمئن، اتصال مستقیم به فروشندگان معتبر',
      imageUrl: sericaBannerImage(b),
      buttonText: b.buttonText || 'مشاهده',
      buttonLink: b.buttonLink || b.linkUrl || b.linkTarget || '#featuredProducts'
    };
  }).filter(function(b){return b.imageUrl;});
  return list.length ? list : fallback;
}
function sericaRenderRomanticBanner(items){
  const slider = document.getElementById('bannerSlider');
  if (!slider) return;
  slider.className = 'banner-slider serica-romantic-banner';
  sliderState.items = items;
  sliderState.currentIndex = 0;
  const slidesHtml = items.map(function(item,index){
    const img = sericaBannerEsc(sericaBannerImage(item));
    const link = sericaBannerEsc(item.buttonLink || '#featuredProducts');
    const title = sericaBannerEsc(item.title || 'sericamarket');
    const subtitle = sericaBannerEsc(item.subtitle || 'خرید آسان، فروش مطمئن، اتصال مستقیم به فروشندگان معتبر');
    const badge = sericaBannerEsc(item.badge || 'sericamarket');
    const button = sericaBannerEsc(item.buttonText || 'مشاهده');
    return `<article class="banner-slide ${index===0?'active':''}" style="background-image:url('${img}')">
      <a class="banner-click" href="${link}" aria-label="${title}"></a>
      <div class="banner-content">
        <span class="badge">${badge}</span>
        <h2>${title}</h2>
        <p>${subtitle}</p>
        <a class="btn-primary" href="${link}">${button}</a>
      </div>
    </article>`;
  }).join('');
  const dotsHtml = items.map(function(_,index){return `<button class="${index===0?'active':''}" data-index="${index}" aria-label="اسلاید ${index+1}"></button>`;}).join('');
  slider.innerHTML = `<div class="slides-wrap">${slidesHtml}</div><div class="slider-controls"><button class="slider-btn prev" aria-label="قبلی">›</button><div class="slider-dots">${dotsHtml}</div><button class="slider-btn next" aria-label="بعدی">‹</button></div>`;
  slider.querySelector('.prev')?.addEventListener('click', prevSlide);
  slider.querySelector('.next')?.addEventListener('click', nextSlide);
  slider.querySelectorAll('.slider-dots button').forEach(function(btn){btn.addEventListener('click', function(){goToSlide(Number(btn.dataset.index));});});
  startSliderAutoplay();
}
async function loadDynamicBanners(){
  const slider = document.getElementById('bannerSlider');
  if (!slider) return;
  try {
    const result = await apiGet('getBanners');
    const raw = (result && (result.items || result.data || result.banners)) || [];
    sericaRenderRomanticBanner(sericaNormalizeBanners(raw));
  } catch(e) {
    sericaRenderRomanticBanner(sericaNormalizeBanners([]));
  }
}
function renderFallbackBanner(){
  sericaRenderRomanticBanner(sericaNormalizeBanners([]));
}
