const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: String,
    price: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    image: String,
    isAvailable: {
        type: Boolean,
        default: true
    },
    preparationTime: Number, // in minutes
    ingredients: [String],
    spicyLevel: {
        type: String,
        enum: ['Mild', 'Medium', 'Hot', 'Very Hot']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MenuItem', menuItemSchema);