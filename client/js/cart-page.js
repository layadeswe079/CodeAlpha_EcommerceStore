const cartContainer = document.getElementById('cart-container');

function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <p>Your cart is empty.</p>
        <a href="index.html" class="btn">Continue shopping</a>
      </div>
    `;
    return;
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  cartContainer.innerHTML = `
    <div class="cart-list">
      ${cart.map(item => `
        <div class="cart-item" data-id="${item.productId}">
          <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}">
          <div class="cart-item-info">
            <a href="product.html?id=${item.productId}" class="cart-item-name">${escapeHtml(item.name)}</a>
            <div class="card-price">${formatPrice(item.price)}</div>
          </div>
          <div class="cart-qty">
            <button class="qty-btn" data-action="dec" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
          </div>
          <div class="cart-line-total">${formatPrice(item.price * item.quantity)}</div>
          <button class="remove-btn" data-action="remove" aria-label="Remove item">✕</button>
        </div>
      `).join('')}
    </div>
    <div class="cart-summary">
      <div class="summary-row"><span>Total</span><strong>${formatPrice(total)}</strong></div>
      <a href="checkout.html" class="btn">Proceed to Checkout</a>
      <button class="link-btn" id="clear-cart">Clear cart</button>
    </div>
  `;
}

cartContainer.addEventListener('click', (e) => {
  if (e.target.id === 'clear-cart') {
    saveCart([]);
    renderCart();
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const id = Number(btn.closest('.cart-item').dataset.id);
  let cart = getCart();
  const item = cart.find(i => i.productId === id);
  if (!item) return;

  if (btn.dataset.action === 'inc') {
    if (item.stock && item.quantity >= item.stock) return;
    item.quantity += 1;
  } else if (btn.dataset.action === 'dec') {
    item.quantity = Math.max(1, item.quantity - 1);
  } else if (btn.dataset.action === 'remove') {
    cart = cart.filter(i => i.productId !== id);
  }

  saveCart(cart);
  renderCart();
});

renderCart();