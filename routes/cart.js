const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get cart from session
router.get('/', (req, res) => {
    const cart = req.session.cart || { items: [], total: 0 };
    res.json(cart);
});

// Add item to cart
router.post('/add', (req, res) => {
    const { menuItemId, quantity, price, name } = req.body;
    
    if (!req.session.cart) {
        req.session.cart = { items: [], total: 0 };
    }

    const existingItem = req.session.cart.items.find(item => item.menuItemId === menuItemId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        req.session.cart.items.push({ menuItemId, quantity, price, name });
    }

    req.session.cart.total = req.session.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    res.json(req.session.cart);
});

// Update cart item quantity
router.put('/update/:menuItemId', (req, res) => {
    const { menuItemId } = req.params;
    const { quantity } = req.body;

    const item = req.session.cart.items.find(item => item.menuItemId === menuItemId);
    if (item) {
        item.quantity = quantity;
        req.session.cart.total = req.session.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    res.json(req.session.cart);
});

// Remove item from cart
router.delete('/remove/:menuItemId', (req, res) => {
    const { menuItemId } = req.params;
    
    req.session.cart.items = req.session.cart.items.filter(item => item.menuItemId !== menuItemId);
    req.session.cart.total = req.session.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    res.json(req.session.cart);
});

// Clear cart
router.delete('/clear', (req, res) => {
    req.session.cart = { items: [], total: 0 };
    res.json(req.session.cart);
});

module.exports = router;