const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav a");
const cartCount = document.getElementById("cartCount");

const products = [
    { id: 1, name: "Frutti di Mare", category: "pizza", price: 180, image: "Fruti di mare.PNG", description: "Creveți, calamari, scoici, roșii cherry.", promo: true, detail: true },
    { id: 2, name: "Prosciutto e Rucola", category: "pizza", price: 165, image: "Prosciuto e rucola.PNG", description: "Prosciutto, rucola, parmezan, mozzarella.", promo: true },
    { id: 3, name: "Tartuffo", category: "pizza", price: 150, image: "tatrufo.PNG", description: "Cremă de trufe, mozzarella, ciuperci." },
    { id: 4, name: "Diavola Piccante", category: "pizza", price: 145, image: "diavola.PNG", description: "Salam picant, ardei iute, sos roșu." },

    { id: 5, name: "Salată Cezar", category: "salads", price: 80, image: "cezar.PNG", description: "Pui, crutoane, parmezan, dressing." },
    { id: 6, name: "Salată Grecească", category: "salads", price: 75, image: "greceasca.PNG", description: "Roșii, feta, măsline, oregano." },
    { id: 7, name: "Salată Avocado", category: "salads", price: 85, image: "avocado.PNG", description: "Avocado, roșii cherry, porumb." },

    { id: 8, name: "Limonadă Clasică", category: "drinks", price: 45, image: "Limonada clasica.PNG", description: "Lămâie, mentă, sirop de zahăr, apă minerală." },
    { id: 9, name: "Cappuccino", category: "drinks", price: 40, image: "capucino.PNG", description: "Espresso, lapte spumat fin, cremă catifelată." },
    { id: 10, name: "Apă plată", category: "drinks", price: 25, image: "Apa plata.PNG", description: "Apă plată premium." },
    { id: 11, name: "Aperol Spritz", category: "drinks", price: 90, image: "Aperol.PNG", description: "Aperol, prosecco, apă minerală, felie de portocală." },
    { id: 12, name: "Espresso", category: "drinks", price: 30, image: "Espresso.PNG", description: "Cafea 100% arabica, intensă și aromată." },
    { id: 13, name: "Limonadă cu fructe de pădure", category: "drinks", price: 55, image: "Limonada cu fructe de padure.PNG", description: "Mix de fructe de pădure, lămâie, mentă, apă minerală." }
];

let cart = loadCart();
let discount = 0;
let appliedPromoCode = "";

function loadCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem("pizzaCart"));

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart.filter(item => {
            const productExists = products.some(product => product.id === item.id);
            return productExists && Number.isInteger(item.qty) && item.qty > 0;
        });
    } catch {
        return [];
    }
}

function saveCart() {
    localStorage.setItem("pizzaCart", JSON.stringify(cart));
}

function formatPrice(value) {
    return value + " lei";
}

function getCartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartCount() {
    if (cartCount) {
        cartCount.textContent = getCartCount();
    }
}

function showPage(pageId) {
    pages.forEach(page => {
        page.classList.toggle("active-page", page.id === pageId);
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageId === "cart") {
        renderCart();
    }
}

function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
        ${product.promo ? "<span class='badge'>DIN PROMOȚIE</span>" : ""}
        <img src="${product.image}" alt="${product.name}">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p class="price">${formatPrice(product.price)}</p>
    `;

    const button = document.createElement("button");
    button.className = "main-btn";
    button.type = "button";

    if (product.detail) {
        button.textContent = "Detalii";
        button.addEventListener("click", () => showPage("productDetail"));
    } else {
        button.textContent = "Adaugă";
        button.addEventListener("click", () => addToCart(product.id));
    }

    card.appendChild(button);
    return card;
}

function renderProducts(containerId, category = "all") {
    const container = document.getElementById(containerId);

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const filteredProducts = category === "all"
        ? products
        : products.filter(product => product.category === category);

    filteredProducts.forEach(product => {
        container.appendChild(createProductCard(product));
    });
}

function addToCart(id) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    saveCart();
    renderCart();
    showPage("cart");
}

function changeQty(id, amount) {
    const item = cart.find(product => product.id === id);

    if (!item) {
        return;
    }

    item.qty += amount;

    if (item.qty <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    saveCart();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(product => product.id !== id);
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    discount = 0;
    appliedPromoCode = "";
    saveCart();
    renderCart();
}

function getSubtotal() {
    return cart.reduce((sum, item) => {
        const product = products.find(product => product.id === item.id);
        return product ? sum + product.price * item.qty : sum;
    }, 0);
}

function updateDiscount() {
    const subtotal = getSubtotal();

    if (appliedPromoCode === "pizza10" && subtotal > 0) {
        discount = Math.round(subtotal * 0.1);
    } else {
        discount = 0;
    }
}

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const subtotalElement = document.getElementById("subtotal");
    const discountElement = document.getElementById("discount");
    const totalElement = document.getElementById("total");

    if (!cartItems || !subtotalElement || !discountElement || !totalElement) {
        return;
    }

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty-cart">Coșul este gol. Alege ceva bun din meniu.</p>`;
    }

    cart.forEach(item => {
        const product = products.find(product => product.id === item.id);

        if (!product) {
            return;
        }

        const row = document.createElement("div");
        row.className = "cart-item";

        row.innerHTML = `
            <img src="${product.image}" alt="${product.name}">

            <div>
                <h3>${product.name}</h3>
                <p>${formatPrice(product.price)} x ${item.qty}</p>
            </div>

            <div class="qty">
                <button type="button" onclick="changeQty(${item.id}, -1)">-</button>
                <span>${item.qty}</span>
                <button type="button" onclick="changeQty(${item.id}, 1)">+</button>
            </div>

            <button class="remove-btn" type="button" onclick="removeFromCart(${item.id})">×</button>
        `;

        cartItems.appendChild(row);
    });

    updateDiscount();

    const subtotal = getSubtotal();
    const total = Math.max(subtotal - discount, 0);

    subtotalElement.textContent = formatPrice(subtotal);
    discountElement.textContent = discount > 0 ? "- " + formatPrice(discount) : formatPrice(0);
    totalElement.textContent = formatPrice(total);

    updateCartCount();
}

