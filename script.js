const WHATSAPP_NUMBER = "8801326814284";

const menuItems = [
  {
    id: 1,
    name: "Kacchi Full",
    price: 450,
    image: "assets/lbfYQ31MYyuch5GVb4ADJLia74izVQpzkOCkrqYOm2oEYvJlH_kO_0pIk-vY07JRRyRID98dwRq4BfR_19GAuD1xL9xkZDnbtyJDbT57jdPysLZOkt-2luRvtR4fL2YW_KIizf6UMJ0SWE_8BDvkQp_OwNlDtf8B-ism2-_I47dh3aHh3_1kIEtXzkReO.jpg",
    desc: "Slow-cooked basmati rice layered with potatoes, marinated mutton, spices & served with 2 pcs mutton."
  },
  {
    id: 2,
    name: "Special Kacchi",
    price: 600,
    image: "assets/Mutton-Leg-Roast-Kacchi-top.webp",
    desc: "Signature kacchi platter served with aromatic rice, potato and rich mutton leg roast."
  },
  {
    id: 3,
    name: "Kacchi Half",
    price: 250,
    image: "assets/wNzNXFvZVof5umUp7ThiQcJo0Y9Bc1lmewtTqTs1oMmqdfYsq6d-nZabkyfRqsBpgvwCm3SJCsvoqD60g0J3mNhpz-MRAlJOxybkfbOTAKZ2B7gr0iR88c6BynEu643owVeabvwv_p9AroTq5TIx-otoe7OehJ2btPBd5SmVA0IKDhlsQYYlZUBEh56UHb-.jpg",
    desc: "A lighter portion for one person with premium rice, potato and marinated mutton."
  },
  {
    id: 4,
    name: "Borhani",
    price: 80,
    image: "assets/900x900-angle-Mughol-basmoti-kacci-2.webp",
    desc: "Refreshing traditional borhani that pairs perfectly with kacchi."
  },
  {
    id: 5,
    name: "Jorda",
    price: 120,
    image: "assets/Mutton-Leg-Roast-Kacchi-top.webp",
    desc: "Sweet aromatic dessert to complete the royal meal."
  },
  {
    id: 6,
    name: "Soft Drink",
    price: 40,
    image: "assets/wNzNXFvZVof5umUp7ThiQcJo0Y9Bc1lmewtTqTs1oMmqdfYsq6d-nZabkyfRqsBpgvwCm3SJCsvoqD60g0J3mNhpz-MRAlJOxybkfbOTAKZ2B7gr0iR88c6BynEu643owVeabvwv_p9AroTq5TIx-otoe7OehJ2btPBd5SmVA0IKDhlsQYYlZUBEh56UHb-.jpg",
    desc: "Chilled soft drink to make the feast complete."
  }
];

let cart = [];
let appliedCoupon = null;
let discountValue = 0;

const menuGrid = document.getElementById("menuGrid");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartBtn = document.getElementById("cartBtn");
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
const mobileLinks = document.querySelectorAll(".mobile-link");

