# E-Commerce Next.js App

A complete Full-Stack E-Commerce web application built using Next.js (App Router), MongoDB, NextAuth.js, and Bootstrap 5.

## Features
- **User Management**: Register, Login (NextAuth Credentials/OAuth), Profile, multi-role (Customer, Seller, Admin).
- **Product Management**: Browse products, categories, product details. Sellers/Admins can manage products.
- **Cart & Checkout**: Persistent cart in MongoDB, order placement, stock validation, Stripe/PayPal integration points.
- **Order Management**: Order history, order tracking.

## Setup Instructions

1. **Install dependencies**:
   Run `npm install` to install all required dependencies (including `bcrypt`, `stripe`, `@paypal/checkout-server-sdk`, `nodemailer`, `mongoose`, `zod`).

2. **Environment Variables**:
   Copy the `.env.example` file to `.env.local` and fill out the necessary values:
   ```bash
   cp .env.example .env.local
   ```
   *Note: MONGODB_URL is required to connect to your database.*

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Access the Application**:
   Open `http://localhost:3000` in your browser.

## API Routes Reference

| Route | Method | Description |
|---|---|---|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth authentication |
| `/api/auth/register` | POST | User registration |
| `/api/products` | GET/POST | List products / Create product |
| `/api/products/[id]` | GET | Get single product |
| `/api/cart` | GET/POST | Get cart / Add/Update cart item |
| `/api/orders` | GET/POST | Get user orders / Place new order |
| `/api/checkout/stripe` | POST | Generate Stripe payment intent |

