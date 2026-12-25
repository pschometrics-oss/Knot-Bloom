/* ==========================================================================
   KNOT & BLOOM — HANDMADE CROCHET STOREFRONT (v1.0)
   Easy 1-place customization: Change BRAND_NAME, WHATSAPP, INSTAGRAM & UPI below!
   ========================================================================== */
const CONFIG = {
  BRAND_NAME: "Knot & Bloom",
  TAGLINE: "Handmade Crochet Studio",
  WHATSAPP_PHONE: "919999999999", // 91 + 10-digit WhatsApp number
  INSTAGRAM_URL: "https://instagram.com/", // Paste Instagram profile URL
  UPI_ID: "yourname@upi", // Optional UPI ID for order message
  FLAT_SHIPPING: 60,
  FREE_SHIPPING_ABOVE: 999
};

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "bouquets", label: "💐 Bouquets" },
  { key: "keychains", label: "🔑 Keychains" },
  { key: "bags", label: "👜 Bags & Pouches" },
  { key: "toys", label: "🧸 Soft Toys" },
  { key: "wear", label: "👚 Crochet Wear" }
];

const PRODUCTS = [
  {
    id: 1,
    cat: "bouquets",
    name: "Forever Sunflower & Rose Bouquet",
    price: 549,
    status: "Made to Order (3–4 days)",
    colors: ["Sunflower Yellow & Red", "Pastel Pink & White", "Lavender & Cream"],
    sizes: ["3 Flowers", "5 Flowers (+₹200)"],
    desc: "Hand-crocheted forever flowers wrapped in aesthetic Korean kraft paper. Never wilts!",
    img: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    cat: "bouquets",
    name: "Single Crochet Tulip Stem",
    price: 199,
    status: "Ready to Ship",
    colors: ["Blush Pink", "Lavender", "Butter Yellow", "Red"],
    sizes: ["1 Stem", "Set of 3 (+₹350)"],
    desc: "Cute single tulip stem with flexible wire inside — perfect desk decor or mini gift.",
    img: "https://images.unsplash.com/photo-1584589167171-541ce45f1eea?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    cat: "keychains",
    name: "Cute Mini Evil Eye / Heart Keychain",
    price: 149,
    status: "Ready to Ship",
    colors: ["Blue Evil Eye", "Baby Pink Heart", "Sage Green Leaf"],
    sizes: ["Standard"],
    desc: "Lightweight handmade bag charm & keychain with sturdy metal clasp.",
    img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    cat: "bags",
    name: "Granny Square Aesthetic Tote Bag",
    price: 899,
    status: "Made to Order (4–5 days)",
    colors: ["Cream & Terracotta", "Pastel Daisy", "Black & Ivory"],
    sizes: ["Medium (Daily)", "Large (+₹150)"],
    desc: "Sturdy cotton-yarn crochet tote bag with inner lining. Fits books, wallet & essentials.",
    img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    cat: "toys",
    name: "Amigurumi Mini Teddy / Bunny Plushie",
    price: 499,
    status: "Made to Order (3–4 days)",
    colors: ["Caramel Brown", "Off-White", "Pastel Peach"],
    sizes: ["6 inch", "9 inch (+₹250)"],
    desc: "Super soft baby-safe amigurumi plushie stuffed with hypoallergenic fiberfill.",
    img: "https://images.unsplash.com/photo-1559715541-5daf8a0296d0?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    cat: "wear",
    name: "Handmade Crochet Bandana / Headscarf",
    price: 299,
    status: "Ready to Ship",
    colors: ["Sage & Cream", "Daisy White", "Terracotta"],
    sizes: ["Free Size"],
    desc: "Breathable 100% cotton crochet bandana — effortless boho vibe for daily outfits.",
    img: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    cat: "wear",
    name: "Custom Crochet Halter / Summer Top",
    price: 1199,
    status: "Made to Order (5–7 days)",
    colors: ["Ivory Cream", "Olive Green", "Custom Colour"],
    sizes: ["XS/S", "M", "L", "Custom Measurements"],
    desc: "Made-to-measure handmade crochet top crafted with soft cotton yarn.",
    img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80"
  }
];

let activeCat = "all";
let searchQuery = "";
let cart = JSON.parse(localStorage.getItem("kb_crochet_cart") || "[]");

const el = (id) => document.getElementById(id);

