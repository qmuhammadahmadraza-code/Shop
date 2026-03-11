// ============================================================
// CART SYSTEM
// ============================================================
const Cart = {
  get() { return JSON.parse(localStorage.getItem('samanCart') || '[]'); },
  save(items) { localStorage.setItem('samanCart', JSON.stringify(items)); this.updateBadge(); this.renderDrawer(); },
  add(product) {
    const items = this.get();
    const existing = items.find(i => i.id === product.id);
    if (existing) existing.qty += 1; else items.push({...product, qty:1});
    this.save(items); this.pulseCartBadge();
  },
  remove(id) { this.save(this.get().filter(i => i.id !== id)); },
  updateQty(id, qty) {
    const items = this.get(); const item = items.find(i => i.id === id);
    if (item) { item.qty = Math.max(1, qty); this.save(items); }
  },
  total() { return this.get().reduce((sum,i) => sum + i.price * i.qty, 0); },
  count() { return this.get().reduce((sum,i) => sum + i.qty, 0); },
  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) { const c = this.count(); badge.textContent = c; badge.style.display = c > 0 ? 'flex' : 'none'; }
  },
  pulseCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) { badge.classList.remove('pulse'); void badge.offsetWidth; badge.classList.add('pulse'); }
  },
  renderDrawer() {
    const drawer = document.getElementById('cart-drawer-items');
    const drawerTotal = document.getElementById('cart-drawer-total');
    if (!drawer) return;
    const items = this.get();
    if (items.length === 0) {
      drawer.innerHTML = `<div class="drawer-empty"><span>🛒</span><p>Your cart is empty</p></div>`;
    } else {
      drawer.innerHTML = items.map(item => `
        <div class="drawer-item" id="ditem-${item.id}">
          <img src="${item.img}" alt="${item.name}" />
          <div class="drawer-item-info">
            <p class="drawer-item-name">${item.name}</p>
            <p class="drawer-item-price">Rs.${item.price.toFixed(0)} × ${item.qty}</p>
          </div>
          <button class="drawer-remove" onclick="Cart.remove('${item.id}')">×</button>
        </div>`).join('');
    }
    if (drawerTotal) drawerTotal.textContent = `Rs.${this.total().toFixed(0)}`;
  },
  init() { this.updateBadge(); this.renderDrawer(); }
};

// ============================================================
// INJECT NAVBAR
// ============================================================
function injectNav(activePage) {
  const pages  = ['index','shop','skincare','makeup','about','contact'];
  const labels = ['Home','Shop','Skincare','Makeup','About','Contact'];
  const hrefs  = ['index.html','shop.html','skincare.html','makeup.html','about.html','contact.html'];

  const navLinks = labels.map((label,i) =>
    `<a href="${hrefs[i]}" class="nav-link${pages[i]===activePage?' active':''}">${label}</a>`
  ).join('');

  document.body.insertAdjacentHTML('afterbegin', `
  <nav class="navbar" id="navbar">
    <a href="index.html" class="nav-logo">Saman Cosmetics</a>
    <div class="nav-links" id="nav-links">${navLinks}</div>
    <div class="nav-right">
      <button class="cart-btn" id="cart-btn" aria-label="Open cart">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <span class="cart-badge" id="cart-badge">0</span>
      </button>
      <button class="hamburger" id="hamburger" aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </nav>

  <div class="mobile-overlay" id="mobile-overlay"></div>
  <div class="mobile-menu" id="mobile-menu">
    <button class="mobile-close" id="mobile-close">×</button>
    ${labels.map((label,i) => `<a href="${hrefs[i]}" class="mobile-link">${label}</a>`).join('')}
  </div>

  <div class="drawer-overlay" id="drawer-overlay"></div>
  <div class="cart-drawer" id="cart-drawer">
    <div class="drawer-header">
      <h3>Your Cart</h3>
      <button class="drawer-close" id="drawer-close">×</button>
    </div>
    <div class="drawer-items" id="cart-drawer-items"></div>
    <div class="drawer-footer">
      <div class="drawer-total-row"><span>Subtotal</span><span id="cart-drawer-total">Rs.0</span></div>
      <a href="cart.html" class="btn-gold drawer-cart-btn">View Full Cart</a>
    </div>
  </div>`);

  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.add('open');
    document.getElementById('mobile-overlay').classList.add('open');
  });
  const closeMenu = () => {
    document.getElementById('mobile-menu').classList.remove('open');
    document.getElementById('mobile-overlay').classList.remove('open');
  };
  document.getElementById('mobile-close').addEventListener('click', closeMenu);
  document.getElementById('mobile-overlay').addEventListener('click', closeMenu);

  document.getElementById('cart-btn').addEventListener('click', () => {
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('drawer-overlay').classList.add('open');
  });
  const closeDrawer = () => {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('drawer-overlay').classList.remove('open');
  };
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);
  document.getElementById('drawer-overlay').addEventListener('click', closeDrawer);

  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
  });

  Cart.init();
}

