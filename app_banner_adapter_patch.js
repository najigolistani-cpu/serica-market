/**
 * Serica frontend banner adapter patch
 * Use if app.js expects subtitle/linkUrl/buttonText but your sheet has:
 * bannerId,title,placement,imageUrl,mobileImageUrl,linkType,linkTarget,sortOrder,startDate,endDate,status
 */

async function loadSericaBanners() {
  const bannerBox =
    document.getElementById('dynamicHeroBanner') ||
    document.getElementById('heroBanner') ||
    document.getElementById('banners') ||
    document.querySelector('.dynamic-hero');

  if (!bannerBox) return;

  try {
    const res = await fetch(API_URL + '?action=getBanners');
    const data = await res.json();

    const banners = (data.banners || []).filter(b => {
      const placement = String(b.placement || 'home').toLowerCase();
      return placement === 'home' || placement === 'hero' || placement === 'main' || placement === 'خانه';
    });

    if (!banners.length) {
      bannerBox.innerHTML = '<div class="empty-banner">فعلاً بنری فعال نیست.</div>';
      return;
    }

    let i = 0;

    function renderBanner() {
      const b = banners[i];
      const img = window.innerWidth <= 768 && b.mobileImageUrl ? b.mobileImageUrl : b.imageUrl;
      const link = b.linkTarget || b.linkUrl || '#';

      bannerBox.innerHTML = `
        <div class="serica-hero-slide" style="background-image:url('${img}')">
          <div class="serica-hero-overlay">
            <h2>${b.title || 'sericamarket'}</h2>
            <a class="serica-hero-btn" href="${link}">مشاهده</a>
          </div>
        </div>
      `;

      i = (i + 1) % banners.length;
    }

    renderBanner();
    if (banners.length > 1) setInterval(renderBanner, 4500);

  } catch (err) {
    console.error('Banner load error:', err);
    bannerBox.innerHTML = '<div class="empty-banner">خطا در دریافت بنرها.</div>';
  }
}

document.addEventListener('DOMContentLoaded', loadSericaBanners);