// Shorthand DOM lookups; selectAll returns a real array so map/filter/forEach work.
const select = (selector, scope = document) => scope.querySelector(selector);
const selectAll = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Money formatting, HTML escaping and localStorage access. Storage failures fall back silently.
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

// Shows a short Bootstrap toast at the bottom of the screen, then removes it from the page.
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
