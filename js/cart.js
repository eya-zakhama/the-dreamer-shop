// Cart state, loaded from localStorage, plus the shipping and promo rules.
let cartItems = loadFromStorage("bag", []);
let promoApplied = loadFromStorage("promo", false);
let isExpressShipping = false;

const currentPage = document.body.dataset.page;
const FREE_SHIPPING_THRESHOLD = 40;
const STANDARD_SHIPPING = 4;
const EXPRESS_SHIPPING = 6;
const PROMO_CODE = "DREAMY10";
const PROMO_DISCOUNT_RATE = 0.1;

// Totals and display: works out subtotal, discount, shipping and total, and fills every [data-sum] element.
function calculateTotals() {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promoApplied ? subtotal * PROMO_DISCOUNT_RATE : 0;
  const shipping = subtotal === 0 ? 0 : isExpressShipping ? EXPRESS_SHIPPING : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = subtotal - discount + shipping;

  return { subtotal, discount, shipping, total };
}

function renderSummary(totals = calculateTotals()) {
  const values = {
    sub: formatMoney(totals.subtotal),
    off: `−${formatMoney(totals.discount)}`,
    ship: totals.shipping ? formatMoney(totals.shipping) : "Free",
    total: formatMoney(totals.total),
  };

  selectAll("[data-sum]").forEach((element) => {
    const key = element.dataset.sum;
    if (key in values) {
      element.textContent = values[key];
    }
  });
}

// Keeps localStorage and the header bag count in step with cartItems.
function saveCart() {
  saveToStorage("bag", cartItems);
}

function updateCartCount() {
  const countElement = select("#count");

  const itemCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  countElement.textContent = itemCount;
}

function syncCart() {
  saveCart();
  updateCartCount();
}

// Adds an item, or increases its quantity if the same product and size is already in the bag.
function addToCart(item, quantity = 1, size = "Classic") {
  const existingItem = cartItems.find(
    (cartItem) => cartItem.id === item.id && cartItem.size === size
  );

  if (existingItem) {
    existingItem.qty += quantity;
  } else {
    cartItems.push({ ...item, size, qty: quantity });
  }

  syncCart();
  showToast(`${item.name} added to your bag`);

  if (currentPage === "cart") {
    renderCartPage();
  }
}

// Builds the "name × qty  price" rows shared by the checkout and confirmation pages.
function buildLineItemRows(items) {
  return items
    .map((item) => {
      const lineTotal = formatMoney(item.price * item.qty);
      return `
        <div class="d-flex justify-content-between mb-2">
          <span>${escapeHtml(item.name)} (${escapeHtml(item.size)}) × ${item.qty}</span>
          <span>${lineTotal}</span>
        </div>
      `;
    })
    .join("");
}

// Redraws the whole bag page: items, empty/full state, free-shipping progress, mascot and totals.
function renderCartPage() {
  const totals = calculateTotals();
  const hasItems = cartItems.length > 0;
  const cartFull = select("#cart-full");
  const cartEmpty = select("#cart-empty");
  const itemsContainer = select("#items");
  const freeShippingMessage = select("#free-msg");
  const progressBar = select("#bar");
  const buddyImage = select("img", select(".buddy"));
  const buddyBubble = select(".buddy-bubble");

  cartFull.classList.toggle("d-none", !hasItems);
  cartEmpty.classList.toggle("d-none", hasItems);

  itemsContainer.innerHTML = cartItems
    .map((item, index) => {
      const lineTotal = formatMoney(item.price * item.qty);
      return `
        <div class="d-flex gap-3 align-items-center mb-4">
          <img class="pic" style="width:90px" src="images/${escapeHtml(item.img)}.png" alt="">
          <div class="flex-grow-1">
            <h3 class="h5">${escapeHtml(item.name)}</h3>
            <small>${escapeHtml(item.size)}</small>
            <div>
              <button class="btn btn-sm btn-line" data-q="${index},-1" aria-label="Fewer">−</button>
              ${item.qty}
              <button class="btn btn-sm btn-line" data-q="${index},1" aria-label="More">+</button>
              <button class="btn btn-link btn-sm" data-q="${index},0">Remove</button>
            </div>
          </div>
          <span class="price">${lineTotal}</span>
        </div>
      `;
    })
    .join("");

  freeShippingMessage.textContent =
    totals.subtotal >= FREE_SHIPPING_THRESHOLD
      ? "You unlocked free shipping ✦"
      : `Only ${formatMoney(FREE_SHIPPING_THRESHOLD - totals.subtotal)} away from free shipping ✦`;

  const progressPercent = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  progressBar.style.width = `${progressPercent}%`;

  buddyImage.src = `images/buddy-${hasItems ? "wow" : "sleep"}.png`;

  buddyBubble.textContent = hasItems
    ? "YAY! One step closer to your dreams!"
    : "Your bag is sleeping… wake it up with a scrunchie!";

  renderSummary(totals);
}
