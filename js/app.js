// Replace with your shop's WhatsApp number (country code + number, no + or spaces)
const WHATSAPP_NUMBER = "254700000000";

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Set footer general WhatsApp link
const footerWa = document.getElementById("footerWhatsApp");
if (footerWa) {
  footerWa.href = buildWhatsAppUrl("Hello Kitchen & Home Essentials! I would like to inquire about your products.");
  footerWa.target = "_blank";
}

// Items Page Logic
const productGrid = document.getElementById("productGrid");
const filterBar = document.getElementById("filterBar");
const searchInput = document.getElementById("searchInput");
const emptyMsg = document.getElementById("emptyMsg");

let activeCategory = "All";
let searchQuery = "";

function renderProducts() {
  if (!productGrid) return;

  const filtered = PRODUCTS.filter((item) => {
    const matchesCat = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      item.shortDesc.toLowerCase().includes(searchQuery) ||
      item.category.toLowerCase().includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  productGrid.innerHTML = "";

  if (filtered.length === 0) {
    emptyMsg.style.display = "block";
    return;
  }

  emptyMsg.style.display = "none";

  filtered.forEach((product) => {
    const waMessage = `Hello! I'm interested in ordering:\n*${product.name}*\nPrice: ${product.currency} ${product.price.toLocaleString()}\nIs it currently available?`;
    const waLink = buildWhatsAppUrl(waMessage);

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <a href="details.html?id=${product.id}" class="product-img-link">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
      </a>
      <div class="product-body">
        <span class="product-cat">${product.category}</span>
        <h2 class="product-title">
          <a href="details.html?id=${product.id}">${product.name}</a>
        </h2>
        <p class="product-short">${product.shortDesc}</p>
        <div class="product-price">${product.currency} ${product.price.toLocaleString()}</div>
        <div class="card-actions">
          <a href="details.html?id=${product.id}" class="btn btn-details">Details</a>
          <a href="${waLink}" target="_blank" rel="noopener" class="btn btn-wa">Order WhatsApp</a>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

if (filterBar) {
  filterBar.addEventListener("click", (e) => {
    if (!e.target.classList.contains("filter-btn")) return;

    document.querySelectorAll(".filter-btn").forEach((btn) => btn.classList.remove("active"));
    e.target.classList.add("active");

    activeCategory = e.target.dataset.category;
    renderProducts();
  });
}

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderProducts();
  });
}

// Initial render
renderProducts();

// Details Page Logic
const detailsContainer = document.getElementById("detailsContainer");

function renderProductDetails() {
  if (!detailsContainer) return;

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id"));
  const product = PRODUCTS.find((p) => p.id === productId);

  if (!product) {
    detailsContainer.innerHTML = `
      <div class="not-found-box">
        <h2>Item Not Found</h2>
        <p style="margin: 0.6rem 0 1.2rem; color: var(--text-muted);">
          The product you are looking for may have been sold out or moved.
        </p>
        <a href="index.html" class="btn btn-wa">Browse All Items</a>
      </div>
    `;
    return;
  }

  document.title = `${product.name} — Kitchen & Home Essentials`;

  const specsHtml = product.specs.map((s) => `<li>${s}</li>`).join("");

  detailsContainer.innerHTML = `
    <div class="details-img-box">
      <img src="${product.image}" alt="${product.name}" />
    </div>
    <div class="details-info">
      <span class="product-cat">${product.category}</span>
      <h1>${product.name}</h1>
      <div class="details-price">${product.currency} ${product.price.toLocaleString()}</div>
      <p class="details-desc">${product.fullDesc}</p>

      <h3 class="specs-title">Key Features &amp; Specs</h3>
      <ul class="specs-list">${specsHtml}</ul>

      <div class="qty-row">
        <label for="qtyInput">Quantity:</label>
        <div class="qty-controls">
          <button type="button" id="qtyMinus" aria-label="Decrease quantity">&minus;</button>
          <input type="number" id="qtyInput" value="1" min="1" max="50" readonly />
          <button type="button" id="qtyPlus" aria-label="Increase quantity">&plus;</button>
        </div>
      </div>

      <a href="#" id="detailsWaBtn" target="_blank" rel="noopener" class="btn btn-wa btn-wa-lg">
        Order on WhatsApp
      </a>
    </div>
  `;

  const qtyInput = document.getElementById("qtyInput");
  const qtyMinus = document.getElementById("qtyMinus");
  const qtyPlus = document.getElementById("qtyPlus");
  const detailsWaBtn = document.getElementById("detailsWaBtn");

  function updateWhatsAppOrderLink() {
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const total = product.price * qty;
    const msg =
      `Hello Kitchen & Home Essentials! I would like to order:\n` +
      `*Item:* ${product.name}\n` +
      `*Quantity:* ${qty}\n` +
      `*Unit Price:* ${product.currency} ${product.price.toLocaleString()}\n` +
      `*Total:* ${product.currency} ${total.toLocaleString()}\n` +
      `Please confirm availability and delivery details.`;
    detailsWaBtn.href = buildWhatsAppUrl(msg);
  }

  qtyMinus.addEventListener("click", () => {
    const current = parseInt(qtyInput.value, 10) || 1;
    if (current > 1) {
      qtyInput.value = current - 1;
      updateWhatsAppOrderLink();
    }
  });

  qtyPlus.addEventListener("click", () => {
    const current = parseInt(qtyInput.value, 10) || 1;
    qtyInput.value = current + 1;
    updateWhatsAppOrderLink();
  });

  updateWhatsAppOrderLink();

  // Render up to 3 related items in the same category
  const relatedSection = document.getElementById("relatedSection");
  const relatedGrid = document.getElementById("relatedGrid");
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  if (related.length > 0 && relatedSection && relatedGrid) {
    relatedSection.style.display = "block";
    related.forEach((item) => {
      const waLink = buildWhatsAppUrl(
        `Hello! I'm interested in ordering:\n*${item.name}*\nPrice: ${item.currency} ${item.price.toLocaleString()}`
      );
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <a href="details.html?id=${item.id}" class="product-img-link">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </a>
        <div class="product-body">
          <span class="product-cat">${item.category}</span>
          <h3 class="product-title"><a href="details.html?id=${item.id}">${item.name}</a></h3>
          <div class="product-price">${item.currency} ${item.price.toLocaleString()}</div>
          <div class="card-actions">
            <a href="details.html?id=${item.id}" class="btn btn-details">Details</a>
            <a href="${waLink}" target="_blank" rel="noopener" class="btn btn-wa">Order WhatsApp</a>
          </div>
        </div>
      `;
      relatedGrid.appendChild(card);
    });
  }
}

renderProductDetails();
// About Page WhatsApp CTA
const aboutWaBtn = document.getElementById("aboutWhatsAppBtn");
if (aboutWaBtn) {
  aboutWaBtn.href = buildWhatsAppUrl(
    "Hello Kitchen & Home Essentials! I visited your website and would like to ask about your kitchen items."
  );
}