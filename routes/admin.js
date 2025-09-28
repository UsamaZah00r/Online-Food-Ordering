const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

// Admin dashboard stats
router.get('/dashboard', auth.isAdmin, async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const totalRestaurants = await Restaurant.countDocuments();
        const totalRevenue = await Order.aggregate([
            { $match: { paymentStatus: 'paid' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        
        const recentOrders = await Order.find()
            .populate('user', 'name email')
            .populate('restaurant', 'name')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            totalOrders,
            totalRestaurants,
            totalRevenue: totalRevenue[0]?.total || 0,
            recentOrders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Restaurant management
router.post('/restaurants', auth.isAdmin, async (req, res) => {
    try {
        const restaurant = new Restaurant(req.body);
        await restaurant.save();
        res.json(restaurant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Menu item management
router.post('/menu-items', auth.isAdmin, async (req, res) => {
    try {
        const menuItem = new MenuItem(req.body);
        await menuItem.save();
        res.json(menuItem);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Order management
router.put('/orders/:id/status', auth.isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).populate('user restaurant');
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;