const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Order = require('../models/Order');

// Create order
router.post('/', auth.isLoggedIn, async (req, res) => {
    try {
        const { restaurantId, deliveryAddress, specialInstructions } = req.body;
        const cart = req.session.cart;

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const order = new Order({
            user: req.session.user.id,
            restaurant: restaurantId,
            items: cart.items.map(item => ({
                menuItem: item.menuItemId,
                quantity: item.quantity,
                price: item.price
            })),
            totalAmount: cart.total,
            deliveryAddress,
            specialInstructions
        });

        await order.save();
        
        // Clear cart after successful order
        req.session.cart = { items: [], total: 0 };

        res.json({ message: 'Order placed successfully', order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user orders
router.get('/my-orders', auth.isLoggedIn, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.session.user.id })
            .populate('restaurant')
            .populate('items.menuItem')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get order by ID
router.get('/:id', auth.isLoggedIn, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('restaurant')
            .populate('items.menuItem');
        
        if (order.user.toString() !== req.session.user.id && req.session.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;