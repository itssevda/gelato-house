/* ========== تنظیمات ========== */
const PAYMENT_URL = "payment.html";
const INSTALLMENT_COUNT = 2;
const REDIRECT_DELAY = 2500; // میلی‌ثانیه

/* ========== لیست محصولات (قیمت‌ها به هزار تومان) ========== */
const PRODUCTS = [
    {
        name: "بستنی توت فرنگی", category: "fruit", price: 120,
        description: "بستنی خوشمزه توت فرنگی با طعم طبیعی میوه و بافتی نرم و خامه ای.",
        image: "assets/images/products/Strawberry Ice Cream.png"
    },
    {
        name: "بستنی شکلاتی", category: "chocolate", price: 140,
        description: "ترکیبی جذاب از شکلات غلیظ و بستنی خامه ای برای عاشقان شکلات.",
        image: "assets/images/products/Chocolate Ice Cream.png"
    },
    {
        name: "بستنی وانیلی", category: "special", price: 110,
        description: "بستنی کلاسیک وانیلی با عطر دلنشین و طعمی ملایم.",
        image: "assets/images/products/Vanilla Ice Cream.png"
    },
    {
        name: "بستنی بلوبری", category: "fruit", price: 130,
        description: "بستنی میوه ای بلوبری با طعمی خنک و شیرین.",
        image: "assets/images/products/Blueberry Ice Cream.png"
    },
    {
        name: "بستنی کارامل", category: "special", price: 150,
        description: "بستنی کاراملی با سس شیرین کارامل و طعمی خاص.",
        image: "assets/images/products/Caramel Ice Cream.png"
    },
    {
        name: "بستنی نوتلا", category: "chocolate", price: 170,
        description: "بستنی شکلاتی نوتلا با طعمی غنی و بافتی خامه ای.",
        image: "assets/images/products/Nutella Ice Cream.png"
    }
];

/* ========== ابزارها ========== */
const $ = (id) => document.getElementById(id);
const formatPrice = (value) => value.toLocaleString("fa-IR") + " هزار تومان";

const toPersian = (value) => value.toLocaleString("fa-IR");

let selectedProduct = null;
let quantity = 1;
let cart = loadCart();
let toastTimer = null;
let activeCategory = "all";
let redirectTimer = null;

/* ========== نمایش و فیلتر محصولات ========== */
function renderProducts() {
    const query = $("searchInput").value.trim();

    const visible = PRODUCTS.filter((product) =>
        (activeCategory === "all" || product.category === activeCategory) &&
        product.name.includes(query)
    );

    $("productContainer").replaceChildren(...visible.map(createCard));
    $("noResult").style.display = visible.length ? "none" : "block";
}

function createCard(product) {
    const card = document.createElement("div");
    card.className = "product";
    card.tabIndex = 0;
    card.innerHTML = `
        <div class="image-box"><img src="${product.image}" alt="${product.name}" loading="lazy"></div>
        <h3>${product.name}</h3>
        <p>${formatPrice(product.price)}</p>
        <button type="button" class="button">افزودن 🛒</button>
    `;
    card.addEventListener("click", () => openDetails(product));
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && event.target === card) openDetails(product);
    });
    card.querySelector("button").addEventListener("click", (event) => {
        event.stopPropagation();
        addToCart(product, 1);
    });
    return card;
}

/* ========== سبد خرید ========== */
function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("gelatoCart")) || {};
        return Object.fromEntries(Object.entries(saved).filter(([name, count]) =>
            PRODUCTS.some((p) => p.name === name) && Number.isInteger(count) && count > 0));
    } catch {
        return {};
    }
}

const cartTotal = () =>
    PRODUCTS.reduce((sum, p) => sum + p.price * (cart[p.name] || 0), 0);

function updateCart() {
    try {
        localStorage.setItem("gelatoCart", JSON.stringify(cart));
    } catch {}

    const count = Object.values(cart).reduce((sum, n) => sum + n, 0);
    $("cartCount").textContent = toPersian(count);

    const items = PRODUCTS.filter((p) => cart[p.name]);
    $("cartItems").replaceChildren(...items.map(createCartRow));

    if (!items.length) {
        $("cartItems").innerHTML = "<p>سبد خریدت هنوز خالیه 🍨</p>";
    }

    $("orderPrice").textContent = "جمع کل: " + formatPrice(cartTotal());
    $("orderForm").hidden = !items.length;
    updateInstallments();
}

