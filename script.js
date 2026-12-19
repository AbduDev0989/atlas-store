// ===== ATLAS store — interactions =====

// Hide any photo that fails to load so the layout stays clean
document.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.classList.add("broken"); }, true);

const img = (id, w = 800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const products = [
  { id: "robe", name: "Ikat chapan robe", cat: "outerwear", price: 210, tag: "New", color: "Emerald ikat",
    photo: "1758169744470-097641049fb7", alt: "Woman wearing a green and white ikat chapan robe",
    sizes: { S: true, M: true, L: true, XL: false } },
  { id: "bomber", name: "Tobacco bomber", cat: "outerwear", price: 189, color: "Tobacco",
    photo: "1591047139829-d91aecb6caea", alt: "Brown bomber jacket on a white hanger",
    sizes: { S: true, M: true, L: true, XL: true } },
  { id: "shirt", name: "Ikat silk shirt", cat: "tops", price: 98, tag: "Only 3 left", low: true, color: "Coral ikat",
    photo: "1768478701502-c6b378f85167", alt: "Woman wearing a coral and turquoise ikat shirt",
    sizes: { XS: true, S: true, M: true, L: false } },
  { id: "hoodie", name: "Heavy hoodie", cat: "tops", price: 79, color: "Clay",
    photo: "1578768079052-aa76e52ff62e", alt: "Person in a clay-coloured hoodie standing on stairs",
    sizes: { S: true, M: true, L: true, XL: true } },
  { id: "tee", name: "Margilan tee", cat: "tops", price: 39, color: "White",
    photo: "1581655353564-df123a1eb820", alt: "Plain white crew neck t-shirt",
    sizes: { S: true, M: true, L: false, XL: true } },
  { id: "jacket", name: "Padded street jacket", cat: "outerwear", price: 165, tag: "New", color: "Graphite",
    photo: "1530862994178-a0cec9eb5388", alt: "Woman wearing a dark padded jacket on a balcony",
    sizes: { S: false, M: true, L: true } },
  { id: "cargo", name: "Wide cargo trousers", cat: "bottoms", price: 95, color: "Sand",
    photo: "1511794322962-129ddbd0af38", alt: "Close-up of sand-coloured cargo trousers",
    sizes: { 28: true, 30: true, 32: true, 34: false } },
  { id: "scarf", name: "Ikat silk scarf", cat: "accessories", price: 55, color: "Mixed",
    photo: "1761369332487-777e59fa4bcf", alt: "Ikat silk scarves hanging on a rack",
    sizes: { "One size": true } },
];

const FREE_SHIPPING = 150;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Bag state (saved in localStorage when available) ----------
let bag = [];
try { bag = JSON.parse(localStorage.getItem("atlas-bag-v2")) || []; } catch { bag = []; }
function saveBag() {
  try { localStorage.setItem("atlas-bag-v2", JSON.stringify(bag)); } catch { /* storage unavailable */ }
}

// ---------- Render product grid ----------
const grid = document.getElementById("grid");

function cardHTML(p) {
  const sizes = Object.entries(p.sizes)
    .map(([s, ok]) => `<button class="size" data-size="${s}" ${ok ? "" : "disabled"} aria-label="Add size ${s} to bag">${s}</button>`)
    .join("");
  return `
    <article class="card" data-id="${p.id}" data-cat="${p.cat}" style="view-transition-name:card-${p.id}">
      <div class="card-media">
        ${p.tag ? `<span class="tag ${p.low ? "low" : ""}">${p.tag}</span>` : ""}
        <img src="${img(p.photo)}" alt="${p.alt}" width="600" height="750" loading="lazy">
        <div class="sizes">${sizes}</div>
      </div>
      <div class="card-info">
        <h3 class="card-name">${p.name}</h3>
        <span class="card-price">$${p.price}</span>
        <span class="card-color">${p.color}</span>
      </div>
    </article>`;
}

grid.innerHTML = products.map(cardHTML).join("");

// Pick a size to add the product to the bag
grid.addEventListener("click", e => {
  const size = e.target.closest(".size");
  if (size && !size.disabled) addToBag(size.closest(".card"), size.dataset.size, size);
});

// ---------- Filters with View Transitions ----------
document.querySelectorAll(".chip").forEach(chip =>
  chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    const apply = () => {
      document.querySelectorAll(".chip").forEach(c => c.classList.toggle("is-active", c === chip));
      grid.querySelectorAll(".card").forEach(card => {
        card.classList.toggle("is-hidden", f !== "all" && card.dataset.cat !== f);
      });
    };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  })
);

// ---------- Add to bag ----------
const bagCount = document.getElementById("bagCount");
const bagBtn = document.getElementById("bagBtn");

