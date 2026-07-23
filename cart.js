/**
 * ALDURR COSMETICS — CART SYSTEM
 * يُحفظ السلة في localStorage
 */

const Cart = (() => {
  const STORAGE_KEY = 'aldurr_cosmetics_cart';

  let items = load();

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch { }
  }

  function getAll() { return [...items]; }

  function getCount() {
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  function getTotal() {
    return items.reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function add(product) {
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      existing.qty = Math.min(existing.qty + 1, 99);
    } else {
      items.push({ ...product, qty: 1 });
    }
    save();
    updateUI();
    return true;
  }

  function remove(id) {
    items = items.filter(i => i.id !== id);
    save();
    updateUI();
    renderCartItems();
  }

  function updateQty(id, delta) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.qty = Math.max(1, Math.min(99, item.qty + delta));
    if (item.qty === 0) remove(id);
    else { save(); updateUI(); renderCartItems(); }
  }

  function updateUI() {
    const count = getCount();
    const countEl = document.getElementById('cartCount');
    if (!countEl) return;
    countEl.textContent = count;
    countEl.classList.toggle('has-items', count > 0);
  }

  function renderCartItems() {
    const container = document.getElementById('cartItems');
    const empty = document.getElementById('cartEmpty');
    const footer = document.getElementById('cartFooter');
    const totalEl = document.getElementById('cartTotal');
    if (!container) return;

    if (items.length === 0) {
      container.innerHTML = '';
      container.appendChild(empty || createEmptyEl());
      if (empty) empty.hidden = false;
      if (footer) footer.hidden = true;
      return;
    }

    if (empty) empty.hidden = true;
    if (footer) footer.hidden = false;
    if (totalEl) totalEl.textContent = getTotal().toFixed(0) + ' جنية مصري';

    // Re-render items
    const existing = container.querySelectorAll('.cart-item');
    existing.forEach(el => el.remove());

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div class="cart-item-img">${item.emoji || '🛍'}</div>
        <div class="cart-item-info">
          <p class="cart-item-name">${escHtml(item.name)}</p>
          <p class="cart-item-price">${(item.price * item.qty).toFixed(0)} جنية مصري</p>
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="Cart.updateQty('${item.id}', -1)" aria-label="إنقاص">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="Cart.updateQty('${item.id}', 1)" aria-label="زيادة">+</button>
          </div>
        </div>
        <button class="cart-remove" onclick="Cart.remove('${item.id}')" aria-label="حذف المنتج">✕</button>
      `;
      container.appendChild(div);
    });
  }

  function createEmptyEl() {
    const d = document.createElement('div');
    d.className = 'cart-empty';
    d.id = 'cartEmpty';
    d.innerHTML = `<div style="font-size:48px;margin-bottom:1rem">🛍</div><p>سلتك فارغة</p>`;
    return d;
  }

  function escHtml(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  }

  // Init
  updateUI();

  return { getAll, getCount, getTotal, add, remove, updateQty, renderCartItems };
})();

/* === Cart Sidebar === */
let cartOpen = false;

function toggleCart() {
  cartOpen = !cartOpen;
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');

  if (cartOpen) {
    sidebar.hidden = false;
    overlay.hidden = false;
    // Animate next frame
    requestAnimationFrame(() => {
      sidebar.classList.add('open');
      Cart.renderCartItems();
    });
    document.body.style.overflow = 'hidden';
  } else {
    sidebar.classList.remove('open');
    setTimeout(() => {
      sidebar.hidden = true;
      overlay.hidden = true;
    }, 350);
    document.body.style.overflow = '';
  }
}
