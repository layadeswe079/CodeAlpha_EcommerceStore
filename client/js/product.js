const container = document.getElementById('product-detail');
const productId = new URLSearchParams(window.location.search).get('id');

async function loadProduct() {
  if (!productId) {
    container.innerHTML = '<p class="error">No product selected.</p>';
    return;
  }

  try {
    const p = await api(`/products/${encodeURIComponent(productId)}`);
    document.title = `${p.name} | ShopEase`;
    const inStock = p.stock > 0;

    container.innerHTML = `
      <div class="detail">
        <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}">
        <div class="detail-info">
          <div class="card-category">${escapeHtml(p.category)}</div>
          <h1>${escapeHtml(p.name)}</h1>
          <p class="detail-price">${formatPrice(p.price)}</p>
          <p class="detail-desc">${escapeHtml(p.description)}</p>
          <p class="stock ${inStock ? 'in' : 'out'}">${inStock ? p.stock + ' in stock' : 'Out of stock'}</p>
          ${inStock ? `
            <div class="qty-row">
              <label for="qty">Quantity</label>
              <input type="number" id="qty" value="1" min="1" max="${p.stock}">
            </div>
            <button class="btn" id="add-btn">Add to Cart</button>
            <p id="added-msg"></p>
          ` : ''}
        </div>
      </div>
    `;

    if (inStock) {
      document.getElementById('add-btn').addEventListener('click', () => {
        let qty = parseInt(document.getElementById('qty').value, 10);
        if (!qty || qty < 1) qty = 1;
        addToCart(p, qty);
        document.getElementById('added-msg').textContent = `Added ${qty} to your cart.`;
      });
    }
  } catch (err) {
    container.innerHTML = `<p class="error">${escapeHtml(err.message)}</p>`;
  }
}

loadProduct();