class Cart {
    constructor() {
        this.cartItems = [];
        this.init();
    }

    async init() {
        await this.loadCart();
        this.setupEventListeners();
        this.displayCartItems();
    }

    async loadCart() {
        try {
            const response = await fetch('/cart');
            if (response.ok) {
                const cartData = await response.json();
                this.cartItems = cartData.items;
                this.updateCartUI();
            }
        } catch (error) {
            console.error('Failed to load cart:', error);
        }
    }

    setupEventListeners() {
        // Checkout button
        document.getElementById('checkout-btn')?.addEventListener('click', () => {
            this.showCheckoutForm();
        });

        // Delivery form submission
        document.getElementById('delivery-form')?.addEventListener('submit', (e) => {
            this.handleOrderSubmission(e);
        });
    }

    displayCartItems() {
        const cartItemsContainer = document.getElementById('cart-items');
        const emptyCart = document.getElementById('cart-empty');
        const cartTotal = document.getElementById('cart-total');

        if (this.cartItems.length === 0) {
            emptyCart.style.display = 'block';
            cartItemsContainer.innerHTML = '';
            cartTotal.style.display = 'none';
            return;
        }

        emptyCart.style.display = 'none';
        cartTotal.style.display = 'block';

        cartItemsContainer.innerHTML = this.cartItems.map(item => `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} each</p>
                </div>
                <div class="item-controls">
                    <button class="btn btn-outline" onclick="cart.updateQuantity('${item.menuItemId}', ${item.quantity - 1})">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="btn btn-outline" onclick="cart.updateQuantity('${item.menuItemId}', ${item.quantity + 1})">+</button>
                    <button class="btn btn-danger" onclick="cart.removeItem('${item.menuItemId}')">Remove</button>
                </div>
                <div class="item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `).join('');

        this.updateTotalAmount();
    }

    async updateQuantity(menuItemId, newQuantity) {
        if (newQuantity < 1) {
            this.removeItem(menuItemId);
            return;
        }

        try {
            const response = await fetch(`/cart/update/${menuItemId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity: newQuantity })
            });

            if (response.ok) {
                const cartData = await response.json();
                this.cartItems = cartData.items;
                this.displayCartItems();
                this.updateCartCount();
            }
        } catch (error) {
            console.error('Failed to update quantity:', error);
        }
    }

    async removeItem(menuItemId) {
        try {
            const response = await fetch(`/cart/remove/${menuItemId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                const cartData = await response.json();
                this.cartItems = cartData.items;
                this.displayCartItems();
                this.updateCartCount();
            }
        } catch (error) {
            console.error('Failed to remove item:', error);
        }
    }

    updateTotalAmount() {
        const total = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.getElementById('total-amount').textContent = total.toFixed(2);
    }

    updateCartCount() {
        const totalItems = this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const countElement = document.getElementById('cart-count');
        if (countElement) {
            countElement.textContent = totalItems;
        }
    }

    showCheckoutForm() {
        if (!window.auth.isLoggedIn()) {
            alert('Please login to proceed with checkout');
            window.location.href = '/auth/login.html';
            return;
        }

        document.getElementById('checkout-form').style.display = 'block';
        document.getElementById('cart-total').style.display = 'none';
    }

    async handleOrderSubmission(e) {
        e.preventDefault();
        
        if (!window.auth.isLoggedIn()) {
            alert('Please login to place an order');
            return;
        }

        const formData = new FormData(e.target);
        const deliveryInfo = Object.fromEntries(formData);

        try {
            // For simplicity, using the first restaurant from cart
            const restaurantId = this.cartItems[0]?.restaurantId || 'default-restaurant-id';

            const response = await fetch('/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    restaurantId: restaurantId,
                    deliveryAddress: deliveryInfo.deliveryAddress,
                    specialInstructions: deliveryInfo.specialInstructions
                })
            });

            if (response.ok) {
                const result = await response.json();
                alert('Order placed successfully!');
                window.location.href = '/';
            } else {
                const error = await response.json();
                alert('Order failed: ' + error.message);
            }
        } catch (error) {
            alert('Order failed: ' + error.message);
        }
    }

    updateCartUI() {
        this.displayCartItems();
        this.updateCartCount();
    }
}

// Initialize cart when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cart = new Cart();
});