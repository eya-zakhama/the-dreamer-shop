// One controller per page, picked by the <body data-page> value and run once by app.js.
const pageControllers = {
  // Newsletter signup form: clears itself and shows a welcome toast with the promo code.
  home() {
    const clubForm = select("#club");

    clubForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clubForm.reset();
      showToast("Welcome! Use code DREAMY10 in your bag");
    });
  },

  // Product grid: filters cards by type and sorts them by price or default order.
  shop() {
    const productList = select("#list");
    const sortSelect = select("#sort");
    const filterButtons = selectAll("[data-filter]");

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

  // Product detail: fills the page from the URL parameters and handles quantity and add to bag.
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

    nameElement.textContent = product.name;
    priceElement.textContent = formatMoney(product.price);
    imageElement.src = `images/${product.img}.png`;
    imageElement.alt = `${product.name} scrunchie`;

    document.title = `${product.name} | The Dreamer Shop`;

    let quantity = 1;
    const updateQuantity = (delta) => {
      quantity = Math.max(1, quantity + delta);
      quantityElement.textContent = String(quantity);
    };

    decreaseButton.addEventListener("click", () => updateQuantity(-1));
    increaseButton.addEventListener("click", () => updateQuantity(1));

    buyButton.addEventListener("click", () => {
      addToCart(product, quantity, "Classic");
    });
  },

  // Bag page: renders the bag and handles promo code entry.
  cart() {
    renderCartPage();

    const promoForm = select("#promo");

    promoForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const enteredCode = select("input", promoForm).value.trim().toUpperCase();
      const isValidCode = enteredCode === PROMO_CODE;

      if (isValidCode) {
        promoApplied = true;
        saveToStorage("promo", true);
        renderCartPage();
      }

      showToast(isValidCode ? "10% off applied" : "That code isn’t valid");
    });
  },

  // Checkout: shows the order lines, updates totals when shipping changes, and places the order on submit.
  checkout() {
    if (!cartItems.length) {
      window.location.replace("cart.html");
      return;
    }

    const renderCheckout = () => {
      select("#lines").innerHTML = buildLineItemRows(cartItems);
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

    paymentForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const order = {
        no: `TDS-${Date.now().toString().slice(-5)}`,
        email: select("#email").value,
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

  // Confirmation: shows the saved order, or sends the visitor home if there isn't one.
  done() {
    const order = loadFromStorage("order", null);
    if (!order) {
      window.location.replace("index.html");
      return;
    }

    const orderNumber = select("#order-no");
    const emailMessage = select("#mail");
    const recapContainer = select("#recap");

    orderNumber.textContent = `#${order.no}`;
    emailMessage.textContent = `Order placed for ${order.email}`;
    recapContainer.innerHTML = buildLineItemRows(order.items || []);

    renderSummary(order.t);
  },
};