function applyPromoCode() {
    const promoInput = document.getElementById("promoCode");
    const code = promoInput.value.trim().toLowerCase();

    if (!code) {
        appliedPromoCode = "";
        discount = 0;
        renderCart();
        return;
    }

    if (code === "pizza10") {
        appliedPromoCode = code;
        alert("Cod promoțional aplicat: reducere 10%.");
    } else {
        appliedPromoCode = "";
        alert("Cod promoțional invalid!");
    }

    renderCart();
}

document.querySelectorAll("[data-page]").forEach(element => {
    element.addEventListener("click", event => {
        event.preventDefault();
        showPage(element.dataset.page);
    });
});

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        renderProducts("productsGrid", button.dataset.filter);
    });
});

const detailButton = document.querySelector(".add-cart-detail");
if (detailButton) {
    detailButton.addEventListener("click", () => addToCart(1));
}

document.querySelectorAll(".option").forEach(button => {
    button.addEventListener("click", () => {
        const title = button.previousElementSibling && button.previousElementSibling.tagName === "H3"
            ? button.previousElementSibling
            : null;

        const group = button.parentElement.querySelectorAll(".option");

        group.forEach(item => {
            const sameGroup = title
                ? item.previousElementSibling === title || item.parentElement === button.parentElement
                : true;

            if (sameGroup) {
                item.classList.remove("active");
            }
        });

        button.classList.add("active");
    });
});

const promoButton = document.getElementById("applyPromo");
if (promoButton) {
    promoButton.addEventListener("click", applyPromoCode);
}

const sendOrderButton = document.querySelector(".send-order");
if (sendOrderButton) {
    sendOrderButton.addEventListener("click", () => {
        const fields = document.querySelectorAll(".customer-fields input");
        const name = fields[0] ? fields[0].value.trim() : "";
        const phone = fields[1] ? fields[1].value.trim() : "";
        const address = fields[2] ? fields[2].value.trim() : "";

        if (cart.length === 0) {
            alert("Coșul este gol. Adaugă produse înainte de a trimite comanda.");
            showPage("products");
            return;
        }

        if (!name || !phone || !address) {
            alert("Completează numele, telefonul și adresa.");
            return;
        }

        alert("Comanda a fost trimisă! Te vom contacta pentru confirmare.");
        clearCart();
        showPage("home");
    });
}

const loginButton = document.querySelector("#login .main-btn");
if (loginButton) {
    loginButton.addEventListener("click", () => {
        alert("Conectarea a fost simulată pentru proiect.");
    });
}

const registerButton = document.querySelector("#register .main-btn");
if (registerButton) {
    registerButton.addEventListener("click", () => {
        alert("Contul a fost creat pentru proiect.");
    });
}

const payButton = document.querySelector("#payment .main-btn");
if (payButton) {
    payButton.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Coșul este gol.");
            showPage("products");
            return;
        }

        alert("Plata a fost înregistrată pentru proiect.");
        clearCart();
        showPage("home");
    });
}

renderProducts("productsGrid");
renderProducts("pizzaGrid", "pizza");
renderProducts("saladsGrid", "salads");
renderProducts("drinksGrid", "drinks");
renderCart();