class AdminDashboard {
    constructor() {
        this.init();
    }

    async init() {
        await this.checkAdminAccess();
        this.setupEventListeners();
        this.loadDashboardData();
        this.setupTabNavigation();
    }

    async checkAdminAccess() {
        if (!window.auth.isLoggedIn()) {
            window.location.href = '/auth/login.html';
            return;
        }

        if (!window.auth.isAdmin()) {
            alert('Access denied. Admin privileges required.');
            window.location.href = '/';
            return;
        }
    }

    setupEventListeners() {
        // Add restaurant button
        document.getElementById('add-restaurant-btn')?.addEventListener('click', () => {
            this.showRestaurantModal();
        });

        // Restaurant form submission
        document.getElementById('restaurant-form')?.addEventListener('submit', (e) => {
            this.handleRestaurantSubmit(e);
        });

        // Add menu item button
        document.getElementById('add-menu-item-btn')?.addEventListener('click', () => {
            this.showMenuItemModal();
        });
    }

    setupTabNavigation() {
        const sidebarLinks = document.querySelectorAll('.sidebar-link');
        sidebarLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.showTab(targetId);
            });
        });
    }

    showTab(tabId) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Show selected tab
        document.getElementById(tabId).classList.add('active');

        // Update sidebar active state
        document.querySelectorAll('.sidebar-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[href="#${tabId}"]`).classList.add('active');

        // Load tab-specific data
        this.loadTabData(tabId);
    }

    async loadDashboardData() {
        try {
            const response = await fetch('/admin/dashboard');
            if (response.ok) {
                const data = await response.json();
                this.updateDashboardStats(data);
            }
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    }

    updateDashboardStats(data) {
        document.getElementById('total-orders').textContent = data.totalOrders;
        document.getElementById('total-revenue').textContent = `$${data.totalRevenue.toFixed(2)}`;
        document.getElementById('total-restaurants').textContent = data.totalRestaurants;

        this.displayRecentOrders(data.recentOrders);
    }

    displayRecentOrders(orders) {
        const container = document.getElementById('recent-orders-list');
        if (!container) return;

        container.innerHTML = orders.map(order => `
            <div class="order-item">
                <div>
                    <strong>Order #${order._id.substring(0, 8)}</strong>
                    <br>Customer: ${order.user?.name || 'N/A'}
                    <br>Restaurant: ${order.restaurant?.name || 'N/A'}
                </div>
                <div>
                    <strong>$${order.totalAmount.toFixed(2)}</strong>
                    <br>Status: ${order.status}
                    <br>${new Date(order.createdAt).toLocaleDateString()}
                </div>
            </div>
        `).join('');
    }

    async loadTabData(tabId) {
        switch (tabId) {
            case 'restaurants':
                await this.loadRestaurants();
                break;
            case 'menu-items':
                await this.loadMenuItems();
                break;
            case 'orders':
                await this.loadOrders();
                break;
        }
    }

    async loadRestaurants() {
        try {
            const response = await fetch('/api/restaurants');
            const restaurants = await response.json();
            this.displayRestaurants(restaurants);
        } catch (error) {
            console.error('Failed to load restaurants:', error);
        }
    }

    displayRestaurants(restaurants) {
        const container = document.getElementById('restaurants-list');
        if (!container) return;

        container.innerHTML = restaurants.map(restaurant => `
            <div class="restaurant-card">
                <h3>${restaurant.name}</h3>
                <p>${restaurant.description}</p>
                <p>Address: ${restaurant.address}</p>
                <p>Phone: ${restaurant.phone}</p>
                <button class="btn btn-outline" onclick="admin.editRestaurant('${restaurant._id}')">Edit</button>
            </div>
        `).join('');
    }

    showRestaurantModal() {
        document.getElementById('restaurant-modal').style.display = 'block';
    }

    async handleRestaurantSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const restaurantData = Object.fromEntries(formData);

        try {
            const response = await fetch('/admin/restaurants', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(restaurantData)
            });

            if (response.ok) {
                alert('Restaurant added successfully!');
                closeModal('restaurant-modal');
                e.target.reset();
                await this.loadRestaurants();
            } else {
                alert('Failed to add restaurant');
            }
        } catch (error) {
            alert('Error adding restaurant: ' + error.message);
        }
    }

    // Placeholder methods for other functionality
    showMenuItemModal() {
        alert('Menu item modal would open here');
    }

    async loadMenuItems() {
        // Implementation for loading menu items
    }

    async loadOrders() {
        // Implementation for loading orders
    }

    editRestaurant(restaurantId) {
        alert(`Edit restaurant ${restaurantId} - functionality to be implemented`);
    }
}

// Modal functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Initialize admin dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.admin = new AdminDashboard();
});