class FoodOrderingApp {
    constructor() {
        this.cart = [];
        this.init();
    }

    async init() {
        await this.loadCart();
        this.setupEventListeners();
        this.loadRestaurants();
        this.loadMenuItems();
    }

    async loadCart() {
        try {
            const response = await fetch('/cart');
            if (response.ok) {
                const cartData = await response.json();
                this.cart = cartData.items;
                this.updateCartCount();
            }
        } catch (error) {
            console.error('Failed to load cart:', error);
        }
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('search-btn')?.addEventListener('click', () => {
            this.handleSearch();
        });

        document.getElementById('search-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });

        // Category and restaurant filters
        document.getElementById('category-filter')?.addEventListener('change', () => {
            this.filterMenuItems();
        });

        document.getElementById('restaurant-filter')?.addEventListener('change', () => {
            this.filterMenuItems();
        });
    }

    async loadRestaurants() {
        try {
            const response = await fetch('/api/restaurants');
            const restaurants = await response.json();
            this.displayRestaurants(restaurants);
            this.populateRestaurantFilter(restaurants);
        } catch (error) {
            console.error('Failed to load restaurants:', error);
        }
    }

    async loadMenuItems() {
        try {
            const response = await fetch('/api/restaurants');
            const restaurants = await response.json();
            
            let allMenuItems = [];
            for (const restaurant of restaurants) {
                const menuResponse = await fetch(`/api/restaurants/${restaurant._id}/menu`);
                const menuItems = await menuResponse.json();
                allMenuItems = allMenuItems.concat(menuItems);
            }
            
            this.displayMenuItems(allMenuItems);
        } catch (error) {
            console.error('Failed to load menu items:', error);
        }
    }

    displayRestaurants(restaurants) {
        const container = document.getElementById('restaurants-list');
        if (!container) return;

        container.innerHTML = restaurants.map(restaurant => `
            <div class="restaurant-card" onclick="window.location.href='/menu.html?restaurant=${restaurant._id}'">
                <img src="${restaurant.image || '/images/restaurant-placeholder.jpg'}" 
                     alt="${restaurant.name}" class="restaurant-image">
                <div class="restaurant-info">
                    <h3>${restaurant.name}</h3>
                    <p>${restaurant.description}</p>
                    <p>⭐ ${restaurant.rating || 'No ratings yet'}</p>
                    <p>🕒 ${restaurant.openingHours?.open} - ${restaurant.openingHours?.close}</p>
                </div>
            </div>
        `).join('');
    }

    displayMenuItems(menuItems) {
        const container = document.getElementById('menu-items');
        if (!container) return;

        container.innerHTML = menuItems.map(item => `
            <div class="menu-item">
                <img src="${item.image || '/images/food-placeholder.jpg'}" 
                     alt="${item.name}" class="menu-item-image">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="price">$${item.price.toFixed(2)}</div>
                <button class="btn btn-primary" onclick="app.addToCart('${item._id}', '${item.name}', ${item.price})">
                    Add to Cart
                </button>
            </div>
        `).join('');
    }

    populateRestaurantFilter(restaurants) {
        const filter = document.getElementById('restaurant-filter');
        if (!filter) return;

        filter.innerHTML = '<option value="">All Restaurants</option>' +
            restaurants.map(restaurant => 
                `<option value="${restaurant._id}">${restaurant.name}</option>`
            ).join('');
    }

    async addToCart(menuItemId, name, price) {
        if (!window.auth.isLoggedIn()) {
            alert('Please login to add items to cart');
            window.location.href = '/auth/login.html';
            return;
        }

        try {
            const response = await fetch('/cart/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    menuItemId,
                    name,
                    price,
                    quantity: 1
                })
            });

            if (response.ok) {
                const cartData = await response.json();
                this.cart = cartData.items;
                this.updateCartCount();
                alert('Item added to cart!');
            }
        } catch (error) {
            console.error('Failed to add item to cart:', error);
        }
    }

    updateCartCount() {
        const countElement = document.getElementById('cart-count');
        if (countElement) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            countElement.textContent = totalItems;
        }
    }

    handleSearch() {
        const query = document.getElementById('search-input').value;
        if (query.trim()) {
            window.location.href = `/menu.html?search=${encodeURIComponent(query)}`;
        }
    }

    filterMenuItems() {
        // Implementation for filtering menu items
        console.log('Filtering menu items...');
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FoodOrderingApp();
});