// ============================================================
// INJECT FOOTER
// ============================================================
function injectFooter() {
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a href="index.html" class="footer-logo">Saman Cosmetics</a>
        <p>Care of beauty — natural formulas trusted by thousands of women across Pakistan.</p>
        <div class="social-links">
          <a href="#" aria-label="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
          <a href="#" aria-label="Facebook"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg></a>
          <a href="#" aria-label="WhatsApp"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg></a>
        </div>
      </div>
      <div class="footer-links">
        <h4>Shop</h4>
        <a href="shop.html">All Products</a>
        <a href="skincare.html">Skincare</a>
        <a href="makeup.html">Makeup</a>
      </div>
      <div class="footer-links">
        <h4>Company</h4>
        <a href="about.html">About Us</a>
        <a href="contact.html">Contact</a>
      </div>
      <div class="footer-newsletter">
        <h4>Stay in the loop</h4>
        <p>Get new arrivals and exclusive offers.</p>
        <div class="newsletter-form">
          <input type="email" placeholder="your@email.com" />
          <button class="btn-gold">Subscribe</button>
        </div>
      </div>
    </div>
    <div class="footer-bottom"><p>© 2025 Saman Cosmetics. All rights reserved.</p></div>
  </footer>`);
}

// ============================================================
// SCROLL REVEAL
// ============================================================
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    });
  }, { threshold:0.12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ============================================================
// PRODUCTS — Real Saman's products with correct names
// ============================================================
const PRODUCTS = [
  { id:'p1',  name:'Hair Remover Lotion',              category:'skincare', price:850,  rating:4, img:'img-p1.jpg' },
  { id:'p2',  name:'Radiant Glow Urgent Facial',       category:'skincare', price:950,  rating:5, img:'img-p2.jpg' },
  { id:'p3',  name:'Lemon Cleaning Wax Cream',         category:'skincare', price:750,  rating:4, img:'img-p3.jpg' },
  { id:'p4',  name:'Rice Whitening Cream Bleach',      category:'skincare', price:900,  rating:5, img:'img-p4.jpg' },
  { id:'p5',  name:'Peach Cream Bleach',               category:'skincare', price:900,  rating:4, img:'img-p5.jpg' },
  { id:'p6',  name:'Whitening Gold Skin Polisher',     category:'skincare', price:1100, rating:5, img:'img-p6.jpg' },
  { id:'p7',  name:'Multani Mitti',                    category:'skincare', price:650,  rating:5, img:'img-p7.jpg' },
  { id:'p8',  name:'Urgent Facial — For All Skin Types', category:'skincare', price:950, rating:4, img:'img-p8.jpg' },
  { id:'p9',  name:'Black Mask Bamboo Charcoal',       category:'skincare', price:1050, rating:5, img:'img-p9.jpg' },
  { id:'p10', name:'Cesar Multani Mitti',              category:'skincare', price:700,  rating:4, img:'img-p10.jpg' },
  { id:'p11', name:'Flawless Expert Beauty Cream 5 Days', category:'makeup', price:1200, rating:5, img:'img-p11.jpg' },
  { id:'p12', name:'24K Gold Rice Beauty Cream',       category:'makeup',   price:1400, rating:5, img:'img-p12.jpg' },
];

function renderStars(n) {
  return Array.from({length:5}, (_,i) =>
    `<span class="${i < n ? 'star-filled':'star-empty'}">★</span>`).join('');
}

function productCard(p, delay=0) {
  return `
    <div class="product-card reveal fade-up" style="animation-delay:${delay}ms" data-category="${p.category}">
      <a href="product.html?id=${p.id}" class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <span class="product-tag">${p.category}</span>
      </a>
      <div class="product-info">
        <h3 class="product-name">${p.name}</h3>
        <div class="product-stars">${renderStars(p.rating)}</div>
        <div class="product-bottom">
          <span class="product-price">Rs.${p.price.toLocaleString()}</span>
          <button class="btn-add-cart" onclick="addToCartAnim(this,'${p.id}')">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

function addToCartAnim(btn, id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  Cart.add(product);
  btn.classList.add('added');
  btn.textContent = '✓ Added';
  setTimeout(() => { btn.classList.remove('added'); btn.textContent = 'Add to Cart'; }, 1500);
}
