
// =====================================
// MYSTORE - PROFESSIONAL E-COMMERCE
// COMPLETE JAVASCRIPT
// =====================================

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("mystore-cart")) || [];
    if (!Array.isArray(cart)) cart = [];
} catch (error) {
    cart = [];
}

let products = [];

async function loadProducts() {
    try {
        const response = await fetch("http://localhost:5000/api/products");
        const data = await response.json();

        products = data.map(product => ({
            ...product,
            id: product._id
        }));

        displayProducts();
    } catch (error) {
        console.log("Products Loading Error:", error);
    }
}

loadProducts();
// SAVE CART

function saveCart() {
    localStorage.setItem("mystore-cart", JSON.stringify(cart));
}

// INITIALIZE WEBSITE

document.addEventListener("DOMContentLoaded", function () {
    displayProducts();
    displayCart();
    setupSearchFilters();

    const checkoutForm = document.getElementById("checkout-form");

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", placeOrder);
    }
});

// DISPLAY PRODUCTS

function displayProducts(filteredProducts = products) {
    const productList = document.getElementById("product-list");
    const noProducts = document.getElementById("no-products");
    const productCount = document.getElementById("product-count");

    if (!productList) {
        console.error("Product list not found!");
        return;
    }

    productList.innerHTML = "";

    if (productCount) {
        productCount.textContent = `Showing ${filteredProducts.length} Products`;
    }

    if (filteredProducts.length === 0) {
        if (noProducts) {
            noProducts.style.display = "block";
        }
        return;
    }

    if (noProducts) {
        noProducts.style.display = "none";
    }

    filteredProducts.forEach(function (product) {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}"
                 alt="${product.name}"
                 onerror="this.onerror=null;this.src='https://placehold.co/400x400/19192b/ffffff?text=Product';">

            <h3>${product.name}</h3>

            <p>Price: ₹${product.price.toLocaleString("en-IN")}</p>

            <button class="add-btn">Add to Cart</button>

            <button class="view-btn">View Details</button>
        `;

        card.querySelector(".add-btn").addEventListener("click", function () {
            addToCart(product.id);
        });

        card.querySelector(".view-btn").addEventListener("click", function () {
            showProductDetails(product.id);
        });

        productList.appendChild(card);
    });
}

// ADD TO CART

async function addToCart(id, quantity = 1) {
    const token = localStorage.getItem("mystore-token");

    if (!token) {
        alert("Please login first!");
        showSection("auth");
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                productId: id,
                quantity: quantity
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not add product to cart.");
            return;
        }

        alert("Product added to cart successfully!");

        await loadCart();

    } catch (error) {
        console.error("Add to Cart Error:", error);
        alert("Server connection failed!");
    }
}

    // LOAD CART FROM BACKEND

async function loadCart() {
    const token = localStorage.getItem("mystore-token");

    if (!token) {
        cart = [];
        displayCart();
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/cart", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            console.log(data.message);
            return;
        }

        cart = (data.items || []).map(item => ({
            ...item.product,
            id: item.product._id,
            quantity: item.quantity
        }));

        displayCart();

    } catch (error) {
        console.error("Load Cart Error:", error);
    }
}

// DISPLAY CART

function displayCart() {
    const cartItems = document.getElementById("cart-items");
    const totalPrice = document.getElementById("total-price");

    if (!cartItems) return;

    cartItems.innerHTML = "";

    let total = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty!</p>";
    }

    cart.forEach(function (item) {
        const subtotal = item.price * item.quantity;

        total += subtotal;
        totalQuantity += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        div.innerHTML = `
            <h3>${item.name}</h3>
            <p>Price: ₹${item.price.toLocaleString("en-IN")}</p>
            <p>Subtotal: ₹${subtotal.toLocaleString("en-IN")}</p>
            <p>Quantity: ${item.quantity}</p>
            <button class="minus-btn">-</button>
            <button class="plus-btn">+</button>
            <button class="remove-btn">Remove</button>
        `;

        div.querySelector(".plus-btn").addEventListener("click", async function () {
            await updateCartQuantity(item.id, item.quantity + 1);
        });

        div.querySelector(".minus-btn").addEventListener("click", async function () {
            if (item.quantity > 1) {
                await updateCartQuantity(item.id, item.quantity - 1);
            } else {
                await removeCartItem(item.id);
            }
        });

        div.querySelector(".remove-btn").addEventListener("click", async function () {
            await removeCartItem(item.id);
        });

        cartItems.appendChild(div);
    });

    if (totalPrice) {
        totalPrice.textContent = total.toLocaleString("en-IN");
    }

    const cartCount = document.getElementById("cart-count");

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }
}

    // UPDATE CART QUANTITY

async function updateCartQuantity(productId, quantity) {
    const token = localStorage.getItem("mystore-token");

    try {
        const response = await fetch(
            `http://localhost:5000/api/cart/update/${productId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({ quantity })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Quantity update failed");
            return;
        }

        await loadCart();

    } catch (error) {
        console.error("Quantity Update Error:", error);
        alert("Server connection failed!");
    }
}

    // REMOVE CART ITEM

