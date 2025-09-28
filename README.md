# Online Food Ordering System

A complete food ordering system built with Express.js, MongoDB, and vanilla HTML/CSS/JavaScript.

## Features

- User authentication (register/login)
- Browse restaurants and menu items
- Add items to cart
- Place orders
- Admin dashboard for restaurant management
- Responsive design

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up MongoDB (local or Atlas)
4. Create `.env` file with your configuration
5. Start the server: `npm run dev`

## API Endpoints

- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id/menu` - Get menu for a restaurant
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /cart/add` - Add item to cart
- `POST /orders` - Place order

## Admin Access

To create an admin user, you can directly update the user role in MongoDB:
```javascript
db.users.updateOne({email: "admin@example.com"}, {$set: {role: "admin"}})