# 🛒 ShopWave – MERN Stack E-Commerce App

A full-stack e-commerce platform built with MongoDB, Express, React, and Node.js.
Includes a **User Storefront** and a separate **Admin Dashboard**.

---

## 📁 Folder Structure

```
shopwave/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (name, email, password, isAdmin, cart)
│   │   ├── Product.js       # Product schema (name, price, image, rating...)
│   │   └── Order.js         # Order schema (user, products, address, status)
│   ├── routes/
│   │   ├── auth.js          # POST /register, POST /login
│   │   ├── products.js      # GET /products, GET /products/:id
│   │   ├── cart.js          # GET/POST/PUT/DELETE /cart
│   │   ├── orders.js        # POST /orders, GET /orders/mine
│   │   └── admin.js         # Admin CRUD for products, orders, users
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly middleware
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Database seeder (run once)
│   └── .env                 # Environment variables
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/
        │   └── AuthContext.js     # Global user state (login/logout)
        ├── utils/
        │   └── api.js             # Axios instance with JWT header
        ├── components/
        │   ├── Navbar.js          # Top navigation bar
        │   ├── ProductCard.js     # Product grid card
        │   └── Toast.js           # Notification popup
        ├── pages/
        │   ├── Home.js            # Product listing + search
        │   ├── Login.js           # Login form
        │   ├── Register.js        # Registration form
        │   ├── ProductDetail.js   # Single product view
        │   ├── Cart.js            # Shopping cart
        │   ├── Checkout.js        # Place order
        │   ├── Orders.js          # My order history
        │   └── admin/
        │       ├── AdminLayout.js    # Sidebar + outlet
        │       ├── AdminProducts.js  # CRUD products
        │       ├── AdminOrders.js    # View + update orders
        │       └── AdminUsers.js     # View users
        ├── App.js             # Route definitions
        └── index.js           # React entry point
```

---

## ⚙️ Tech Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | React 18, React Router v6, Axios   |
| Styling  | Tailwind CSS, Google Fonts         |
| Backend  | Node.js, Express.js                |
| Database | MongoDB with Mongoose              |
| Auth     | JWT (JSON Web Tokens) + bcryptjs   |

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v16+ installed
- MongoDB running locally (or MongoDB Atlas URI)

---

### Step 1 – Clone & Install Backend

```bash
cd shopwave/backend
npm install
```

### Step 2 – Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopwave
JWT_SECRET=shopwave_secret_key_2024
```

### Step 3 – Seed the Database

Run this **once** to populate products and demo accounts:

```bash
node seed.js
```

You'll see:
```
✅ Connected to MongoDB
✅ Inserted 8 products
✅ Admin user created: admin@shopwave.com / admin123
✅ Sample user created: john@example.com / user123
🎉 Database seeded successfully!
```

### Step 4 – Start Backend

```bash
npm run dev    # development (with nodemon)
# OR
npm start      # production
```

Backend runs at: http://localhost:5000

---

### Step 5 – Install & Start Frontend

```bash
cd ../frontend
npm install
npm start
```

Frontend runs at: http://localhost:3000

---

## 🔑 Demo Login Credentials

| Role  | Email                   | Password  |
|-------|-------------------------|-----------|
| Admin | admin@shopwave.com      | admin123  |
| User  | john@example.com        | user123   |

---

## 🌐 API Endpoints

### Auth
```
POST  /api/auth/register   → Create account
POST  /api/auth/login      → Login, returns JWT
```

### Products (Public)
```
GET   /api/products             → All products (supports ?search=)
GET   /api/products/:id         → Single product
```

### Cart (Requires Login)
```
GET    /api/cart                → Get user's cart
POST   /api/cart                → Add item { productId, quantity }
PUT    /api/cart/:productId     → Update quantity
DELETE /api/cart/:productId     → Remove item
```

### Orders (Requires Login)
```
POST   /api/orders              → Place order
GET    /api/orders/mine         → My order history
```

### Admin (Requires Admin Token)
```
GET    /api/admin/products      → All products
POST   /api/admin/products      → Add product
PUT    /api/admin/products/:id  → Edit product
DELETE /api/admin/products/:id  → Delete product
GET    /api/admin/orders        → All orders
PUT    /api/admin/orders/:id    → Update order status
GET    /api/admin/users         → All users
```

---

## 🎨 Features Overview

### 👤 User Side
- **Home** — Product grid with search, hero banner, categories
- **Product Detail** — Full info, quantity picker, Buy Now / Add to Cart
- **Cart** — Manage items, quantity controls, order summary
- **Checkout** — Enter delivery address, place order
- **Orders** — View past orders with status tracking

### ⚙️ Admin Panel
- **Products** — Full CRUD: add, edit, delete products with modal form
- **Orders** — View all orders, update status via dropdown
- **Users** — See all registered users with roles

---

## 🧠 Key Concepts for Students

### How JWT Auth Works
1. User logs in → server creates a token with `jwt.sign(userId)`
2. Token is saved in localStorage
3. Every API request includes it: `Authorization: Bearer <token>`
4. Middleware reads & verifies the token to identify the user

### How Cart Works
- Cart is stored **inside the User document** in MongoDB
- Each item = `{ product: ObjectId, quantity: Number }`
- When fetched, Mongoose `.populate()` fills in full product details

### How Admin Access Works
- Users have `isAdmin: Boolean` field
- `adminOnly` middleware checks `req.user.isAdmin`
- Frontend shows Admin Panel link only for admin users

---

## 📦 Seed Products

The seed script inserts 8 real-world products:
1. Apple iPhone 15 Pro — ₹99,999
2. Dell XPS 15 Laptop — ₹1,49,999
3. Sony WH-1000XM5 Headphones — ₹29,999
4. Nike Air Max 270 — ₹9,999
5. Samsung 4K Smart TV — ₹54,999
6. Apple Watch Series 9 — ₹41,999
7. Canon EOS R50 Camera — ₹64,999
8. Mechanical Gaming Keyboard — ₹7,999

---

## 🛠️ Common Issues

**MongoDB not connecting?**
→ Make sure MongoDB is running: `mongod`

**CORS errors?**
→ The `proxy` field in frontend/package.json handles this in development

**Token expired?**
→ Logout and login again. Tokens last 7 days.

**Seed not working?**
→ Check your MONGO_URI in `.env`

---

Built with ❤️ using the MERN Stack