async function removeCartItem(productId) {
    const token = localStorage.getItem("mystore-token");

    try {
        const response = await fetch(
            `http://localhost:5000/api/cart/remove/${productId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Product removal failed");
            return;
        }

        await loadCart();

    } catch (error) {
        console.error("Remove Cart Error:", error);
        alert("Server connection failed!");
    }
}

    // CLEAR CART

async function clearCart() {
    const token = localStorage.getItem("mystore-token");

    if (!token) {
        alert("Please login first!");
        return;
    }

    if (!confirm("Are you sure you want to clear your cart?")) {
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/cart/clear", {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not clear cart.");
            return;
        }

        await loadCart();
        alert("Cart cleared successfully!");

    } catch (error) {
        console.error("Clear Cart Error:", error);
        alert("Server connection failed!");
    }
}

// PRODUCT DETAILS

function showProductDetails(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    const detailImage = document.getElementById("detail-image");
    const detailName = document.getElementById("detail-name");
    const detailPrice = document.getElementById("detail-price");
    const detailDescription = document.getElementById("detail-description");
    const detailQuantity = document.getElementById("detail-quantity");

    const details = document.getElementById("product-details");
    const productsSection = document.getElementById("products");

    if (!detailImage || !detailName || !detailPrice ||
        !detailDescription || !detailQuantity || !details) {
        alert("Product details section not found in HTML!");
        return;
    }

    detailImage.src = product.image;

    detailImage.onerror = function () {
        this.onerror = null;
        this.src = "https://placehold.co/400x400/19192b/ffffff?text=Product";
    };

    detailName.textContent = product.name;
    detailPrice.textContent = "₹" + product.price.toLocaleString("en-IN");
    detailDescription.textContent = product.description;
    detailQuantity.value = 1;

    details.style.display = "block";

    if (productsSection) {
        productsSection.style.display = "none";
    }

    const detailAddButton = document.getElementById("detail-add-btn");

    if (detailAddButton) {
        detailAddButton.onclick = function () {
            const quantity = Number(detailQuantity.value);

            if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
                alert("Please select quantity between 1 and 10");
                return;
            }

            addToCart(product.id, quantity);
            alert("Product added to cart successfully!");
        };
    }

    details.scrollIntoView({
        behavior: "smooth"
    });
}

// BACK TO PRODUCTS

function backToProducts() {
    const details = document.getElementById("product-details");
    const productsSection = document.getElementById("products");

    if (details) {
        details.style.display = "none";
    }

    if (productsSection) {
        productsSection.style.display = "block";

        productsSection.scrollIntoView({
            behavior: "smooth"
        });
    }
}

// GO TO CHECKOUT

function goToCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const checkoutItems = document.getElementById("checkout-items");
    const checkoutTotal = document.getElementById("checkout-total");
    const checkoutSection = document.getElementById("checkout");

    if (!checkoutItems || !checkoutTotal || !checkoutSection) {
        alert("Checkout section not found in HTML!");
        return;
    }

    checkoutItems.innerHTML = "";

    let total = 0;

    cart.forEach(function (item) {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        const p = document.createElement("p");

        p.textContent =
            `${item.name} × ${item.quantity} = ₹${subtotal.toLocaleString("en-IN")}`;

        checkoutItems.appendChild(p);
    });

    checkoutTotal.textContent = total.toLocaleString("en-IN");

    showSection("checkout");
}


async function placeOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const token = localStorage.getItem("mystore-token");
    const customerName = document.getElementById("customer-name");
    const orderMessage = document.getElementById("order-message");

    if (!token) {
        alert("Please login before placing an order!");
        showSection("auth");
        return;
    }

    if (!customerName || !customerName.value.trim()) {
        alert("Please enter your name!");
        return;
    }

    const orderItems = cart.map(item => ({
        productId: item._id || item.id,
        quantity: item.quantity
    }));

    try {
        const response = await fetch("http://localhost:5000/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                items: orderItems,
                customerName: customerName.value.trim()
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Order failed!");
            return;
        }

        if (orderMessage) {
            orderMessage.textContent =
                "Thank you " + customerName.value.trim() +
                "! Your order has been saved successfully.";
        }

        await fetch("http://localhost:5000/api/cart/clear", {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + localStorage.getItem("mystore-token")
            }
        });

        cart = [];
        saveCart();
        displayCart();

        document.getElementById("checkout-items").innerHTML = "";
        document.getElementById("checkout-total").textContent = "0";

        event.target.reset();

        alert("Order placed successfully!");
    } catch (error) {
        console.error("Order Error:", error);
        alert("Could not connect to server. Please try again.");
    }
}


// SEARCH, CATEGORY FILTER AND SORTING

function setupSearchFilters() {
    const searchInput = document.getElementById("search-input");
    const searchButton = document.getElementById("search-btn");
    const categoryFilter = document.getElementById("category-filter");
    const sortFilter = document.getElementById("sort-filter");
    const resetButton = document.getElementById("reset-search");

    if (!searchInput || !categoryFilter || !sortFilter) {
        console.warn("Search or filter elements were not found. Check the IDs in index.html.");
        return;
    }

    function applyFilters() {
        const searchText = searchInput.value.trim().toLowerCase();
        const selectedCategory = categoryFilter.value;
        const selectedSort = sortFilter.value;

        let filteredProducts = products.filter(function (product) {
            const matchesName = product.name.toLowerCase().includes(searchText);

            const matchesCategory =
                selectedCategory === "all" ||
                product.category === selectedCategory;

            return matchesName && matchesCategory;
        });

        if (selectedSort === "low-high") {
            filteredProducts.sort((a, b) => a.price - b.price);
        } else if (selectedSort === "high-low") {
            filteredProducts.sort((a, b) => b.price - a.price);
        } else if (selectedSort === "name") {
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
        }

        displayProducts(filteredProducts);
    }

    searchInput.addEventListener("input", applyFilters);

    if (searchButton) {
        searchButton.addEventListener("click", applyFilters);
    }

    categoryFilter.addEventListener("change", applyFilters);
    sortFilter.addEventListener("change", applyFilters);

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            applyFilters();
        }
    });

    if (resetButton) {
        resetButton.addEventListener("click", function () {
            searchInput.value = "";
            categoryFilter.value = "all";
            sortFilter.value = "default";
            applyFilters();
        });
    }
}


    // USER REGISTRATION
document.getElementById("register-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    try {
        const response = await fetch("http://localhost:5000/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        document.getElementById("auth-message").textContent = data.message;
    } catch (error) {
        document.getElementById("auth-message").textContent = "Server connection failed!";
    }
});


// USER LOGIN
document.getElementById("login-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    try {
        const response = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("mystore-token", data.token);
            localStorage.setItem("mystore-user", JSON.stringify(data.user));
            await loadCart();
            updateNavbar();
            document.getElementById("auth-message").textContent = "Login successful! Welcome " + data.user.name;
        } else {
            document.getElementById("auth-message").textContent = data.message;
        }
    } catch (error) {
        document.getElementById("auth-message").textContent = "Server connection failed!";
    }
});

    function logoutUser() {
        localStorage.removeItem("mystore-token");
        localStorage.removeItem("mystore-user");

        updateNavbar();
        updateProfile();

        document.getElementById("auth-message").textContent =
            "You have logged out successfully!";
    }
// UPDATE NAVBAR AFTER LOGIN

function updateNavbar() {
    const token = localStorage.getItem("mystore-token");
    const userData = JSON.parse(localStorage.getItem("mystore-user") || "null");

    const loginNav = document.getElementById("login-nav");
    const userNav = document.getElementById("user-nav");
    const welcomeUser = document.getElementById("welcome-user");

    if (token && userData) {
        loginNav.style.display = "none";
        userNav.style.display = "block";
        welcomeUser.textContent = "📦 Order History";
    } else {
        loginNav.style.display = "inline-block";
        userNav.style.display = "none";
    }
}

updateNavbar();
updateProfile();

function updateProfile() {
    const userData = JSON.parse(
        localStorage.getItem("mystore-user") || "null"
    );

    if (userData) {
        document.getElementById("profile-name").textContent =
            "Name: " + userData.name;

        document.getElementById("profile-email").textContent =
            "Email: " + userData.email;
    } else {
        document.getElementById("profile-name").textContent = "Name: Guest";
        document.getElementById("profile-email").textContent =
            "Email: Not Logged In";
    }
}

updateProfile();

// EDIT PROFILE - MONGODB

async function editProfile() {
    const userData = JSON.parse(
        localStorage.getItem("mystore-user") || "null"
    );

    const token = localStorage.getItem("mystore-token");

    if (!token || !userData) {
        alert("Please Login First!");
        return;
    }

    const newName = prompt("Enter your new name:", userData.name);
    if (newName === null || !newName.trim()) return;

    const newEmail = prompt("Enter your new email:", userData.email);
    if (newEmail === null || !newEmail.trim()) return;

    try {
        const response = await fetch(
            "http://localhost:5000/api/users/profile",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    name: newName.trim(),
                    email: newEmail.trim()
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Update failed!");
            return;
        }

        localStorage.setItem(
            "mystore-user",
            JSON.stringify(data.user)
        );

        updateProfile();
        updateNavbar();

        alert("Profile updated successfully!");

    } catch (error) {
        alert("Server connection failed!");
    }
}

// =====================================
// SINGLE SECTION NAVIGATION
// =====================================

const storeSections = [
    "home",
    "products",
    "cart",
    "checkout",
    "auth",
    "profile"
];

function showSection(sectionId) {

    if (!storeSections.includes(sectionId)) return;

    // Hide all sections
    storeSections.forEach(function (id) {
        const section = document.getElementById(id);

        if (section) {
            section.style.display =
                id === sectionId ? "block" : "none";
        }
    });

    // Hide product details
    const details = document.getElementById("product-details");

    if (details) {
        details.style.display = "none";
    }

    // Update active navigation
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + sectionId
        );
    });

    // Refresh section data
    if (sectionId === "profile") {
        updateProfile();
    }

    if (sectionId === "profile") loadMyOrders();

    if (sectionId === "cart") loadCart();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Navigation Click
document.addEventListener("DOMContentLoaded", function () {

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {

        link.addEventListener("click", function (event) {

            const sectionId = this.getAttribute("href").substring(1);

            if (storeSections.includes(sectionId)) {

                event.preventDefault();

                showSection(sectionId);

                history.replaceState(
                    null,
                    "",
                    "#" + sectionId
                );
            }
        });
    });

    // Default Home Section
    showSection("home");

});

// Load My Orders
async function loadMyOrders() {
    const ordersList = document.getElementById("my-orders-list");
    const token = localStorage.getItem("mystore-token");

    if (!token) {
        ordersList.textContent = "Please login to view your orders.";
        return;
    }

    ordersList.textContent = "Loading your orders...";

    try {
        const response = await fetch("http://localhost:5000/api/orders/my-orders", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            ordersList.textContent = data.message || "Could not load orders.";
            return;
        }

        if (data.orders.length === 0) {
            ordersList.textContent = "You have not placed any orders yet.";
            return;
        }

        ordersList.innerHTML = "";

        data.orders.forEach(order => {
            const orderDiv = document.createElement("div");
            orderDiv.className = "order-card";

            const heading = document.createElement("h4");
            heading.textContent = "Order Total: ₹" + order.totalAmount;

            const status = document.createElement("p");
            status.textContent = "Status: " + order.status;

            const date = document.createElement("p");
            date.textContent = "Date: " + new Date(order.createdAt).toLocaleDateString();

            const items = document.createElement("p");
            items.textContent = "Products: " +
                order.items.map(item => item.name + " x " + item.quantity).join(", ");

            orderDiv.append(heading, status, date, items);
            ordersList.appendChild(orderDiv);
        });

    } catch (error) {
        console.error("Orders Loading Error:", error);
        ordersList.textContent = "Could not connect to server.";
    }
}

// CHANGE PASSWORD

async function changePassword() {
    const token = localStorage.getItem("mystore-token");

    const currentPassword =
        document.getElementById("current-password").value;

    const newPassword =
        document.getElementById("new-password").value;

    if (!currentPassword || !newPassword) {
        alert("Please fill all fields!");
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/change-password",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Password change failed");
            return;
        }

        alert("Password changed successfully!");

        document.getElementById("current-password").value = "";
        document.getElementById("new-password").value = "";

    } catch (error) {
        console.error("Change Password Error:", error);
        alert("Server connection failed!");
    }
}