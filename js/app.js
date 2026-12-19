// ---------- DOM helpers ----------
const select = (selector, scope = document) => scope.querySelector(selector);
const selectAll = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// ---------- Formatting & storage ----------
const formatMoney = (amount) => `$${amount.toFixed(2)}`;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const loadFromStorage = (key, fallback) => {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can fail in private mode or when full; the app can still continue.
  }
};

// ---------- App state ----------
let cartItems = loadFromStorage("bag", []);
let promoApplied = loadFromStorage("promo", false);
let isExpressShipping = false;

const currentPage = document.body.dataset.page;
const FREE_SHIPPING_THRESHOLD = 40;
const STANDARD_SHIPPING = 4;
const EXPRESS_SHIPPING = 6;
const PROMO_CODE = "DREAMY10";
const PROMO_DISCOUNT_RATE = 0.1;

// ---------- Cart calculations ----------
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

function saveCart() {
  saveToStorage("bag", cartItems);
}

function updateCartCount() {
  const countElement = select("#count");
  if (!countElement) return;

  const itemCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  countElement.textContent = itemCount;
}

function syncCart() {
  saveCart();
  updateCartCount();
}

// ---------- UI feedback ----------
function showToast(message) {
  const toastElement = document.createElement("div");
  toastElement.className = "toast position-fixed bottom-0 start-50 translate-middle-x mb-3";
  toastElement.setAttribute("role", "status");
  toastElement.innerHTML = '<div class="toast-body"></div>';

  const toastBody = select(".toast-body", toastElement);
  if (toastBody) {
    toastBody.textContent = message;
  }

  document.body.append(toastElement);

  const toast = new bootstrap.Toast(toastElement, { delay: 2000 });
  toast.show();

  toastElement.addEventListener("hidden.bs.toast", () => {
    toastElement.remove();
  });
}

// ---------- Cart actions ----------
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

// ---------- Page: cart ----------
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

  if (cartFull) cartFull.classList.toggle("d-none", !hasItems);
  if (cartEmpty) cartEmpty.classList.toggle("d-none", hasItems);

  if (itemsContainer) {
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
  }

  if (freeShippingMessage) {
    freeShippingMessage.textContent =
      totals.subtotal >= FREE_SHIPPING_THRESHOLD
        ? "You unlocked free shipping ✦"
        : `Only ${formatMoney(FREE_SHIPPING_THRESHOLD - totals.subtotal)} away from free shipping ✦`;
  }

  if (progressBar) {
    const progressPercent = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);
    progressBar.style.width = `${progressPercent}%`;
  }

  if (buddyImage) {
    buddyImage.src = `images/buddy-${hasItems ? "wow" : "sleep"}.png`;
  }

  if (buddyBubble) {
    buddyBubble.textContent = hasItems
      ? "YAY! One step closer to your dreams!"
      : "Your bag is sleeping… wake it up with a scrunchie!";
  }

  renderSummary(totals);
}