function showToast(msg) {
  const t = el("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function saveCart() {
  localStorage.setItem("kb_crochet_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  el("cartCount").textContent = totalQty;
}

function initBrand() {
  el("pageTitle").textContent = `${CONFIG.BRAND_NAME} — ${CONFIG.TAGLINE}`;
  el("brandName").textContent = CONFIG.BRAND_NAME;
  el("brandTagline").textContent = CONFIG.TAGLINE;
  el("footerBrand").textContent = CONFIG.BRAND_NAME;
  el("igHeaderLink").href = CONFIG.INSTAGRAM_URL;
  el("igFooterLink").href = CONFIG.INSTAGRAM_URL;
  el("waFooterLink").href = `https://wa.me/${CONFIG.WHATSAPP_PHONE}?text=${encodeURIComponent("Hi " + CONFIG.BRAND_NAME + "! I have a query about crochet products.")}`;
}

function renderCategories() {
  el("catBar").innerHTML = CATEGORIES.map(c => `
    <button class="cat-pill ${c.key === activeCat ? "active" : ""}" data-cat="${c.key}">
      ${c.label}
    </button>
  `).join("");
  el("catBar").querySelectorAll(".cat-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat;
      const found = CATEGORIES.find(c => c.key === activeCat);
      el("activeCatTitle").textContent = activeCat === "all" ? "All Handmade Pieces" : found.label;
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const q = searchQuery.trim().toLowerCase();
  const list = PRODUCTS.filter(p => {
    const catOk = activeCat === "all" || p.cat === activeCat;
    const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.cat.includes(q);
    return catOk && qOk;
  });

  el("itemCount").textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;
  if (!list.length) {
    el("productGrid").innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:30px 0;">No crochet items found. Try another search or tap Custom Order!</p>`;
    return;
  }

  el("productGrid").innerHTML = list.map(p => {
    const isMto = p.status.toLowerCase().includes("made");
    return `
      <article class="card">
        <div class="card-img-wrap" data-open="${p.id}">
          <img src="${p.img}" alt="${p.name}" loading="lazy" />
          <span class="ship-badge ${isMto ? "mto" : ""}">${p.status}</span>
        </div>
        <div class="card-body">
          <h4 class="card-title" data-open="${p.id}">${p.name}</h4>
          <p class="card-meta">${p.colors.length} colours • ${p.sizes[0]}</p>
          <div class="card-price-row">
            <span class="price">₹${p.price}</span>
            <button class="add-btn" data-open="${p.id}">Select</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  el("productGrid").querySelectorAll("[data-open]").forEach(node => {
    node.addEventListener("click", () => openProductModal(Number(node.dataset.open)));
  });
}

function openProductModal(pid) {
  const p = PRODUCTS.find(x => x.id === pid);
  if (!p) return;
  el("productModalBody").innerHTML = `
    <img class="pdp-img" src="${p.img}" alt="${p.name}" />
    <span class="ship-badge ${p.status.includes("Made") ? "mto" : ""}" style="position:static;display:inline-block;margin-bottom:6px;">${p.status}</span>
    <h3 style="font-family:'Playfair Display',serif;font-size:20px;margin-bottom:6px;">${p.name}</h3>
    <p style="font-size:13px;color:var(--muted);margin-bottom:10px;">${p.desc}</p>
    <div style="font-size:18px;font-weight:700;color:var(--primary);margin-bottom:10px;">₹${p.price}</div>

    <label class="pdp-label" for="pdpColor">Choose Colour</label>
    <select id="pdpColor" class="opt-select">
      ${p.colors.map(c => `<option value="${c}">${c}</option>`).join("")}
    </select>

    <label class="pdp-label" for="pdpSize">Choose Size / Pack</label>
    <select id="pdpSize" class="opt-select">
      ${p.sizes.map(s => `<option value="${s}">${s}</option>`).join("")}
    </select>

    <button class="btn-primary full-width" id="pdpAddBtn" style="margin-top:14px;">
      Add to Bag • ₹${p.price}
    </button>
  `;
  el("productModal").classList.add("open");
  el("pdpAddBtn").addEventListener("click", () => {
    const color = el("pdpColor").value;
    const size = el("pdpSize").value;
    addToCart(p, color, size);
    el("productModal").classList.remove("open");
  });
}

function addToCart(prod, color, size) {
  const key = `${prod.id}__${color}__${size}`;
  const existing = cart.find(x => x.key === key);
  if (existing) existing.qty += 1;
  else cart.push({ key, id: prod.id, name: prod.name, price: prod.price, color, size, qty: 1 });
  saveCart();
  showToast(`Added "${prod.name}" to bag!`);
}

function renderCart() {
  if (!cart.length) {
    el("cartItemsWrap").innerHTML = `<p style="text-align:center;color:var(--muted);padding:24px 0;">Your bag is empty. Add your favourite handmade pieces!</p>`;
    el("cartFooter").style.display = "none";
    return;
  }
  el("cartFooter").style.display = "block";
  el("cartItemsWrap").innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div>
        <strong style="font-size:13px;">${item.name}</strong>
        <div style="font-size:11px;color:var(--muted);">${item.color} • ${item.size}</div>
        <div style="font-size:13px;font-weight:700;color:var(--primary);">₹${item.price * item.qty}</div>
      </div>
      <div class="qty-ctrl">
        <button data-dec="${idx}">-</button>
        <span>${item.qty}</span>
        <button data-inc="${idx}">+</button>
      </div>
    </div>
  `).join("");

  el("cartItemsWrap").querySelectorAll("[data-dec]").forEach(b => {
    b.addEventListener("click", () => {
      const i = Number(b.dataset.dec);
      cart[i].qty -= 1;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      saveCart();
      renderCart();
    });
  });
  el("cartItemsWrap").querySelectorAll("[data-inc]").forEach(b => {
    b.addEventListener("click", () => {
      const i = Number(b.dataset.inc);
      cart[i].qty += 1;
      saveCart();
      renderCart();
    });
  });

  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  const shipping = subtotal >= CONFIG.FREE_SHIPPING_ABOVE ? 0 : CONFIG.FLAT_SHIPPING;
  el("billSubtotal").textContent = `₹${subtotal}`;
  el("billShipping").textContent = shipping === 0 ? "FREE" : `₹${shipping}`;
  el("billTotal").textContent = `₹${subtotal + shipping}`;
}

function placeWhatsAppOrder() {
  const name = el("custName").value.trim();
  const phone = el("custPhone").value.replace(/\D/g, "");
  const addr = el("custAddress").value.trim();
  const note = el("custNote").value.trim();

  if (!name || phone.length !== 10 || !addr) {
    showToast("Please fill Name, 10-digit WhatsApp & Address.");
    return;
  }

  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  const shipping = subtotal >= CONFIG.FREE_SHIPPING_ABOVE ? 0 : CONFIG.FLAT_SHIPPING;
  const total = subtotal + shipping;

  const lines = [
    `🧶 *New Order — ${CONFIG.BRAND_NAME}*`,
    `-------------------------`,
    ...cart.map((it, i) => `${i + 1}. ${it.name} (${it.color}, ${it.size}) x${it.qty} — ₹${it.price * it.qty}`),
    `-------------------------`,
    `Subtotal: ₹${subtotal}`,
    `Shipping: ${shipping === 0 ? "FREE" : "₹" + shipping}`,
    `*Grand Total: ₹${total}*`,
    ``,
    `*Customer:* ${name}`,
    `*Phone:* ${phone}`,
    `*Address:* ${addr}`,
    note ? `*Custom / Gift Note:* ${note}` : ``,
    ``,
    `Please confirm availability & share UPI payment details.`
  ].filter(Boolean).join("\n");

  window.open(`https://wa.me/${CONFIG.WHATSAPP_PHONE}?text=${encodeURIComponent(lines)}`, "_blank");
}

// Event Listeners
el("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});
el("openCartBtn").addEventListener("click", () => {
  renderCart();
  el("cartModal").classList.add("open");
});
el("closeCartModal").addEventListener("click", () => el("cartModal").classList.remove("open"));
el("closeProductModal").addEventListener("click", () => el("productModal").classList.remove("open"));
el("placeOrderWaBtn").addEventListener("click", placeWhatsAppOrder);
el("customOrderBtn").addEventListener("click", () => {
  const msg = `Hi ${CONFIG.BRAND_NAME}! I would like to place a custom crochet order.`;
  window.open(`https://wa.me/${CONFIG.WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`, "_blank");
});

initBrand();
renderCategories();
renderProducts();
updateCartBadge();