function renderMenu() {
  menuGrid.innerHTML = menuItems.map(item => `
    <div class="menu-card glass rounded-[2rem] overflow-hidden hover:-translate-y-2 transition duration-300">
      <div class="overflow-hidden">
        <img src="${item.image}" alt="${item.name}" class="w-full h-60 object-cover transition duration-500" />
      </div>
      <div class="p-6">
        <div class="flex items-start justify-between gap-4 mb-3">
          <h3 class="text-2xl font-bold">${item.name}</h3>
          <span class="text-orange-400 font-bold text-xl shrink-0">৳${item.price}</span>
        </div>
        <p class="text-white/60 leading-7 mb-6">${item.desc}</p>

        <div class="flex flex-col sm:flex-row items-stretch gap-3">
          <button
            onclick="addToCart(${item.id})"
            class="flex-1 bg-orange-500 hover:bg-orange-600 transition px-5 py-3 rounded-2xl font-semibold glow-orange"
          >
            Add to Cart
          </button>
          <button
            onclick="buyNowSingle(${item.id})"
            class="glass hover:border-green-400/30 transition px-5 py-3 rounded-2xl font-semibold"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

function addToCart(id) {
  const item = menuItems.find(i => i.id === id);
  const existing = cart.find(i => i.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  updateCartUI();
  openCart();
}

function increaseQty(id) {
  const item = cart.find(i => i.id === id);
  if (item) item.qty += 1;
  updateCartUI();
}

function decreaseQty(id) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty -= 1;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }

  updateCartUI();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  updateCartUI();
}

function clearCart() {
  cart = [];
  appliedCoupon = null;
  discountValue = 0;

  const couponInput = document.getElementById("couponInput");
  const couponMessage = document.getElementById("couponMessage");

  if (couponInput) couponInput.value = "";
  if (couponMessage) couponMessage.innerText = "";

  updateCartUI();
}

function calculateSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function calculateDiscount(subtotal) {
  if (!appliedCoupon) return 0;

  if (appliedCoupon === "KACCHI10") {
    const tenPercent = Math.round(subtotal * 0.10);
    return Math.min(tenPercent, 300);
  }

  if (appliedCoupon === "RAKKHOSH50") {
    return subtotal >= 300 ? 50 : 0;
  }

  return 0;
}

function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = calculateSubtotal();
  discountValue = calculateDiscount(subtotal);
  const grand = Math.max(subtotal - discountValue, 0);

  cartCount.textContent = totalQty;
  cartSubtotal.textContent = `৳${subtotal}`;

  const discountAmount = document.getElementById("discountAmount");
  const grandTotal = document.getElementById("grandTotal");

  if (discountAmount) discountAmount.textContent = `৳${discountValue}`;
  if (grandTotal) grandTotal.textContent = `৳${grand}`;

  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="text-white/50 text-center py-10">Cart is empty</div>`;
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="glass rounded-3xl p-4">
      <div class="flex gap-4">
        <img src="${item.image}" alt="${item.name}" class="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-2xl shrink-0" />
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h3 class="font-bold text-base sm:text-lg break-words">${item.name}</h3>
              <p class="text-orange-400 font-semibold mt-1">৳${item.price}</p>
            </div>
            <button onclick="removeItem(${item.id})" class="text-white/50 hover:text-red-400 transition shrink-0">✕</button>
          </div>

          <div class="mt-4 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <button onclick="decreaseQty(${item.id})" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20">-</button>
              <span class="font-semibold">${item.qty}</span>
              <button onclick="increaseQty(${item.id})" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20">+</button>
            </div>
            <div class="font-bold shrink-0">৳${item.price * item.qty}</div>
          </div>
        </div>
      </div>
    </div>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("cart-open");
  overlay.classList.add("overlay-show");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("cart-open");
  overlay.classList.remove("overlay-show");
  document.body.style.overflow = "";
}

function buyNowSingle(id) {
  const item = menuItems.find(i => i.id === id);

  const msg = `Hello, I want to place an order from Rakkhosh Kacchi House.

Order Details:
- ${item.name} x 1 = ৳${item.price}

Total: ৳${item.price}

Please confirm my order.`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

function applyCoupon() {
  const couponInput = document.getElementById("couponInput");
  const couponMessage = document.getElementById("couponMessage");

  if (!couponInput || !couponMessage) return;

  const code = couponInput.value.trim().toUpperCase();
  const subtotal = calculateSubtotal();

  if (subtotal === 0) {
    couponMessage.innerText = "Add food items first before applying a coupon.";
    couponMessage.className = "text-sm text-red-400";
    return;
  }

  if (code === "KACCHI10") {
    appliedCoupon = code;
    couponMessage.innerText = "Coupon applied successfully: 10% OFF (max ৳300)";
    couponMessage.className = "text-sm text-green-400";
  } else if (code === "RAKKHOSH50") {
    if (subtotal < 300) {
      appliedCoupon = null;
      couponMessage.innerText = "RAKKHOSH50 works for orders above ৳300.";
      couponMessage.className = "text-sm text-yellow-400";
    } else {
      appliedCoupon = code;
      couponMessage.innerText = "Coupon applied successfully: ৳50 OFF";
      couponMessage.className = "text-sm text-green-400";
    }
  } else if (code === "") {
    appliedCoupon = null;
    couponMessage.innerText = "Please enter a coupon code.";
    couponMessage.className = "text-sm text-red-400";
  } else {
    appliedCoupon = null;
    couponMessage.innerText = "Invalid coupon code.";
    couponMessage.className = "text-sm text-red-400";
  }

  updateCartUI();
}

function checkoutWhatsApp() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const area = document.getElementById("customerArea").value.trim();
  const address = document.getElementById("customerAddress").value.trim();

  if (!name || !phone || !area || !address) {
    alert("Please fill in your delivery details first.");
    return;
  }

  const subtotal = calculateSubtotal();
  const discount = calculateDiscount(subtotal);
  const grandTotal = Math.max(subtotal - discount, 0);

  const lines = cart.map(item =>
    `- ${item.name} x ${item.qty} = ৳${item.price * item.qty}`
  ).join("\n");

  const couponText = appliedCoupon ? appliedCoupon : "No coupon";

  const msg = `Hello, I want to place an order from Rakkhosh Kacchi House.

Customer Details:
Name: ${name}
Phone: ${phone}
Area: ${area}
Address: ${address}

Order Details:
${lines}

Subtotal: ৳${subtotal}
Coupon: ${couponText}
Discount: ৳${discount}
Grand Total: ৳${grandTotal}

Please confirm my order.`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

function scrollToOrderForm() {
  document.getElementById("orderFormSection").scrollIntoView({ behavior: "smooth" });
}

if (cartBtn) {
  cartBtn.addEventListener("click", openCart);
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    mobileMenu.classList.toggle("mobile-menu-open");
  });
}

mobileLinks.forEach(link => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("mobile-menu-open");
  });
});

const observerItems = document.querySelectorAll(".fade-up");

function showOnScroll() {
  observerItems.forEach(el => {
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight - 80) {
      el.classList.add("show");
    }
  });
}

window.addEventListener("scroll", showOnScroll);
showOnScroll();

let time = 3600;
const timer = document.getElementById("timer");

const interval = setInterval(() => {
  if (time <= 0) {
    timer.textContent = "Offer Ended";
    clearInterval(interval);
    return;
  }

  const min = Math.floor(time / 60);
  const sec = time % 60;
  timer.textContent = `${min}:${sec < 10 ? "0" + sec : sec}`;
  time--;
}, 1000);

renderMenu();
updateCartUI();