
/* ===== sericamarket Seller Operational PRO JS ===== */
const sop={session:{},sellerId:'',products:[],orders:[]};
function sopMoney(v){return Number(v||0).toLocaleString('fa-IR')+' افغانی'}
function sopNorm(v){return String(v||'').toLowerCase().replace(/[ً-ٟ]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').trim()}
function sopDate(v){if(!v)return '';const d=new Date(v);return isNaN(d.getTime())?String(v).slice(0,10):d.toISOString().slice(0,10)}

function sopQty(o){return Number(o.quantity||o.qty||o.count||1)}
function sopUnitPrice(o){return Number(o.unitPrice||o.price||0)}
function sopCustomerBlock(o){
  return `${esc(o.customerName||'-')}<br><small>☎ ${esc(o.phone||o.customerPhone||'-')}</small><br><small>📍 ${esc(o.address||o.customerAddress||o.city||'-')}</small>`;
}

function sopAmount(o){return Number(o.totalAmount||o.amount||o.subtotal||o.itemTotal||o.price*o.quantity||0)}
function sopSellerShare(o){return Number(o.sellerShare||o.sellerIncome||o.sellerAmount||0)||Math.round(sopAmount(o)*0.9)}
function sopMarketShare(o){return Number(o.marketplaceShare||o.marketplaceIncome||0)||Math.max(0,sopAmount(o)-sopSellerShare(o))}
function sopStatusFa(s){const m={Pending:'در انتظار',Preparing:'در حال آماده‌سازی',Ready:'آماده ارسال',Shipped:'ارسال شد',InTransit:'در مسیر',Delivered:'تحویل شد',Cancelled:'لغو شد',active:'فعال',inactive:'غیرفعال'};return m[s]||s||'-'}
function sopSession(){try{return JSON.parse(localStorage.getItem('serica_seller')||'{}')}catch(e){return {}}}
function sopGetSellerId(){const s=sopSession();return s.sellerId||s.id||new URLSearchParams(location.search).get('sellerId')||localStorage.getItem('sellerId')||''}
function sopLogout(){localStorage.removeItem('serica_seller');location.href='seller-register.html'}
async function sopLoad(){sop.session=sopSession();sop.sellerId=sopGetSellerId();let p=[],o=[];try{p=safeList(await apiGet('getSellerProducts',{sellerId:sop.sellerId}))}catch(e){}try{o=safeList(await apiGet('getSellerOrders',{sellerId:sop.sellerId}))}catch(e){}if(!p.length){try{p=safeList(await apiGet('getProducts')).filter(x=>String(x.sellerId||'')===String(sop.sellerId))}catch(e){}}sop.products=p;sop.orders=o}
function sopBrand(){const s=sop.session||{},name=s.storeName||s.sellerName||s.ownerName||'فروشگاه sericamarket';sopHeroTitle.textContent='داشبورد '+name;sopSideName.textContent=name;sopSideStatus.textContent=s.statusFa||s.status||'تایید شده sericamarket';sopAvatar.textContent=(name||'س').trim().charAt(0)}
function sopKpis(){const today=new Date().toISOString().slice(0,10),month=new Date().toISOString().slice(0,7);const todaySales=sop.orders.filter(o=>sopDate(o.createdAt||o.orderDate)===today).reduce((a,b)=>a+sopAmount(b),0);const monthIncome=sop.orders.filter(o=>sopDate(o.createdAt||o.orderDate).slice(0,7)===month).reduce((a,b)=>a+sopSellerShare(b),0);const newOrders=sop.orders.filter(o=>{const s=sopNorm(o.itemStatus||o.orderStatus||o.orderStatusFa);return !s||s.includes('pending')||s.includes('انتظار')||s.includes('جدید')}).length;const active=sop.products.filter(p=>!sopNorm(p.status).includes('inactive')&&!sopNorm(p.status).includes('غیرفعال')).length;sopKpiBox.innerHTML=`<div class="sop-kpi"><span>فروش امروز</span><strong>${sopMoney(todaySales)}</strong></div><div class="sop-kpi"><span>سفارش‌های جدید</span><strong>${newOrders.toLocaleString('fa-IR')}</strong></div><div class="sop-kpi"><span>محصولات فعال</span><strong>${active.toLocaleString('fa-IR')}</strong></div><div class="sop-kpi"><span>درآمد این ماه</span><strong>${sopMoney(monthIncome)}</strong></div>`}
function sopOverview(){const latest=sop.orders.slice().sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,6);sopLatestOrders.innerHTML=latest.length?latest.map(o=>`<div class="sop-row"><div><b>${esc(o.orderId||'سفارش')}</b><br><span>${esc(o.customerName||o.productName||'مشتری')} · ${esc(sopStatusFa(o.itemStatus||o.orderStatus||'Pending'))}</span></div><span class="sop-pill">${sopMoney(sopAmount(o))}</span></div>`).join(''):'<div class="sop-empty">هنوز سفارشی برای این فروشنده ثبت نشده است.</div>';const s=sop.session||{};sopStoreStatus.innerHTML=`<div class="sop-row"><div><b>${esc(s.storeName||'فروشگاه')}</b><br><span>${esc(s.email||s.phone||'')}</span></div><span class="sop-pill green">${esc(s.statusFa||s.status||'فعال')}</span></div><div class="sop-row"><div><b>کل محصولات</b><br><span>محصولات ثبت‌شده</span></div><span class="sop-pill">${sop.products.length.toLocaleString('fa-IR')}</span></div><div class="sop-row"><div><b>کل سفارش‌ها</b><br><span>سفارش‌های این فروشنده</span></div><span class="sop-pill">${sop.orders.length.toLocaleString('fa-IR')}</span></div>`}
function sopProductPrice(p){return p.discountPrice&&Number(p.discountPrice)<Number(p.price)?p.discountPrice:p.price}
function sopProductCard(p){return `<article class="sop-product"><img src="${esc(p.imageUrl||'https://i.postimg.cc/4NNrPWQR/serica_s_logo.jpg')}"><div class="sop-product-body"><div class="sop-meta"><span>${esc(p.category||'دسته')}</span><span class="sop-pill ${sopNorm(p.status).includes('inactive')?'red':'green'}">${esc(sopStatusFa(p.status||'active'))}</span></div><h4>${esc(p.name||'محصول')}</h4><div class="sop-meta"><span>موجودی: ${Number(p.stock||0).toLocaleString('fa-IR')}</span><span>${esc(p.productId||'')}</span></div><div class="sop-price">${sopMoney(sopProductPrice(p))}</div><div class="sop-actions"><button class="sop-btn light" onclick="sopEditProduct('${esc(p.productId||'')}')">ویرایش</button><button class="sop-btn green" onclick="sopQuickStock('${esc(p.productId||'')}')">موجودی</button><a class="sop-btn light" href="product-details.html?id=${encodeURIComponent(p.productId||p.id||'')}">مشاهده</a><button class="sop-btn danger" onclick="sopDisableProduct('${esc(p.productId||'')}')">غیرفعال</button></div></div></article>`}
function sopRenderProducts(){const q=sopNorm(sopProductSearch?.value||''),st=sopProductStatus?.value||'';const list=sop.products.filter(p=>{const hay=sopNorm([p.name,p.category,p.sku,p.tags,p.productId].join(' '));if(q&&!hay.includes(q))return false;const ps=sopNorm(p.status);if(st==='active'&&(ps.includes('inactive')||ps.includes('غیرفعال')))return false;if(st==='inactive'&&!(ps.includes('inactive')||ps.includes('غیرفعال')))return false;return true});sopProducts.innerHTML=list.length?list.map(sopProductCard).join(''):'<div class="sop-empty">محصولی برای این فروشنده دیده نشد.</div>'}
function sopFillForm(p){sopFormProductId.value=p.productId||'';sopFormName.value=p.name||'';sopFormCategory.value=p.category||'';sopFormPrice.value=p.price||'';sopFormDiscount.value=p.discountPrice||'';sopFormStock.value=p.stock||'';sopFormStatus.value=p.status||'active';sopFormImage.value=p.imageUrl||'';sopFormGallery.value=p.galleryImages||'';sopFormDesc.value=p.description||'';sopFormFull.value=p.fullDescription||'';sopSubmitProduct.textContent=p.productId?'ذخیره ویرایش':'ثبت محصول'}
function sopResetForm(){sopProductForm.reset();sopFormProductId.value='';sopSubmitProduct.textContent='ثبت محصول'}
function sopOpenNewProduct(){sopShow('add');sopResetForm()}
function sopEditProduct(id){const p=sop.products.find(x=>String(x.productId)===String(id));if(!p)return alert('محصول پیدا نشد');sopShow('add');sopFillForm(p)}
async function sopDisableProduct(id){if(!confirm('محصول غیرفعال شود؟'))return;const p=sop.products.find(x=>String(x.productId)===String(id))||{};try{await apiPost({action:'updateSellerProduct',productId:id,sellerId:sop.sellerId,status:'inactive',name:p.name,price:p.price,category:p.category});alert('محصول غیرفعال شد');await sopInit();sopShow('products')}catch(e){alert('خطا در تغییر وضعیت')}}
async function sopQuickStock(id){const p=sop.products.find(x=>String(x.productId)===String(id));if(!p)return;const stock=prompt('موجودی جدید:',p.stock||0);if(stock===null)return;try{await apiPost({action:'updateSellerProduct',productId:id,sellerId:sop.sellerId,stock:Number(stock),name:p.name,price:p.price,category:p.category,status:p.status||'active'});alert('موجودی ذخیره شد');await sopInit();sopShow('products')}catch(e){alert('خطا در ذخیره موجودی')}}
function sopOrderRows(){const q=sopNorm(sopOrderSearch?.value||''),st=sopOrderStatus?.value||'';return sop.orders.filter(o=>{const hay=sopNorm([o.orderId,o.productName,o.customerName,o.phone,o.trackingCode].join(' '));if(q&&!hay.includes(q))return false;if(st&&String(o.itemStatus||o.orderStatus)!==st)return false;return true})}
function sopRenderOrders(){
  const rows=sopOrderRows();
  sopOrdersTable.innerHTML=`<div class="sop-table-wrap"><table class="sop-table sop-advanced-orders"><thead><tr><th>کد سفارش</th><th>محصول و آماده‌سازی</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th><th>مشتری / تماس / آدرس</th><th>وضعیت</th><th>رهگیری</th><th>عملیات</th></tr></thead><tbody>${rows.length?rows.map(o=>`<tr><td><b>${esc(o.orderId||'-')}</b><br><small>${esc(o.createdAt||'')}</small></td><td><b>${esc(o.productName||'-')}</b><br><small>${esc(o.productId||'-')}</small><br><span class="sop-pill green">بسته‌بندی: ${sopQty(o).toLocaleString('fa-IR')} عدد</span></td><td><b class="sop-order-qty">${sopQty(o).toLocaleString('fa-IR')}</b> عدد</td><td>${sopMoney(sopUnitPrice(o))}</td><td><b>${sopMoney(sopAmount(o))}</b></td><td>${sopCustomerBlock(o)}</td><td><span class="sop-pill">${esc(sopStatusFa(o.itemStatus||o.orderStatus||'Pending'))}</span><br><small>${esc(sopStatusFa(o.deliveryStatus||'-'))}</small></td><td>${esc(o.trackingCode||'ثبت نشده')}</td><td><div class="sop-order-actions"><button class="sop-btn primary" onclick="sopOpenOrder('${esc(o.orderItemId||o.orderId||'')}')">مدیریت</button><button class="sop-btn green" onclick="sopQuickOrderStatus('${esc(o.orderItemId||o.orderId||'')}','Preparing','Ready')">آماده شد</button><button class="sop-btn light" onclick="sopQuickOrderStatus('${esc(o.orderItemId||o.orderId||'')}','Shipped','Shipped')">ارسال شد</button><button class="sop-btn light" onclick="sopPrintInvoice('${esc(o.orderItemId||o.orderId||'')}')">چاپ فاکتور</button><button class="sop-btn light" onclick="sopSendOrderWhatsApp('${esc(o.orderItemId||o.orderId||'')}')">واتساپ</button></div></td></tr>`).join(''):'<tr><td colspan="9">سفارشی ثبت نشده است.</td></tr>'}</tbody></table></div><p class="sop-muted" style="margin-top:10px">راهنما: تعداد برای آماده‌سازی بسته است. فاکتور چاپ می‌شود و متن واتساپ آماده ارسال است.</p>`;
}
function sopOpenOrder(id){const o=sop.orders.find(x=>String(x.orderItemId||x.orderId)===String(id));if(!o)return alert('سفارش پیدا نشد');sopModalOrderItemId.value=o.orderItemId||'';sopModalItemStatus.value=o.itemStatus||o.orderStatus||'Pending';sopModalDelivery.value=o.deliveryStatus||'Preparing';sopModalTracking.value=o.trackingCode||'';sopOrderModal.classList.add('active')}
function sopCloseOrder(){sopOrderModal.classList.remove('active')}
async function sopTrack(){const code=sopTrackingInput.value.trim();if(!code)return alert('کد را وارد کن');try{const res=await apiGet('trackOrder',{orderId:code});const item=res.data||res.item||{};const items=res.items||[];sopTrackingResult.innerHTML=`<div class="sop-card"><h3>نتیجه رهگیری</h3><p>کد سفارش: <b>${esc(item.orderId||code)}</b></p><p>وضعیت: ${esc(sopStatusFa(item.orderStatus||item.itemStatus||'-'))}</p><p>کد رهگیری: ${esc(item.trackingCode||'-')}</p>${items.length?'<hr>'+items.map(x=>`<p>${esc(x.productName||'محصول')} - ${esc(sopStatusFa(x.deliveryStatus||x.itemStatus||''))}</p>`).join(''):''}</div>`}catch(e){sopTrackingResult.innerHTML='<div class="sop-empty">سفارش پیدا نشد.</div>'}}
function sopFilterFinance(){const r=sopFinanceRange?.value||'all';const today=new Date().toISOString().slice(0,10),month=new Date().toISOString().slice(0,7),year=new Date().toISOString().slice(0,4);return sop.orders.filter(o=>{const d=sopDate(o.createdAt||o.orderDate);if(r==='today')return d===today;if(r==='month')return d.slice(0,7)===month;if(r==='year')return d.slice(0,4)===year;return true})}
function sopRenderFinance(){const rows=sopFilterFinance();const total=rows.reduce((a,b)=>a+sopAmount(b),0),seller=rows.reduce((a,b)=>a+sopSellerShare(b),0),market=rows.reduce((a,b)=>a+sopMarketShare(b),0);sopFinanceCards.innerHTML=`<div class="sop-kpi"><span>کل فروش</span><strong>${sopMoney(total)}</strong></div><div class="sop-kpi"><span>سهم فروشنده</span><strong>${sopMoney(seller)}</strong></div><div class="sop-kpi"><span>سهم sericamarket</span><strong>${sopMoney(market)}</strong></div>`;sopFinanceTable.innerHTML=`<div class="sop-table-wrap"><table class="sop-table"><thead><tr><th>سفارش</th><th>محصول</th><th>کل</th><th>سهم فروشنده</th><th>سهم سایت</th><th>تاریخ</th></tr></thead><tbody>${rows.length?rows.map(o=>`<tr><td>${esc(o.orderId||'-')}</td><td>${esc(o.productName||'-')}</td><td>${sopMoney(sopAmount(o))}</td><td>${sopMoney(sopSellerShare(o))}</td><td>${sopMoney(sopMarketShare(o))}</td><td>${esc(o.createdAt||'-')}</td></tr>`).join(''):'<tr><td colspan="6">داده مالی وجود ندارد.</td></tr>'}</tbody></table></div>`}

function sopStore(){
  const s=sop.session||{};
  sopStoreInfo.innerHTML=`
    <form class="sop-form" id="sopStoreForm">
      <label>نام فروشگاه<input name="storeName" value="${esc(s.storeName||'')}" required></label>
      <label>نام مالک<input name="ownerName" value="${esc(s.ownerName||'')}"></label>
      <label>ایمیل<input name="email" value="${esc(s.email||'')}"></label>
      <label>شماره تماس<input name="phone" value="${esc(s.phone||'')}"></label>
      <label>شماره واتساپ<input name="whatsapp" value="${esc(s.whatsapp||s.phone||'')}" placeholder="مثلاً 937xxxxxxxx"></label>
      <label>شهر<input name="city" value="${esc(s.city||'')}"></label>
      <label class="full">آدرس فروشگاه<input name="address" value="${esc(s.address||'')}"></label>
      <label>لینک لوگوی فروشگاه<input name="logoUrl" value="${esc(s.logoUrl||s.storeLogoUrl||'')}"></label>
      <label>لینک بنر فروشگاه<input name="bannerUrl" value="${esc(s.bannerUrl||'')}"></label>
      <label>تمرکز دسته‌بندی<input name="categoryFocus" value="${esc(s.categoryFocus||'')}" placeholder="مثلاً شوینده، بهداشت، پوشاک"></label>
      <label>وضعیت<select name="status" disabled><option>${esc(s.statusFa||s.status||'فعال')}</option></select></label>
      <label class="full">توضیح فروشگاه<textarea name="storeDescription" rows="4" placeholder="معرفی کوتاه فروشگاه برای مشتریان">${esc(s.storeDescription||s.description||'')}</textarea></label>
      <div class="full sop-settings-preview">
        <div class="sop-store-preview-card">
          <img src="${esc(s.logoUrl||s.storeLogoUrl||'https://i.postimg.cc/4NNrPWQR/serica_s_logo.jpg')}" onerror="this.src='https://i.postimg.cc/4NNrPWQR/serica_s_logo.jpg'">
          <div>
            <b>${esc(s.storeName||'فروشگاه')}</b>
            <span>${esc(s.city||'شهر ثبت نشده')} · ${esc(s.categoryFocus||'دسته‌بندی ثبت نشده')}</span>
            <p>${esc(s.storeDescription||s.description||'توضیح فروشگاه هنوز ثبت نشده است.')}</p>
          </div>
        </div>
      </div>
      <button class="sop-btn primary full" type="submit">ذخیره تنظیمات فروشگاه</button>
    </form>
    <div class="sop-card" style="margin-top:16px">
      <h3>راهنمای تکمیل پروفایل فروشگاه</h3>
      <div class="sop-rowlist">
        <div class="sop-row"><b>لوگو</b><span>تصویر مربع و واضح بهتر است</span></div>
        <div class="sop-row"><b>واتساپ</b><span>برای دریافت سفارش و تماس مشتری</span></div>
        <div class="sop-row"><b>توضیح فروشگاه</b><span>اعتماد مشتری را بیشتر می‌کند</span></div>
      </div>
    </div>
  `;
  const form=document.getElementById('sopStoreForm');
  form?.addEventListener('submit',sopSaveStoreSettings);
}
async function sopSaveStoreSettings(e){
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target).entries());
  data.action='updateSellerProfile';
  data.sellerId=sop.sellerId;
  try{
    let res=await apiPost(data);
    if(!res || !res.success){
      // fallback for Code.gs versions that use setSellerStatus/updateSellerProduct only
      res=await apiPost(Object.assign({},data,{action:'updateSellerProfile'}));
    }
    if(res&&res.success){
      alert('تنظیمات فروشگاه ذخیره شد ✅');
      sop.session=Object.assign({},sop.session,data);
      localStorage.setItem('serica_seller',JSON.stringify(sop.session));
      sopBrand();
      sopStore();
    }else{
      alert((res&&res.message)||'خطا در ذخیره تنظیمات');
    }
  }catch(err){
    alert('خطا در ارتباط با سرور');
  }
}

