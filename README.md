# VerveCart — Full-Stack E-Commerce Web Application

A production-quality, full-stack e-commerce platform built with **React, TypeScript, Tailwind CSS, Node.js, Express, Prisma ORM, and PostgreSQL**. Designed with a bright, welcoming, white-background storefront and vibrant Coral (`#FF6B5E`), Teal (`#20B2AA`), Sky Blue (`#4DA8DA`), Warm Yellow (`#FFC857`), and Soft Green (`#78C6A3`) accents.

---

## Architecture & Directory Structure

```
E_Commerce/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Normalized PostgreSQL relational schema
│   │   ├── migrations/          # Prisma SQL migrations
│   │   └── seed.js              # Seeds 8 categories, 32 products, 3 coupons, demo accounts
│   ├── scripts/
│   │   └── start-local-db.js    # Zero-config local PostgreSQL server via embedded-postgres
│   ├── src/
│   │   ├── config/              # Environment validation & singleton Prisma client
│   │   ├── controllers/         # HTTP request/response handlers
│   │   ├── middleware/          # JWT auth, admin role guard, Zod validation, error handler
│   │   ├── routes/              # REST API routes (/api/*)
│   │   ├── services/            # Transactional business logic (orders, cart, products, admin)
│   │   ├── utils/               # Money rounding, shipping, coupon discount, errors
│   │   ├── validations/         # Zod request schemas
│   │   ├── app.js               # Express app configuration (Helmet, CORS, Rate Limit)
│   │   └── server.js            # Server entry point
│   └── uploads/                 # Admin-uploaded product images
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI (Navbar, Footer, ProductCard, Button, Guards)
│   │   ├── context/             # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── pages/               # Home, Products, ProductDetails, Cart, Checkout, Orders, Profile, Admin
│   │   ├── services/            # Axios client with JWT interceptor
│   │   ├── types/               # Shared TypeScript interfaces
│   │   └── utils/               # Currency/date formatters & order status metadata
└── README.md
```

---

## Implemented Features

### Customer Storefront
- **Homepage**: Hero showcase, 8 category cards, Featured Products, copyable Promo Coupon banner, Trending Products, Customer Testimonials, and responsive Footer.
- **Product Listing (`/products`)**: Live search across name, description, brand, and category; sidebar filters (category, price range, brand, rating, in-stock, discount %); sorting (Newest, Price Low-High, Price High-Low, Highest Rated, Most Popular); and backend pagination.
- **Product Details (`/products/:id`)**: Multi-image gallery, discount badges, stock-aware quantity selector, Add to Cart, Buy Now, Wishlist toggle, specifications table, authenticated customer reviews, and related products.
- **Persistent Shopping Cart (`/cart`)**: Real-time backend subtotal, product savings, coupon validation (`WELCOME15`, `SAVE20`, `BRIGHT10`), free shipping progress (`$99+`), and stock checks.
- **Checkout & Orders (`/checkout`, `/orders`, `/orders/:id`)**: Saved address selection + inline address creation, Cash on Delivery & Sandbox Online Payment demo flow, idempotency protection against duplicate submissions, atomic inventory updates inside Prisma `$transaction`, purchase-time price snapshots (`priceAtPurchase`), and a 6-step visual order-tracking timeline.
- **Wishlist (`/wishlist`) & User Profile (`/profile`)**: Persistent wishlist with one-click Move to Cart, profile editing, and saved address management.

### Admin Dashboard (`/admin`)
- **Analytics Overview**: Total revenue, orders, users, products, Recharts 7-day sales area chart, low-stock alerts (`stock <= 10`), best-selling products, and recent orders.
- **Product Management**: Create, edit, and delete products; upload local images (`/api/upload`) or attach image URLs; manage stock and prices.
- **Category Management**: Create, edit, and delete categories with custom accent colors.
- **Order & User Management**: Update order fulfillment statuses (`PENDING` -> `DELIVERED` / `CANCELLED` with stock restoration) and manage user roles.

---

## Prerequisites & Environment Variables

- **Node.js** `v20+` (verified on `v24.19.0`)
- **PostgreSQL** `15+` (either an existing PostgreSQL instance, or the built-in local PostgreSQL runner `npm run db:local` inside `backend/`)

### 1. Backend Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vervecart?schema=public"
JWT_SECRET="replace-with-a-strong-random-secret-key"
JWT_EXPIRES_IN="7d"
DEMO_ADMIN_EMAIL="admin@vervecart.com"
DEMO_ADMIN_PASSWORD="AdminPassword123!"
DEMO_CUSTOMER_EMAIL="alex@vervecart.com"
DEMO_CUSTOMER_PASSWORD="CustomerPassword123!"
```

---

## Installation, Database Migration & Startup

### Step 1: Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Step 2: Start PostgreSQL

If you already have PostgreSQL running, ensure `DATABASE_URL` in `backend/.env` points to your database.
Otherwise, start the included local PostgreSQL cluster on port `5432`:

```bash
cd backend
npm run db:local
```

### Step 3: Run Migrations & Seed Data

In a new terminal:

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

### Step 4: Start Backend & Frontend

Terminal 1 (Backend API on `http://localhost:5000`):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend Vite app on `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Demo Accounts & Sample Coupons

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `alex@vervecart.com` | `CustomerPassword123!` |
| **Admin** | `admin@vervecart.com` | `AdminPassword123!` |

### Active Promo Codes
- `WELCOME15` — 15% off orders over $50 (up to $40 discount)
- `SAVE20` — Flat $20 off orders $120+
- `BRIGHT10` — 10% off storewide (up to $30 discount)
