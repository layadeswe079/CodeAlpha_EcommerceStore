const grid = document.getElementById('product-grid');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const message = document.getElementById('message');

async function loadProducts() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (categorySelect.value) params.set('category', categorySelect.value);

  message.className = '';
  message.textContent = 'Loading...';

  try {
    const products = await api(`/products?${params.toString()}`);
    message.textContent = products.length ? '' : 'No products found.';
    grid.innerHTML = products.map(p => `
      <a class="card" href="product.html?id=${p.id}">
        <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}">
        <div class="card-body">
          <div class="card-category">${escapeHtml(p.category)}</div>
          <h3 class="card-title">${escapeHtml(p.name)}</h3>
          <div class="card-price">${formatPrice(p.price)}</div>
        </div>
      </a>
    `).join('');
  } catch (err) {
    message.className = 'error';
    message.textContent = 'Could not load products: ' + err.message;
  }
}

let timer;
searchInput.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(loadProducts, 300);
});
categorySelect.addEventListener('change', loadProducts);

loadProducts();