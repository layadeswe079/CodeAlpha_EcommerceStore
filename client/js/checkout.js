function initCheckout() {
    const container = document.getElementById('checkout-container');
    const summary = document.getElementById('order-summary');
    const form = document.getElementById('checkout-form');
    const msg = document.getElementById('form-message');
    const button = form.querySelector('button[type="submit"]');
  
    const cart = getCart();
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="empty-cart">
          <p>Your cart is empty.</p>
          <a href="index.html" class="btn">Continue shopping</a>
        </div>`;
      return;
    }
  
    const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    summary.innerHTML = cart.map(i => `
      <div class="summary-line">
        <span>${escapeHtml(i.name)} × ${i.quantity}</span>
        <span>${formatPrice(i.price * i.quantity)}</span>
      </div>`).join('') + `
      <div class="summary-row"><span>Total</span><strong>${formatPrice(total)}</strong></div>`;
  
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      button.disabled = true;
  
      try {
        const order = await api('/orders', {
          method: 'POST',
          body: JSON.stringify({
            items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
            shippingAddress: document.getElementById('address').value,
          }),
        });
        saveCart([]);
        window.location.href = `orders.html?placed=${order.id}`;
      } catch (err) {
        msg.textContent = err.message;
        button.disabled = false;
      }
    });
  }
  
  // Checkout needs a logged-in user
  if (!isLoggedIn()) {
    window.location.replace('login.html?next=checkout.html');
  } else {
    initCheckout();
  }