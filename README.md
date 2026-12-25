# The Dreamer Shop

![The Dreamer Shop home page](docs/screenshot.png)

A static storefront for a handmade satin scrunchie brand. It covers the full buying flow: browse, product page, bag, checkout and order confirmation. It is built with plain HTML, CSS and JavaScript on top of Bootstrap, with no build step and no backend.

## Features

- **Browse and filter:** the shop page searches scrunchies by name (live, and via `shop.html?q=...`), filters by type, and sorts by price or default order.
- **Product page:** one template page that reads the product from the URL (`product.html?id=2&name=Rose%20Garden&price=14&img=rose`) and has a quantity picker.
- **Shopping bag:** add items from any page. The bag lives in `localStorage`, so it survives reloads, and the header count stays in sync.
- **Bag page:** change quantities, remove items, apply a promo code, and watch a free-shipping progress bar fill up.
- **Checkout:** choose standard or express shipping and see the order summary update live.
- **Confirmation:** an order recap built from the saved order. Visiting it without an order redirects home.
- **Buddy mascot:** a small character on the bag page whose mood and message change with the bag's contents. It can be muted.

## Project structure

| Path | Purpose |
|---|---|
| [index.html](index.html) | Home: hero, collections, bestsellers, newsletter |
| [shop.html](shop.html) | Product grid with filter and sort |
| [product.html](product.html) | Product detail, driven by URL parameters |
| [cart.html](cart.html) | Bag, promo code, free-shipping progress |
| [checkout.html](checkout.html) | Shipping options and payment form |
| [confirmation.html](confirmation.html) | Order recap |
| [css/style.css](css/style.css) | All custom styles and design tokens |
| [images/](images/) | Product photos and mascot poses |
| [js/utils.js](js/utils.js) | DOM, formatting and storage helpers, toast notifications |
| [js/cart.js](js/cart.js) | Cart state, totals, add to bag, summary and bag-page rendering |
| [js/pages.js](js/pages.js) | One controller per page (home, shop, product, cart, checkout, done) |
| [js/app.js](js/app.js) | Global click handlers and startup |

Every page loads the same four scripts, in the order above, because they share globals. Each `<body>` carries a `data-page` attribute (`home`, `shop`, `product`, `cart`, `checkout` or `done`). `app.js` uses it to pick the matching controller in `pages.js`.

## How it works

### Pricing rules

Defined at the top of [js/cart.js](js/cart.js):

| Rule | Value |
|---|---|
| Free shipping at | subtotal of $40 or more |
| Standard shipping | $4 |
| Express shipping | $6 (always charged, even above the free-shipping threshold) |
| Promo code | `DREAMY10` takes 10% off the subtotal |

### Adding a product to the bag

Any element with a `data-add` attribute adds its product to the bag when clicked. The product comes from the element's `data-id`, `data-name`, `data-price` and `data-img` attributes. `data-img` is the file name under `images/`, without the extension.

### Stored data

| `localStorage` key | Holds |
|---|---|
| `bag` | the items in the bag |
| `promo` | whether the promo code has been applied |
| `order` | the last placed order, read by the confirmation page |


## Built with

- [Bootstrap 5.3](https://getbootstrap.com/) for layout and components
- Google Fonts: Playfair Display, Poppins and Caveat
- Vanilla JavaScript, with no dependencies beyond Bootstrap's toast component
