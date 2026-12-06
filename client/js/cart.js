const CART_KEY = 'cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product, quantity = 1) {
  const cart = getCart();
  const item = cart.find(i => i.productId === product.id);

  if (item) {
    item.quantity = Math.min(item.quantity + quantity, product.stock);
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      image_url: product.image_url,
      stock: product.stock,
      quantity: Math.min(quantity, product.stock),
    });
  }
  saveCart(cart);
}

function updateCartBadge() {
  const el = document.getElementById('cart-count');
  if (!el) return;
  const total = getCart().reduce((sum, i) => sum + i.quantity, 0);
  el.textContent = total;
  el.style.display = total ? 'inline-block' : 'none';
}

document.addEventListener('DOMContentLoaded', updateCartBadge);