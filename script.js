// Product order matches the three collection cards in index.html.
const productNames = ['Mangga at Alamang', 'Mangga at Bagoong', 'Mangga at Asin'];
const sizes = [{ name: 'M', price: 50 }, { name: 'L', price: 100 }];
const products = productNames.flatMap(name => sizes.map(size => ({
  name: `${name} (${size.name})`,
  price: size.price,
})));

const CART_STORAGE_KEY = 'mangoes-around-cart-v2';
const EMPTY_CART = products.map(() => 0);
let toastTimer;
let cart = loadCart();

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));

    if (Array.isArray(savedCart) && savedCart.length === products.length
      && savedCart.every(quantity => Number.isSafeInteger(quantity) && quantity >= 0)) {
      return savedCart;
    }
  } catch {
    // The bag still works when browser storage is unavailable.
  }

  return [...EMPTY_CART];
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Keep the current bag in memory if it cannot be saved.
  }
}

function formatPrice(amount) {
  return '\u20b1' + amount.toLocaleString();
}

function renderCartItem(product, index) {
  const quantity = cart[index];

  if (!quantity) return '';

  return `
    <div class="cart-item">
      <strong>${product.name}</strong>
      <p>${formatPrice(product.price)} &middot; ${quantity} in your bag</p>
      <button
        onclick="change(${index}, -1)"
        aria-label="Remove one ${product.name}"
      >&minus;</button>
      <span>${quantity}</span>
      <button
        onclick="change(${index}, 1)"
        aria-label="Add one ${product.name}"
      >+</button>
    </div>
  `;
}

function renderCart() {
  const itemCount = cart.reduce((total, quantity) => total + quantity, 0);
  const subtotal = cart.reduce(
    (total, quantity, index) => total + quantity * products[index].price,
    0,
  );

  document.querySelector('.bag-count').textContent = itemCount;
  document.getElementById('subtotal').textContent = formatPrice(subtotal);
  document.getElementById('cart-items').innerHTML = cart.some(Boolean)
    ? products.map(renderCartItem).join('')
    : '<p>Your bag is waiting for a little sunshine.</p>';

  saveCart();
}

// These functions also serve the buttons' inline click handlers.
function change(index, adjustment) {
  cart[index] = Math.max(0, cart[index] + adjustment);
  renderCart();
}

function add(productIndex) {
  const sizeIndex = Number(document.getElementById(`size-${productIndex}`).value);
  const index = productIndex * sizes.length + sizeIndex;
  change(index, 1);

  const toast = document.querySelector('.toast');
  toast.textContent = products[index].name + ' added to your bag';
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function toggleCart(isOpen) {
  const drawer = document.querySelector('.drawer');
  drawer.classList.toggle('open', isOpen);
  drawer.setAttribute('aria-hidden', String(!isOpen));
  drawer.inert = !isOpen;

  const focusTarget = isOpen
    ? drawer.querySelector('.close')
    : document.querySelector('.bag');

  focusTarget.focus();
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') toggleCart(false);
});

document.querySelector('.drawer').inert = true;
document.getElementById('year').textContent = new Date().getFullYear();
renderCart();
