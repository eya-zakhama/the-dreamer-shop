// One click listener for the whole page, so add-to-bag and bag quantity buttons work even when rendered later.
document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");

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


  const quantityButton = event.target.closest("[data-q]");

  const [itemIndex, delta] = quantityButton.dataset.q.split(",").map(Number);
  const cartItem = cartItems[itemIndex];
  cartItem.qty += delta;

  cartItems = cartItems.filter((item) => item.qty > 0);
  syncCart();
  renderCartPage();

});

// Mascot mute button.
const buddyToggleButton = select(".buddy-btn");

buddyToggleButton.addEventListener("click", () => {
  select(".buddy").classList.toggle("quiet");
});


// Startup: refresh the saved bag and header count, then run the current page's controller.
syncCart();

const initializePage = pageControllers[currentPage];
if (initializePage) {
  initializePage();
}