function createCartRow(product) {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
        <strong>${product.name}</strong>
        <div class="quantity">
            <button type="button" data-step="1" aria-label="بیشتر">+</button>
            <span>${toPersian(cart[product.name])}</span>
            <button type="button" data-step="-1" aria-label="کمتر">−</button>
        </div>
        <span>${formatPrice(product.price * cart[product.name])}</span>
    `;

    row.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () =>
            changeCount(product.name, Number(button.dataset.step))
        );
    });

    return row;
}

function changeCount(name, step) {
    cancelRedirect();
    cart[name] = (cart[name] || 0) + step;

    if (cart[name] <= 0) {
        delete cart[name];
    }

    updateCart();
}

function addToCart(product, count) {
    changeCount(product.name, count);

    $("toast").textContent = `${product.name} به سبد اضافه شد 💕`;
    $("toast").classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        $("toast").classList.remove("show");
    }, 2000);
}

/* ========== پنل‌ها ========== */
function showPanel(id) {
    document.querySelectorAll(".page-overlay").forEach((panel) => {
        panel.classList.toggle("open", panel.id === id);
    });

    document.body.classList.toggle("locked", Boolean(id));
}

function setQuantity(value) {
    quantity = Math.max(1, value);
    $("detailQuantity").textContent = toPersian(quantity);
}

function openDetails(product) {
    selectedProduct = product;
    setQuantity(1);

    $("detailImage").src = product.image;
    $("detailImage").alt = product.name;
    $("detailName").textContent = product.name;
    $("detailDescription").textContent = product.description;
    $("detailPrice").textContent = formatPrice(product.price);

    showPanel("productDetails");
}

function openOrder() {
    cancelRedirect();
    updateCart();
    showPanel("orderPanel");
}

function cancelRedirect() {
    clearTimeout(redirectTimer);
    $("payButton").disabled = false;
    showMessage("");
}

function closePanels() {
    cancelRedirect();
    showPanel(null);
}

/* ========== قسط‌بندی ========== */
function updateInstallments() {
    const isInstallment = $("paymentMethod").value === "installment";
    $("installmentInfo").hidden = !isInstallment;

    if (!isInstallment) return;

    const amount = cartTotal() / INSTALLMENT_COUNT;
    const labels = ["قسط اول", "قسط دوم"];

    $("installmentList").innerHTML = labels
        .map((label) =>
            `<li><span>${label}</span><strong>${formatPrice(amount)}</strong></li>`
        )
        .join("");
}

/* ========== ثبت سفارش و رفتن به درگاه ========== */
function showMessage(text, isError = false) {
    $("orderMessage").textContent = text;
    $("orderMessage").classList.toggle("error", isError);
}

function submitOrder(event) {
    event.preventDefault();

    const fields = [
        "customerName",
        "customerAddress",
        "deliveryTime",
        "paymentMethod"
    ];

    const isComplete = fields.every((id) => $(id).value.trim() !== "");

    if (!isComplete) {
        showMessage("لطفاً تمام اطلاعات سفارش را تکمیل کنید.", true);
        return;
    }

    if (!cartTotal()) return;

    const payNow = $("paymentMethod").value === "installment"
        ? cartTotal() / INSTALLMENT_COUNT
        : cartTotal();

    $("payButton").disabled = true;

    showMessage(
        `🎉 سفارش ثبت شد! مبلغ قابل پرداخت: ${formatPrice(payNow)}. در حال انتقال به صفحه پرداخت آزمایشی...`
    );

    redirectTimer = setTimeout(() => {
        window.location.href = `${PAYMENT_URL}?amount=${payNow}`;
    }, REDIRECT_DELAY);
}

/* ========== رویدادها ========== */
$("showProducts").addEventListener("click", () =>
    $("products").scrollIntoView()
);

$("searchInput").addEventListener("input", renderProducts);

document.querySelectorAll(".category").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelector(".category.active").classList.remove("active");
        button.classList.add("active");

        activeCategory = button.dataset.filter;
        renderProducts();
    });
});

$("closeDetails").addEventListener("click", closePanels);
$("closeOrder").addEventListener("click", closePanels);
$("openCart").addEventListener("click", openOrder);

$("plus").addEventListener("click", () =>
    setQuantity(quantity + 1)
);

$("minus").addEventListener("click", () =>
    setQuantity(quantity - 1)
);

$("addToCart").addEventListener("click", () => {
    addToCart(selectedProduct, quantity);
    closePanels();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePanels();
});

$("paymentMethod").addEventListener("change", updateInstallments);
$("orderForm").addEventListener("submit", submitOrder);

// وقتی کاربر از درگاه با دکمه Back برمی‌گردد
window.addEventListener("pageshow", () => {
    $("payButton").disabled = false;
    showMessage("");
});

renderProducts();
updateCart();