function addToBag(card, size, fromEl) {
  const p = products.find(x => x.id === card.dataset.id);
  const colorName = p.color;
  const key = `${p.id}-${size}`;
  const existing = bag.find(i => i.key === key);
  if (existing) existing.qty++;
  else bag.push({ key, id: p.id, name: p.name, photo: p.photo, price: p.price, color: colorName, size, qty: 1 });
  saveBag();
  flyToBag(fromEl, "#C81D6B").then(() => {
    renderBag();
    bagCount.classList.remove("bump");
    void bagCount.offsetWidth; // restart the animation
    bagCount.classList.add("bump");
  });
  showToast(`Added ${p.name}, ${colorName}, size ${size}`);
}

// A coloured dot flies along a curve from the button to the bag icon
function flyToBag(fromEl, color) {
  if (reduceMotion) return Promise.resolve();
  const a = fromEl.getBoundingClientRect();
  const b = bagCount.getBoundingClientRect();
  const dot = document.createElement("div");
  dot.className = "fly";
  dot.style.background = color;
  dot.style.left = `${a.left + a.width / 2 - 11}px`;
  dot.style.top = `${a.top + a.height / 2 - 11}px`;
  document.body.append(dot);
  const dx = b.left - a.left - a.width / 2 + b.width / 2;
  const dy = b.top - a.top - a.height / 2 + b.height / 2;
  const anim = dot.animate([
    { transform: "translate(0,0) scale(1)" },
    { transform: `translate(${dx * 0.5}px, ${dy - 120}px) scale(1.3)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.4)` },
  ], { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" });
  return anim.finished.then(() => dot.remove());
}

// ---------- Drawer ----------
const drawer = document.getElementById("drawer");
const scrim = document.getElementById("scrim");
const bagList = document.getElementById("bagList");

function openBag() {
  drawer.classList.add("open"); scrim.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.getElementById("closeBag").focus();
}
function closeBag() {
  drawer.classList.remove("open"); scrim.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  bagBtn.focus();
}
bagBtn.addEventListener("click", openBag);
document.getElementById("closeBag").addEventListener("click", closeBag);
scrim.addEventListener("click", closeBag);
document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) closeBag(); });

function renderBag() {
  const count = bag.reduce((n, i) => n + i.qty, 0);
  const subtotal = bag.reduce((s, i) => s + i.qty * i.price, 0);
  bagCount.textContent = count;
  document.getElementById("subtotal").textContent = `$${subtotal}`;

  const left = FREE_SHIPPING - subtotal;
  document.getElementById("shipText").textContent = left > 0
    ? `Add $${left} more for free delivery`
    : "Free delivery unlocked";
  document.getElementById("shipFill").style.width = `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%`;

  if (!bag.length) {
    bagList.innerHTML = `<li class="bag-empty"><p>Your bag is empty. Pick a size on any product to add it.</p><button class="btn btn-black" data-close>Browse the drop</button></li>`;
    bagList.querySelector("[data-close]").addEventListener("click", () => { closeBag(); document.getElementById("shop").scrollIntoView({ behavior: "smooth" }); });
    return;
  }
  bagList.innerHTML = bag.map(i => `
    <li class="bag-item" data-key="${i.key}">
      <div class="bag-thumb"><img src="${img(i.photo, 200)}" alt=""></div>
      <div>
        <h3>${i.name}</h3>
        <small>${i.color} · ${i.size}</small>
        <div class="qty">
          <button data-act="dec" aria-label="Decrease quantity">−</button>
          <span>${i.qty}</span>
          <button data-act="inc" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="bag-right">
        <strong>$${i.price * i.qty}</strong>
        <button class="remove" data-act="remove">Remove</button>
      </div>
    </li>`).join("");
}

bagList.addEventListener("click", e => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const key = btn.closest(".bag-item").dataset.key;
  const item = bag.find(i => i.key === key);
  if (btn.dataset.act === "inc") item.qty++;
  if (btn.dataset.act === "dec") item.qty--;
  if (btn.dataset.act === "remove" || item.qty < 1) bag = bag.filter(i => i.key !== key);
  saveBag();
  renderBag();
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!bag.length) { showToast("Your bag is empty. Add something first."); return; }
  showToast("Checkout is a demo in this portfolio project.");
});

renderBag();

// ---------- Newsletter ----------
document.getElementById("newsForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("email");
  const msg = document.getElementById("newsMsg");
  if (!email.checkValidity() || !email.value) {
    msg.textContent = "Enter an email like name@example.com.";
    msg.className = "news-msg error";
    return;
  }
  msg.textContent = `Subscribed. We'll email ${email.value} two days before the next drop.`;
  msg.className = "news-msg";
  email.value = "";
});

// ---------- Toast ----------
const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