// ---------- Page controllers ----------
const pageControllers = {
  home() {
    const clubForm = select("#club");
    if (!clubForm) return;

    clubForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clubForm.reset();
      showToast("Welcome! Use code DREAMY10 in your bag");
    });
  },

  shop() {
    const productList = select("#list");
    const sortSelect = select("#sort");
    const filterButtons = selectAll("[data-filter]");
    if (!productList || !sortSelect) return;

    const productCards = selectAll("[data-type]", productList);
    let activeFilter = "all";

    const renderProducts = () => {
      const sortDirection = Number(sortSelect.value);

      productCards
        .sort((firstCard, secondCard) => {
          if (sortDirection) {
            return sortDirection * (Number(firstCard.dataset.price) - Number(secondCard.dataset.price));
          }
          return Number(firstCard.dataset.order) - Number(secondCard.dataset.order);
        })
        .forEach((card) => {
          const matchesFilter = activeFilter === "all" || card.dataset.type === activeFilter;
          card.classList.toggle("d-none", !matchesFilter);
          productList.append(card);
        });
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "all";
        filterButtons.forEach((item) => item.classList.toggle("active", item === button));
        renderProducts();
      });
    });

    sortSelect.addEventListener("change", renderProducts);
  },

  product() {
    const params = new URLSearchParams(window.location.search);
    const product = {
      id: params.get("id") || "0",
      name: params.get("name") || "Candy Pop Satin",
      price: Number(params.get("price")) || 12,
      img: (params.get("img") || "candy").replace(/[^a-z]/g, ""),
    };

    const nameElement = select("#p-name");
    const priceElement = select("#p-price");
    const imageElement = select("#p-img");
    const quantityElement = select("#q");
    const decreaseButton = select("#less");
    const increaseButton = select("#more");
    const buyButton = select("#buy");

    if (nameElement) nameElement.textContent = product.name;
    if (priceElement) priceElement.textContent = formatMoney(product.price);
    if (imageElement) {
      imageElement.src = `images/${product.img}.png`;
      imageElement.alt = `${product.name} scrunchie`;
    }

    document.title = `${product.name} | The Dreamer Shop`;

    let quantity = 1;
    const updateQuantity = (delta) => {
      quantity = Math.max(1, quantity + delta);
      if (quantityElement) quantityElement.textContent = String(quantity);
    };

    if (decreaseButton) decreaseButton.addEventListener("click", () => updateQuantity(-1));
    if (increaseButton) increaseButton.addEventListener("click", () => updateQuantity(1));

    if (buyButton) {
      buyButton.addEventListener("click", () => {
        addToCart(product, quantity, "Classic");
      });
    }
  },

  cart() {
    renderCartPage();

    const promoForm = select("#promo");
    if (!promoForm) return;

    promoForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const codeInput = select("input", promoForm);
      const enteredCode = codeInput ? codeInput.value.trim().toUpperCase() : "";
      const isValidCode = enteredCode === PROMO_CODE;

      if (isValidCode) {
        promoApplied = true;
        saveToStorage("promo", true);
        renderCartPage();
      }

      showToast(isValidCode ? "10% off applied" : "That code isn’t valid");
    });
  },

  checkout() {
    if (!cartItems.length) {
      window.location.replace("cart.html");
      return;
    }

    const renderCheckout = () => {
      const linesContainer = select("#lines");
      if (linesContainer) {
        linesContainer.innerHTML = buildLineItemRows(cartItems);
      }
      renderSummary();
    };

    renderCheckout();

    selectAll('[name="ship"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        isExpressShipping = radio.value === "exp";
        renderCheckout();
      });
    });

    const paymentForm = select("#pay");
    if (!paymentForm) return;

    paymentForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const emailInput = select("#email");
      const order = {
        no: `TDS-${Date.now().toString().slice(-5)}`,
        email: emailInput ? emailInput.value : "",
        items: cartItems,
        t: calculateTotals(),
      };

      saveToStorage("order", order);
      cartItems = [];
      promoApplied = false;
      saveToStorage("bag", cartItems);
      saveToStorage("promo", false);

      window.location.href = "confirmation.html";
    });
  },

  done() {
    const order = loadFromStorage("order", null);
    if (!order) {
      window.location.replace("index.html");
      return;
    }

    const orderNumber = select("#order-no");
    const emailMessage = select("#mail");
    const recapContainer = select("#recap");

    if (orderNumber) orderNumber.textContent = `#${order.no}`;
    if (emailMessage) emailMessage.textContent = `Order placed for ${order.email}`;
    if (recapContainer) recapContainer.innerHTML = buildLineItemRows(order.items || []);

    renderSummary(order.t);
  },
};

// ---------- Global events ----------
document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const { id, name, price, img } = addButton.dataset;
    addToCart(
      {
        id: id || "",
        name: name || "Scrunchie",
        price: Number(price) || 0,
        img: img || "candy",
      },
      1,
      "Classic"
    );
  }

  const quantityButton = event.target.closest("[data-q]");
  if (quantityButton) {
    const [itemIndex, delta] = quantityButton.dataset.q.split(",").map(Number);
    const cartItem = cartItems[itemIndex];
    if (!cartItem) return;

    if (delta === 0) {
      cartItem.qty = 0;
    } else {
      cartItem.qty += delta;
    }

    cartItems = cartItems.filter((item) => item.qty > 0);
    syncCart();
    renderCartPage();
  }
});

const buddyToggleButton = select(".buddy-btn");
if (buddyToggleButton) {
  buddyToggleButton.addEventListener("click", () => {
    const buddy = select(".buddy");
    if (buddy) buddy.classList.toggle("quiet");
  });
}

// ---------- Initialize ----------
syncCart();

const initializePage = pageControllers[currentPage];
if (typeof initializePage === "function") {
  initializePage();
}
