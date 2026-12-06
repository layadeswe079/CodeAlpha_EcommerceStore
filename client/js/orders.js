async function initOrders() {
    const list = document.getElementById('orders-list');
    const message = document.getElementById('message');
    const banner = document.getElementById('success-banner');
  
    const placed = Number(new URLSearchParams(window.location.search).get('placed'));
    if (placed) {
      banner.textContent = `Order #${placed} placed successfully. Thank you for shopping with us!`;
      banner.style.display = 'block';
    }
  
    message.textContent = 'Loading...';
  
    try {
      const orders = await api('/orders/my');
      message.textContent = orders.length ? '' : "You haven't placed any orders yet.";
  
      list.innerHTML = orders.map(o => `
        <div class="order">
          <div class="order-head">
            <div>
              <strong>Order #${o.id}</strong>
              <div class="muted">${new Date(o.created_at).toLocaleString()}</div>
            </div>
            <span class="status">${escapeHtml(o.status)}</span>
          </div>
          <ul class="order-items">
            ${o.items.map(i => `
              <li>
                <span>${escapeHtml(i.name)} × ${i.quantity}</span>
                <span>${formatPrice(i.price * i.quantity)}</span>
              </li>`).join('')}
          </ul>
          <div class="order-foot">
            <span class="muted">Ship to: ${escapeHtml(o.shipping_address)}</span>
            <strong>${formatPrice(o.total_price)}</strong>
          </div>
        </div>
      `).join('');
    } catch (err) {
      message.className = 'error';
      message.textContent = err.message;
    }
  }
  
  if (!isLoggedIn()) {
    window.location.replace('login.html?next=orders.html');
  } else {
    initOrders();
  }