function sopShow(v){document.querySelectorAll('.sop-view').forEach(x=>x.classList.remove('active'));document.getElementById('sop-'+v)?.classList.add('active');document.querySelectorAll('.sop-menu button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));sopPageTitle.textContent=document.querySelector('.sop-menu button.active span')?.textContent||'داشبورد فروشنده';sopSidebar.classList.remove('open');if(v==='products')sopRenderProducts();if(v==='orders')sopRenderOrders();if(v==='finance')sopRenderFinance()}
async function sopInit(){await sopLoad();sopBrand();sopKpis();sopOverview();sopRenderProducts();sopRenderOrders();sopRenderFinance();sopStore()}
document.addEventListener('DOMContentLoaded',()=>{sopMobileBtn?.addEventListener('click',()=>sopSidebar.classList.toggle('open'));document.querySelectorAll('.sop-menu button').forEach(b=>b.addEventListener('click',()=>sopShow(b.dataset.view)));sopProductSearch?.addEventListener('input',sopRenderProducts);sopProductStatus?.addEventListener('change',sopRenderProducts);sopOrderSearch?.addEventListener('input',sopRenderOrders);sopOrderStatus?.addEventListener('change',sopRenderOrders);sopFinanceRange?.addEventListener('change',sopRenderFinance);sopProductForm?.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());data.action=data.productId?'updateSellerProduct':'addSellerProduct';data.sellerId=sop.sellerId;try{const res=await apiPost(data);if(res&&res.success){alert(data.productId?'محصول ویرایش شد ✅':'محصول ثبت شد ✅');sopResetForm();await sopInit();sopShow('products')}else alert((res&&res.message)||'خطا در ذخیره محصول')}catch(err){alert('خطا در ارتباط با سرور')}});sopOrderForm?.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());data.action='updateSellerOrderItem';if(!data.trackingCode&&(data.deliveryStatus==='Shipped'||data.deliveryStatus==='InTransit'))data.trackingCode='TRK_'+Date.now();try{const res=await apiPost(data);if(res&&res.success){alert('وضعیت سفارش ذخیره شد ✅');sopCloseOrder();await sopInit();sopShow('orders')}else alert((res&&res.message)||'خطا در ذخیره سفارش')}catch(err){alert('خطا در ارتباط با سرور')}});sopInit()});


