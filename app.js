
window.kbImgFallback = function(imgEl) {
  const src = imgEl.getAttribute('src') || '';
  const step = Number(imgEl.dataset.fbStep || 0);
  const exts = ['.png', '.webp', '.jpg', '.jpeg'];
  const base = src.replace(/\.(png|webp|jpg|jpeg)(\?.*)?$/i, '');
  if (step < exts.length - 1 && base !== src) {
    const nextExt = exts.find((e, idx) => idx > step && !src.toLowerCase().endsWith(e));
    imgEl.dataset.fbStep = String(step + 1);
    if (nextExt) { imgEl.src = base + nextExt; return; }
  }
  imgEl.onerror = null;
};

/* ==========================================================================
   KNOT & BLOOM — HANDMADE CROCHET STOREFRONT v2.0
   Includes: Google Sheets Live Sync + Dynamic UPI QR + Size Price Add-on + Wishlist
   ========================================================================== */
const CONFIG = {
  // Paste your deployed Google Apps Script Web App URL here to enable Live Sheet Sync:
  SHEET_API_URL: "",
  BRAND_NAME: "Knot & Bloom",
  TAGLINE: "Handmade Crochet Studio",
  WHATSAPP_PHONE: "919999999999", // 91 + 10-digit WhatsApp number
  INSTAGRAM_URL: "https://instagram.com/", // Paste Instagram profile URL
  UPI_ID: "yourname@upi", // Active UPI ID for QR & direct UPI payment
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

let PRODUCTS = [
  {
    id: 1,
    cat: "bouquets",
    name: "Forever Sunflower & Rose Bouquet",
    price: 549,
    status: "Made to Order (3–4 days)",
    colors: ["Sunflower Yellow & Red", "Pastel Pink & White", "Lavender & Cream"],
    sizes: ["3 Flowers", "5 Flowers (+₹200)"],
    desc: "Hand-crocheted forever flowers wrapped in aesthetic Korean kraft paper. Never wilts!",
    img: "./assets/products/CR-BQT-01.png"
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
    img: "./assets/products/CR-BQT-02.png"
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
    img: "./assets/products/CR-KEY-01.png"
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
    img: "./assets/products/CR-BAG-01.png"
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
    img: "./assets/products/CR-TOY-01.png"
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
    img: "./assets/products/CR-WR-01.png"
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
    img: "./assets/products/CR-WR-02.png"
  }
];

let activeCat = "all";
let searchQuery = "";
let readyOnly = false;
let wishlistOnly = false;
let cart = JSON.parse(localStorage.getItem("kb_crochet_cart_v2") || "[]");
let wishlist = JSON.parse(localStorage.getItem("kb_crochet_wish_v2") || "[]");

const el = (id) => document.getElementById(id);

function showToast(msg) {
  const t = el("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2300);
}

function parseExtraPrice(sizeLabel) {
  const m = String(sizeLabel || "").match(/\+\s*₹?\s*(\d+)/);
  return m ? Number(m[1]) : 0;
}

function generateOrderId() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KB${yy}${mm}${dd}-${rand}`;
}

function saveCart() {
  localStorage.setItem("kb_crochet_cart_v2", JSON.stringify(cart));
  el("cartCount").textContent = cart.reduce((s, it) => s + it.qty, 0);
}

function saveWishlist() {
  localStorage.setItem("kb_crochet_wish_v2", JSON.stringify(wishlist));
  const wc = el("wishCount");
  if (wishlist.length > 0) {
    wc.textContent = wishlist.length;
    wc.style.display = "inline-block";
  } else {
    wc.style.display = "none";
  }
}

function initBrand() {
  el("pageTitle").textContent = `${CONFIG.BRAND_NAME} — ${CONFIG.TAGLINE}`;
  el("brandName").textContent = CONFIG.BRAND_NAME;
  el("brandTagline").textContent = CONFIG.TAGLINE;
  el("footerBrand").textContent = CONFIG.BRAND_NAME;
  el("topStrip").textContent = `✨ 100% Handmade with Love • Free Shipping on Orders ₹${CONFIG.FREE_SHIPPING_ABOVE}+ • All-India Delivery`;
  el("igHeaderLink").href = CONFIG.INSTAGRAM_URL;
  el("igFooterLink").href = CONFIG.INSTAGRAM_URL;
  el("waFooterLink").href = `https://wa.me/${CONFIG.WHATSAPP_PHONE}?text=${encodeURIComponent("Hi " + CONFIG.BRAND_NAME + "! I have a query about crochet products.")}`;
}

async function syncFromGoogleSheet() {
  if (!CONFIG.SHEET_API_URL) return;
  try {
    const res = await fetch(`${CONFIG.SHEET_API_URL}?action=get_store`, { redirect: "follow" });
    const data = await res.json();
    if (!data || !data.ok) return;
    if (data.settings) {
      const s = data.settings;
      if (s.brand_name) CONFIG.BRAND_NAME = s.brand_name;
      if (s.tagline) CONFIG.TAGLINE = s.tagline;
      if (s.whatsapp_phone) CONFIG.WHATSAPP_PHONE = String(s.whatsapp_phone).replace(/\D/g, "");
      if (s.instagram_url) CONFIG.INSTAGRAM_URL = s.instagram_url;
      if (s.upi_id) CONFIG.UPI_ID = s.upi_id;
      if (Number(s.flat_shipping) >= 0) CONFIG.FLAT_SHIPPING = Number(s.flat_shipping);
      if (Number(s.free_shipping_above) > 0) CONFIG.FREE_SHIPPING_ABOVE = Number(s.free_shipping_above);
      initBrand();
    }
    if (Array.isArray(data.products) && data.products.length > 0) {
      PRODUCTS = data.products;
      renderProducts();
    }
  } catch (e) {
    // Fallback gracefully to built-in catalog
  }
}

function renderCategories() {
  el("catBar").innerHTML = CATEGORIES.map(c => `
    <button class="cat-pill ${!wishlistOnly && c.key === activeCat ? "active" : ""}" data-cat="${c.key}">
      ${c.label}
    </button>
  `).join("");
  el("catBar").querySelectorAll(".cat-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      wishlistOnly = false;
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
    const wishOk = !wishlistOnly || wishlist.includes(p.id);
    const catOk = wishlistOnly || activeCat === "all" || p.cat === activeCat;
    const readyOk = !readyOnly || p.status.toLowerCase().includes("ready");
    const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.cat.includes(q);
    return wishOk && catOk && readyOk && qOk;
  });

  el("itemCount").textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;
  if (!list.length) {
    el("productGrid").innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:30px 0;">No crochet items found. Try another filter or tap Custom Order!</p>`;
    return;
  }

  el("productGrid").innerHTML = list.map(p => {
    const isMto = p.status.toLowerCase().includes("made");
    const isWish = wishlist.includes(p.id);
    return `
      <article class="card">
        <div class="card-img-wrap" data-open="${p.id}">
          <img src="${p.img}" onerror="window.kbImgFallback(this)" alt="${p.name}" loading="lazy" />
          <span class="ship-badge ${isMto ? "mto" : ""}">${p.status}</span>
          <button type="button" class="wish-btn ${isWish ? "active" : ""}" data-wish="${p.id}" aria-label="Save">
            <i class="${isWish ? "fa-solid" : "fa-regular"} fa-heart"></i>
          </button>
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

  el("productGrid").querySelectorAll("[data-wish]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const pid = Number(btn.dataset.wish);
      if (wishlist.includes(pid)) wishlist = wishlist.filter(x => x !== pid);
      else wishlist.push(pid);
      saveWishlist();
      renderProducts();
    });
  });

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
    <div id="pdpPriceDisplay" style="font-size:18px;font-weight:700;color:var(--primary);margin-bottom:10px;">₹${p.price}</div>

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

  const updatePdpPrice = () => {
    const finalPrice = p.price + parseExtraPrice(el("pdpSize").value);
    el("pdpPriceDisplay").textContent = `₹${finalPrice}`;
    el("pdpAddBtn").textContent = `Add to Bag • ₹${finalPrice}`;
  };
  el("pdpSize").addEventListener("change", updatePdpPrice);
  updatePdpPrice();

  el("pdpAddBtn").addEventListener("click", () => {
    const color = el("pdpColor").value;
    const size = el("pdpSize").value;
    const finalPrice = p.price + parseExtraPrice(size);
    addToCart(p, color, size, finalPrice);
    el("productModal").classList.remove("open");
  });
}

function addToCart(prod, color, size, finalPrice) {
  const key = `${prod.id}__${color}__${size}`;
  const existing = cart.find(x => x.key === key);
  if (existing) existing.qty += 1;
  else cart.push({ key, id: prod.id, name: prod.name, price: finalPrice, color, size, qty: 1 });
  saveCart();
  showToast(`Added "${prod.name}" to bag!`);
}

function updateUpiQr(totalAmount) {
  const upiId = String(CONFIG.UPI_ID || "").trim();
  const box = el("upiPaymentBox");
  if (!upiId || !upiId.includes("@")) {
    box.style.display = "none";
    return;
  }
  box.style.display = "block";
  el("upiIdDisplay").textContent = upiId;
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(CONFIG.BRAND_NAME)}&am=${totalAmount}&cu=INR`;
  el("upiIntentLink").href = upiUri;

  const mount = el("upiQrMount");
  if (typeof window.qrcode === "function") {
    const qr = window.qrcode(0, "M");
    qr.addData(upiUri);
    qr.make();
    mount.innerHTML = qr.createImgTag(4, 6);
  } else {
    mount.innerHTML = "";
  }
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
  const total = subtotal + shipping;
  el("billSubtotal").textContent = `₹${subtotal}`;
  el("billShipping").textContent = shipping === 0 ? "FREE" : `₹${shipping}`;
  el("billTotal").textContent = `₹${total}`;
  updateUpiQr(total);
}

async function placeWhatsAppOrder() {
  const name = el("custName").value.trim();
  const phone = el("custPhone").value.replace(/\D/g, "");
  const addr = el("custAddress").value.trim();
  const note = el("custNote").value.trim();
  const utr = el("utrInput").value.replace(/\D/g, "");

  if (!name || phone.length !== 10 || !addr) {
    showToast("Please fill Name, 10-digit WhatsApp & Address.");
    return;
  }

  const orderId = generateOrderId();
  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  const shipping = subtotal >= CONFIG.FREE_SHIPPING_ABOVE ? 0 : CONFIG.FLAT_SHIPPING;
  const total = subtotal + shipping;
  const itemsText = cart.map((it, i) => `${i + 1}. ${it.name} (${it.color}, ${it.size}) x${it.qty} — ₹${it.price * it.qty}`).join("\n");

  // Save order to Google Sheet if SHEET_API_URL is configured
  if (CONFIG.SHEET_API_URL) {
    try {
      fetch(CONFIG.SHEET_API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: JSON.stringify({
          action: "create_order",
          orderId,
          customerName: name,
          phone,
          address: addr,
          note,
          utr: utr || "PAY_ON_WA",
          subtotal,
          shipping,
          total,
          itemsSummary: itemsText.replace(/\n/g, " | ")
        })
      }).catch(() => {});
    } catch (e) {}
  }

  const lines = [
    `🧶 *New Order — ${CONFIG.BRAND_NAME}*`,
    `*Order ID:* ${orderId}`,
    `-------------------------`,
    itemsText,
    `-------------------------`,
    `Subtotal: ₹${subtotal}`,
    `Shipping: ${shipping === 0 ? "FREE" : "₹" + shipping}`,
    `*Grand Total: ₹${total}*`,
    utr ? `*UPI UTR:* ${utr} (Pending Verification)` : `*Payment:* UPI / QR`,
    ``,
    `*Customer:* ${name}`,
    `*Phone:* ${phone}`,
    `*Address:* ${addr}`,
    note ? `*Custom / Gift Note:* ${note}` : ``
  ].filter(Boolean).join("\n");

  window.open(`https://wa.me/${CONFIG.WHATSAPP_PHONE}?text=${encodeURIComponent(lines)}`, "_blank");
  showToast(`Order ${orderId} ready on WhatsApp!`);
}

// Event Listeners
el("searchInput").addEventListener("input", (e) => { searchQuery = e.target.value; renderProducts(); });
el("readyOnlyChk").addEventListener("change", (e) => { readyOnly = e.target.checked; renderProducts(); });
el("openWishlistBtn").addEventListener("click", () => {
  wishlistOnly = !wishlistOnly;
  el("activeCatTitle").textContent = wishlistOnly ? "❤️ Your Saved Pieces" : "All Handmade Pieces";
  renderCategories();
  renderProducts();
});
el("openCartBtn").addEventListener("click", () => { renderCart(); el("cartModal").classList.add("open"); });
el("closeCartModal").addEventListener("click", () => el("cartModal").classList.remove("open"));
el("closeProductModal").addEventListener("click", () => el("productModal").classList.remove("open"));
el("placeOrderWaBtn").addEventListener("click", placeWhatsAppOrder);
el("copyUpiBtn").addEventListener("click", () => {
  navigator.clipboard.writeText(CONFIG.UPI_ID).then(() => showToast("UPI ID copied!"));
});
el("customOrderBtn").addEventListener("click", () => {
  const msg = `Hi ${CONFIG.BRAND_NAME}! I would like to place a custom crochet order.`;
  window.open(`https://wa.me/${CONFIG.WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`, "_blank");
});

initBrand();
renderCategories();
renderProducts();
saveCart();
saveWishlist();
syncFromGoogleSheet();
