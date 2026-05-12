(function () {
    var CART_KEY = "luxestore_cart";
    var MAX_ITEM_QTY = 10;

    function parseCart() {
        try {
            var raw = localStorage.getItem(CART_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function formatPrice(value) {
        return "$" + Number(value).toFixed(0);
    }

    function getCartCount() {
        return parseCart().reduce(function (sum, item) {
            return sum + (item.qty || 1);
        }, 0);
    }

    function cartToast(text, isError) {
        var t = document.getElementById("cartToastContainer");
        if (!t) {
            t = document.createElement("div");
            t.id = "cartToastContainer";
            t.className = "toast";
            document.body.appendChild(t);
        }
        t.textContent = text;
        t.className = "toast show" + (isError ? " error" : "");
        setTimeout(function () { t.className = "toast"; }, 3000);
    }

    function updateCartCount() {
        var count = getCartCount();
        var counter = document.getElementById("cartCount");
        if (counter) {
            counter.textContent = count;
        }
    }

    function renderCart() {
        var container = document.getElementById("cartItems");
        var total = document.getElementById("cartTotal");
        if (!container || !total) {
            return;
        }

        var items = parseCart();
        if (items.length === 0) {
            container.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
            total.textContent = "$0";
            return;
        }

        var sum = 0;
        container.innerHTML = items.map(function (item, index) {
            var priceValue = Number(String(item.price).replace(/[^0-9.-]+/g, "")) || 0;
            var qty = item.qty || 1;
            sum += priceValue * qty;
            return '<div class="cart-item">' +
                '<div>' +
                '<p class="cart-item-title">' + item.title + '</p>' +
                '<p class="cart-item-meta">' + item.cat.toUpperCase() + ' · ' + item.price + '</p>' +
                '<div class="cart-item-qty">' +
                '<button class="cart-qty-btn" onclick="changeQuantity(' + index + ', -1)">-</button>' +
                '<span>' + qty + '</span>' +
                '<button class="cart-qty-btn"' + (qty >= MAX_ITEM_QTY ? ' disabled' : '') + ' onclick="changeQuantity(' + index + ', 1)">+</button>' +
                '</div>' +
                '</div>' +
                '<button class="cart-item-remove" onclick="removeFromCart(' + index + ')">Remove</button>' +
                '</div>';
        }).join("");
        total.textContent = formatPrice(sum);
    }

    function toggleCart() {
        var overlay = document.getElementById("cartOverlay");
        if (!overlay) return;
        overlay.classList.toggle("hidden");
        if (!overlay.classList.contains("hidden")) {
            renderCart();
        }
    }

    function clearCart() {
        saveCart([]);
        updateCartCount();
        renderCart();
        cartToast("Cart cleared.");
    }

    function addToCart(item) {
        if (!item || !item.id) {
            cartToast("Unable to add item to cart.", true);
            return;
        }
        var cart = parseCart();
        var existing = cart.find(function (entry) {
            return entry.id === item.id;
        });
        if (existing) {
            var currentQty = existing.qty || 1;
            if (currentQty >= MAX_ITEM_QTY) {
                cartToast("Maximum quantity is " + MAX_ITEM_QTY + ".", true);
                return;
            }
            existing.qty = currentQty + 1;
        } else {
            var newItem = Object.assign({}, item, { qty: 1 });
            cart.push(newItem);
        }
        saveCart(cart);
        updateCartCount();
        renderCart();
        cartToast(item.title + " added to cart.");
    }

    function removeFromCart(index) {
        var cart = parseCart();
        if (index < 0 || index >= cart.length) return;
        var removed = cart.splice(index, 1)[0];
        saveCart(cart);
        updateCartCount();
        renderCart();
        cartToast(removed.title + " removed from cart.");
    }

    function changeQuantity(index, delta) {
        var cart = parseCart();
        if (index < 0 || index >= cart.length) return;
        var item = cart[index];
        var qty = (item.qty || 1) + delta;
        if (qty < 1) {
            removeFromCart(index);
            return;
        }
        if (qty > MAX_ITEM_QTY) {
            cartToast("Maximum quantity is " + MAX_ITEM_QTY + ".", true);
            return;
        }
        item.qty = qty;
        saveCart(cart);
        updateCartCount();
        renderCart();
    }

    window.toggleCart = toggleCart;
    window.addToCart = addToCart;
    window.removeFromCart = removeFromCart;
    window.changeQuantity = changeQuantity;
    window.clearCart = clearCart;

    document.addEventListener("DOMContentLoaded", function () {
        updateCartCount();
        renderCart();
    });
})();