/* ===== Seller Advanced Orders ===== */
function sopOrderText(o){
  return `سفارش sericamarket
کد سفارش: ${o.orderId||'-'}
محصول: ${o.productName||'-'}
تعداد: ${sopQty(o)} عدد
قیمت واحد: ${sopMoney(sopUnitPrice(o))}
جمع محصول: ${sopMoney(sopAmount(o))}
مشتری: ${o.customerName||'-'}
تماس: ${o.phone||o.customerPhone||'-'}
آدرس: ${o.address||o.customerAddress||o.city||'-'}
وضعیت: ${sopStatusFa(o.itemStatus||o.orderStatus||'Pending')}
رهگیری: ${o.trackingCode||'ثبت نشده'}`;
}
function sopSendOrderWhatsApp(id){
  const o=sop.orders.find(x=>String(x.orderItemId||x.orderId)===String(id));
  if(!o)return alert('سفارش پیدا نشد');
  const s=sop.session||{};
  const phone=String(s.whatsapp||s.phone||o.phone||o.customerPhone||'').replace(/[^\d]/g,'');
  const text=encodeURIComponent(sopOrderText(o));
  window.open(phone?`https://wa.me/${phone}?text=${text}`:`https://wa.me/?text=${text}`,'_blank');
}
function sopPrintInvoice(id){
  const o=sop.orders.find(x=>String(x.orderItemId||x.orderId)===String(id));
  if(!o)return alert('سفارش پیدا نشد');
  const html=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>فاکتور</title><style>body{font-family:Tahoma,Arial;padding:25px;color:#111}.box{max-width:820px;margin:auto;border:1px solid #ddd;border-radius:18px;padding:22px}.top{display:flex;justify-content:space-between;border-bottom:2px solid #ff6b00;margin-bottom:15px}.brand{font-size:24px;font-weight:900;color:#ff6b00}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:10px;text-align:right}th{background:#fff7ed}.total{font-size:20px;color:#ff6b00;font-weight:900}@media print{button{display:none}.box{border:0}}</style></head><body><div class="box"><div class="top"><h2>فاکتور سفارش</h2><div class="brand">sericamarket</div></div><table><tbody><tr><th>کد سفارش</th><td>${esc(o.orderId||'-')}</td></tr><tr><th>محصول</th><td>${esc(o.productName||'-')}</td></tr><tr><th>تعداد</th><td>${sopQty(o).toLocaleString('fa-IR')} عدد</td></tr><tr><th>قیمت واحد</th><td>${sopMoney(sopUnitPrice(o))}</td></tr><tr><th>جمع</th><td class="total">${sopMoney(sopAmount(o))}</td></tr><tr><th>مشتری</th><td>${esc(o.customerName||'-')}</td></tr><tr><th>تماس</th><td>${esc(o.phone||o.customerPhone||'-')}</td></tr><tr><th>آدرس</th><td>${esc(o.address||o.customerAddress||o.city||'-')}</td></tr><tr><th>وضعیت</th><td>${esc(sopStatusFa(o.itemStatus||o.orderStatus||'Pending'))}</td></tr><tr><th>رهگیری</th><td>${esc(o.trackingCode||'ثبت نشده')}</td></tr></tbody></table><p><button onclick="window.print()">چاپ</button></p></div><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
  const w=window.open('','_blank'); w.document.write(html); w.document.close();
}
function sopQuickOrderStatus(id,status,delivery){
  const o=sop.orders.find(x=>String(x.orderItemId||x.orderId)===String(id));
  if(!o)return alert('سفارش پیدا نشد');
  sopModalOrderItemId.value=o.orderItemId||'';
  sopModalItemStatus.value=status||o.itemStatus||o.orderStatus||'Pending';
  sopModalDelivery.value=delivery||o.deliveryStatus||'Preparing';
  sopModalTracking.value=o.trackingCode||((delivery==='Shipped'||delivery==='InTransit')?'TRK_'+Date.now():'');
  sopOrderForm.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
}
