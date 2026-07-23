/**
 * ALDURR COSMETICS — MAIN JS
 * Hero slider · Products · Testimonials · Mobile menu · Search
 */

'use strict';

/* =============================================
   SECURITY: Disable Right-Click & Inspect shortcuts
   =============================================*/
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  // Block F12, Ctrl+Shift+I, Ctrl+U, Ctrl+Shift+J, Ctrl+Shift+C
  if (
    e.key === 'F12' ||
    (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key)) ||
    (e.ctrlKey && e.key === 'U')
  ) {
    e.preventDefault();
    return false;
  }
});

/* =============================================
   HERO SLIDER
   =============================================*/
let currentSlide = 0;
let sliderInterval;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.slider-dots .dot');

function goToSlide(n) {
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
}

function changeSlide(dir) {
  goToSlide(currentSlide + dir);
  resetInterval();
}

function resetInterval() {
  clearInterval(sliderInterval);
  sliderInterval = setInterval(() => changeSlide(1), 5000);
}

if (slides.length) {
  resetInterval();
}

/* =============================================
   RENDER PRODUCTS
   =============================================*/
function buildProductCard(prod) {
  const stars = '★'.repeat(prod.stars) + '☆'.repeat(5 - prod.stars);
  const swatchesHtml = (prod.swatches || []).map(c =>
    `<div class="swatch" style="background:${c}" title="${c}"></div>`
  ).join('');

  const isSaved = wishlist.has(prod.id);
  const badgeHtml = prod.badge
    ? `<span class="prod-badge ${prod.badge}">${prod.badge === 'new' ? 'جديد' : 'تخفيض'}</span>`
    : '';

  const oldPriceHtml = prod.oldPrice
    ? `<span class="prod-old">${prod.oldPrice} جنية مصري</span>`
    : '';

  const imageHtml = prod.image
    ? `<img src="${prod.image}" alt="${prod.name}" loading="lazy">`
    : `<div class="prod-img-placeholder" style="background:${prod.bgColor}">${prod.emoji}</div>`;

  return `
    <article class="prod-card${prod.isCustom ? ' custom' : ''}" data-id="${prod.id}" onclick="deleteProduct('${prod.id}')">
      <div class="prod-img-wrap">
        ${imageHtml}
        ${badgeHtml}
        <button
          class="prod-overlay"
          type="button"
          onclick="event.stopPropagation(); addToCart('${prod.id}')"
          aria-label="أضيفي ${prod.name} للسلة"
        >أضيفي للسلة 🛍</button>
        <button
          class="wish-btn${isSaved ? ' active' : ''}"
          type="button"
          onclick="event.stopPropagation(); toggleWish(this, '${prod.id}')"
          aria-label="أضيفي للمفضلة"
          aria-pressed="${isSaved ? 'true' : 'false'}"
        >
          <svg viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/>
          </svg>
        </button>
        ${prod.isCustom ? '<span class="prod-delete-hint">اضغطي للحذف</span>' : ''}
      </div>
      <div class="prod-body">
        <div class="prod-stars" aria-label="${prod.stars} نجوم">${stars}</div>
        <p class="prod-name">${prod.name}</p>
        <p class="prod-shade">${prod.shade || ''}</p>
        <div class="prod-swatches" aria-label="الألوان المتاحة">${swatchesHtml}</div>
        <div class="prod-pricing">
          ${oldPriceHtml}
          <span class="prod-price">${prod.price} جنية مصري</span>
        </div>
        <button
          class="add-to-cart-btn"
          type="button"
          onclick="event.stopPropagation(); addToCart('${prod.id}')"
        >أضيفي للسلة</button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const lipsGrid = document.getElementById('lipsGrid');
  const cheeksGrid = document.getElementById('cheeksGrid');
  const productsData = getProductsData();

  if (lipsGrid && productsData.lips) {
    lipsGrid.innerHTML = productsData.lips.map(buildProductCard).join('');
  }
  if (cheeksGrid && productsData.cheeks) {
    cheeksGrid.innerHTML = productsData.cheeks.map(buildProductCard).join('');
  }
}

/* =============================================
   ADD TO CART
   =============================================*/
let pendingCartProductId = null;

function addToCart(productId) {
  pendingCartProductId = productId;
  openUserInfoModal();
}

function submitCartUserInfo(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const name = String(formData.get('name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const address = String(formData.get('address') || '').trim();
  const age = String(formData.get('age') || '').trim();

  if (!name || !phone || !address || !age) {
    showToast('من فضلك املأ جميع الحقول', 'error');
    return;
  }

  const allProds = Object.values(getProductsData()).flat();
  const prod = allProds.find(p => p.id === pendingCartProductId);
  if (!prod) {
    showToast('حدث خطأ، حاول مرة أخرى', 'error');
    closeUserInfoModal();
    return;
  }

  saveAdminUserData({
    id: `order-${Date.now()}`,
    name,
    phone,
    address,
    age,
    productId: prod.id,
    productName: prod.name,
    createdAt: new Date().toISOString()
  });

  Cart.add(prod);
  closeUserInfoModal();
  showToast('تم حفظ بياناتك وإضافة المنتج للسلة ✓', 'success');
}

function saveAdminUserData(entry) {
  try {
    const orders = JSON.parse(localStorage.getItem('aldurr_admin_orders') || '[]');
    orders.push(entry);
    localStorage.setItem('aldurr_admin_orders', JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
}

function openUserInfoModal() {
  let modal = document.getElementById('userInfoModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'userInfoModal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="userInfoTitle">
        <button class="modal-close" type="button" onclick="closeUserInfoModal()" aria-label="إغلاق">✕</button>
        <h3 id="userInfoTitle">معلومات الطلب</h3>
        <form id="userInfoForm" class="add-product-form">
          <label>الاسم<input type="text" name="name" required placeholder="اسمك الكامل"></label>
          <label>رقم الهاتف<input type="tel" name="phone" required placeholder="010xxxxxxxx"></label>
          <label>مكان السكن<input type="text" name="address" required placeholder="المدينة أو العنوان"></label>
          <label>العمر<input type="number" name="age" required min="10" max="120" placeholder="العمر"></label>
          <div class="form-actions">
            <button type="button" class="btn-outline" onclick="closeUserInfoModal()">إلغاء</button>
            <button type="submit" class="btn-primary">إرسال الطلب</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#userInfoForm').addEventListener('submit', submitCartUserInfo);
    modal.addEventListener('click', event => {
      if (event.target === modal) closeUserInfoModal();
    });
  }
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modal.querySelector('input[name="name"]')?.focus();
}

function closeUserInfoModal() {
  const modal = document.getElementById('userInfoModal');
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  const form = modal.querySelector('form');
  form?.reset();
}

function deleteProduct(productId) {
  const customProducts = getCustomProducts();
  const index = customProducts.findIndex(product => product.id === productId);

  if (index === -1) {
    return;
  }

  customProducts.splice(index, 1);
  saveCustomProducts(customProducts);
  renderProducts();
  showToast('تم حذف المنتج بنجاح', 'success');
}

/* =============================================
   WISHLIST
   =============================================*/
const wishlist = new Set(JSON.parse(localStorage.getItem('so_wishlist') || '[]'));

function updateWishlistCount() {
  const countEl = document.getElementById('wishlistCount');
  if (!countEl) return;
  countEl.textContent = wishlist.size;
  countEl.classList.toggle('has-items', wishlist.size > 0);
}

function toggleWish(btn, id) {
  const active = wishlist.has(id);
  if (active) {
    wishlist.delete(id);
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
    showToast('تمت الإزالة من المفضلة');
  } else {
    wishlist.add(id);
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    showToast('تمت الإضافة للمفضلة ♥', 'success');
  }
  try {
    localStorage.setItem('so_wishlist', JSON.stringify([...wishlist]));
  } catch { }
  updateWishlistCount();
}

function toggleWishlistPanel() {
  const productsSection = document.getElementById('products');
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  showToast('اتجهت إلى المنتجات، اضغطي على قلب المنتج لإضافته للمفضلة');
  updateWishlistCount();
}

/* =============================================
   TESTIMONIALS
   =============================================*/
let testiIndex = 0;
const TESTI_PER_PAGE = 3;

function renderTestimonials() {
  const track = document.getElementById('testiTrack');
  const dotsEl = document.getElementById('testiDots');
  if (!track || !TESTIMONIALS) return;

  track.innerHTML = TESTIMONIALS.map(t => `
    <div class="testi-card">
      <div class="testi-stars">${'★'.repeat(t.stars)}</div>
      <p class="testi-text">${t.text}</p>
      <div class="testi-user">
        <div class="testi-avatar">${t.initial}</div>
        <div>
          <p class="testi-name">${t.name}</p>
          <p class="testi-date">${t.date}</p>
        </div>
      </div>
    </div>
  `).join('');

  // Dots
  const pageCount = Math.ceil(TESTIMONIALS.length / TESTI_PER_PAGE);
  if (dotsEl) {
    dotsEl.innerHTML = Array.from({ length: pageCount }, (_, i) =>
      `<button class="dot ${i === 0 ? 'active' : ''}" onclick="goToTesti(${i})" aria-label="صفحة ${i + 1}"></button>`
    ).join('');
  }
}

function goToTesti(page) {
  const track = document.getElementById('testiTrack');
  const cards = track.querySelectorAll('.testi-card');
  const dotsEl = document.getElementById('testiDots');

  // Determine visible count based on screen
  const perPage = window.innerWidth < 700 ? 1 : 3;
  const offset = page * perPage;
  const cardW = cards[0] ? cards[0].offsetWidth + 19 : 0; // 19 = gap

  track.style.transform = `translateX(${offset * cardW * -1}px)`;
  testiIndex = page;

  dotsEl?.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active', i === page);
  });
}

/* =============================================
   SEARCH
   =============================================*/
function toggleSearch() {
  const bar = document.getElementById('searchBar');
  const open = bar.hidden;
  bar.hidden = !open;
  if (open) {
    document.getElementById('searchInput')?.focus();
  }
}

function doSearch() {
  const q = document.getElementById('searchInput')?.value.trim();
  if (!q) return;
  const productsSection = document.getElementById('products');
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  showToast(`تمت مشاهدة المنتجات المتعلقة بـ: ${q}`);
}

function openAddProductModal() {
  const modal = document.getElementById('addProductModal');
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modal.querySelector('input[name="name"]')?.focus();
}

function closeAddProductModal() {
  const modal = document.getElementById('addProductModal');
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = '';
}

function handleAddProductSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const product = {
    id: `custom-${Date.now()}`,
    name: String(formData.get('name') || '').trim(),
    category: String(formData.get('category') || 'lips'),
    image: String(formData.get('image') || 'image/makeup.jpeg'),
    price: Number(formData.get('price') || 0),
    oldPrice: null,
    badge: 'new',
    stars: 5,
    reviews: 1,
    swatches: ['#c8768a', '#f2d2da'],
    shade: String(formData.get('shade') || '').trim(),
    emoji: '✨',
    bgColor: '#fce8f0',
    isCustom: true
  };

  const customProducts = getCustomProducts();
  customProducts.push(product);
  saveCustomProducts(customProducts);
  renderProducts();
  form.reset();
  closeAddProductModal();
  showToast('تمت إضافة المنتج بنجاح ✨', 'success');
}

document.getElementById('searchInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') doSearch();
  if (e.key === 'Escape') toggleSearch();
});

/* =============================================
   MOBILE MENU
   =============================================*/
let menuOpen = false;
let mobileMenu = null;

function toggleMenu() {
  menuOpen = !menuOpen;
  const btn = document.getElementById('hamburgerBtn');
  btn.classList.toggle('open', menuOpen);
  btn.setAttribute('aria-expanded', menuOpen);

  if (menuOpen) {
    if (!mobileMenu) mobileMenu = createMobileMenu();
    document.body.appendChild(mobileMenu);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => mobileMenu.classList.add('open'));
  } else {
    mobileMenu?.classList.remove('open');
    setTimeout(() => mobileMenu?.remove(), 350);
    document.body.style.overflow = '';
  }
}

function createMobileMenu() {
  const overlay = document.createElement('div');
  overlay.className = 'cart-overlay';
  overlay.style.zIndex = '1500';
  overlay.onclick = toggleMenu;
  document.body.appendChild(overlay);

  const menu = document.createElement('nav');
  menu.className = 'mobile-menu';
  menu.setAttribute('role', 'navigation');
  menu.innerHTML = `
    <div class="mobile-menu-logo"><img src="logo.png" alt="ALDURR Cosmetics logo" class="mobile-logo-img"><span>ALDURR</span> Cosmetics</div>
    <a href="#categories">الفئات</a>
    <a href="#products">المنتجات</a>
    <a href="#reviews">الآراء</a>
    <a href="#footer" style="margin-top:1rem">تواصلي معنا</a>
  `;

  // Remove overlay when menu opens
  menu.addEventListener('click', e => {
    if (e.target.tagName === 'A') overlay.remove();
  });

  return menu;
}

/* =============================================
   STICKY HEADER SHADOW
   =============================================*/
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

/* =============================================
   TOAST
   =============================================*/
let toastTimer;

function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.className = 'toast';
  }, 2800);
}

/* =============================================
   SMOOTH ANCHOR SCROLL
   =============================================*/
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =============================================
   INIT
   =============================================*/
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderTestimonials();
  updateWishlistCount();
  document.getElementById('addProductForm')?.addEventListener('submit', handleAddProductSubmit);
  document.getElementById('addProductModal')?.addEventListener('click', event => {
    if (event.target.id === 'addProductModal') closeAddProductModal();
  });
});
