const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

// Home page
router.get('/', async (req, res) => {
    try {
        const restaurants = await Restaurant.find({ isActive: true });
        res.sendFile('index.html', { root: './public' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get restaurants
router.get('/api/restaurants', async (req, res) => {
    try {
        const restaurants = await Restaurant.find({ isActive: true });
        res.json(restaurants);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get menu items for a restaurant
router.get('/api/restaurants/:id/menu', async (req, res) => {
    try {
        const menuItems = await MenuItem.find({ 
            restaurant: req.params.id,
            isAvailable: true 
        }).populate('restaurant');
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Search menu items
router.get('/api/menu/search', async (req, res) => {
    try {
        const { query } = req.query;
        const menuItems = await MenuItem.find({
            name: { $regex: query, $options: 'i' },
            isAvailable: true
        }).populate('restaurant');
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;