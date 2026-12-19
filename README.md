# 🌿 HerbSphere

A full-stack business management app built for herbal, essential oil, and aromatics businesses. It brings product catalog management, stock tracking, customer records, order handling, dashboard analytics, and AI-powered marketing tools into one place.

I built HerbSphere to make day-to-day operations easier for small herbal brands—from keeping track of raw materials and low-stock items to quickly drafting product copy without leaving the dashboard.

---

## Features

### Product Catalog & Inventory
- Full CRUD for herbal products, extracts, essential oils, and packaging items (`/products`).
- Dedicated inventory view (`/inventory`) with warehouse stock counts, quick stock adjustment modals, and automatic status tracking (`In Stock`, `Low Stock` at `<= 20`, `Out of Stock`).
- Auto-formatted SKU codes (`HS-P-XXXX` derived from product IDs) and live search across names, categories, and descriptions.
- Smart inventory banner that flags low/depleted items and links straight to the AI copywriter.

### Customers & Orders
- Client directory (`/customers`) for managing contact details, emails, phone numbers, and shipping addresses with search and inline edit/delete modals.
- Order management (`/orders`) to create multi-item orders linked to customers, calculate totals automatically, and move orders through `Pending`, `Processing`, and `Fulfilled` statuses.

### Dashboard & Insights
- Overview dashboard (`/dashboard`) with KPI cards for total products, customers, orders, revenue, and low-stock alerts.
- 6-month sales bar chart, order status breakdown, and recent activity feed pulled directly from MongoDB.
- Quick-action modals to add products, customers, or orders right from the dashboard.
- Insights endpoint (`/api/insights`) serving demand forecasts and restock recommendations.

### AI Marketing Copywriter
- Generates structured marketing assets from product details (name, ingredients, benefits, target audience, and brand tone):
  - Product description
  - Marketing caption
  - Instagram caption
  - SEO keywords
  - Product tags
  - Key selling points
  - Call to action (CTA)
- Uses a **dual-provider AI setup**: prioritizes **Groq (`llama-3.3-70b-versatile`)** when `GROQ_API_KEY` is set and automatically falls back to **Google Gemini (`gemini-2.0-flash`)** when `GEMINI_API_KEY` is configured.
- Built with guardrails to avoid misleading medical claims, request timeouts, and structured JSON output.
- Custom zero-dependency Markdown renderer in the UI.
- **1-Click AI Copy** from product cards (pre-fills the generator form via query params) and **1-Click Save to Catalog** modal.
- Export generated copy as a printable **PDF datasheet** or downloadable **Markdown (`.md`)** file.

### Sprout AI Assistant & Onboarding Tour
- Floating **Sprout AI** chatbot widget available across the app (`/api/ai/assistant-chat`) with quick prompts, recent conversation context, clear-history option, and smart fallback replies if AI keys aren't configured.
- Interactive 5-step **Onboarding Tour** for first-time visitors (stored in `localStorage`), replayable anytime from the navbar or Sprout AI.

### Authentication & Multi-User Isolation
- Email/password signup and login with **bcrypt** password hashing and **JWT Bearer tokens** (7-day expiry, stored in `localStorage`).
- Auth rate limiting (5 requests per 15 minutes on `/register` and `/login`) and `express-validator` input checks.
- Google OAuth 2.0 setup via Passport.js, plus a local mock Google consent flow when OAuth credentials aren't configured.
- Each user gets an isolated workspace (products, customers, orders, and dashboard stats scoped to their account). New accounts are automatically seeded with sample data (22 products, 5 customers, 5 orders).

### UI & Developer Experience
- **Dark / Light mode** toggle persisted in `localStorage`.
- Client-side form validation with **React Hook Form + Zod**.
- Skeleton loaders, confirmation dialogs, empty states, error boundaries, and toast notifications.
- Custom Next.js `error.jsx`, `global-error.jsx`, and `not-found.jsx` pages, plus SEO metadata, `robots.txt`, and `manifest.json`.
- Axios client with automatic token attachment, retry logic for transient `GET` failures, and global error/401 redirect handling.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS v3, Lucide React, Axios, React Hook Form, Zod
- **Backend:** Node.js, Express 4, MongoDB Atlas, Mongoose 9
- **Auth & Security:** JWT (`jsonwebtoken`), bcrypt, Passport.js (`passport-google-oauth20`), `express-rate-limit`, `express-validator`, `express-session`
- **AI:** GroqCloud API (`llama-3.3-70b-versatile`) & Google Gen AI SDK (`@google/genai`, `gemini-2.0-flash`)

---

## Project Structure

```text
HerbSphere/
├── backend/
│   ├── config/          # MongoDB connection & seeding, Gemini client, Passport config
│   ├── controllers/     # Request handlers (auth, products, customers, orders, AI)
│   ├── data/            # Seed products, sample dashboard & insights data
│   ├── middleware/      # Auth guard, request validation, AI & global error handlers
│   ├── models/          # Mongoose schemas (User, Product, Customer, Order)
│   ├── routes/          # Express API route definitions
│   ├── services/        # Dual-provider AI service (Groq + Gemini)
│   ├── utils/           # JWT token helper
│   ├── HerbSphere.postman_collection.json
│   ├── server.js        # Express entry point
│   └── package.json
├── frontend/
│   ├── app/             # Next.js App Router pages & error boundaries
│   ├── components/      # Navbar, Footer, Sprout AI widget, Onboarding tour, UI helpers
│   ├── contexts/        # AuthContext & ThemeContext
│   ├── public/          # Logo, manifest.json, robots.txt
│   ├── services/        # Configured Axios client
│   ├── next.config.mjs  # Env mapping & Next.js config
│   ├── vercel.json
│   └── package.json
├── scripts/             # Local helper scripts (screenshots, Postman, schema diagram)
├── DEPLOYMENT.md        # Step-by-step hosting guide (Atlas, Render, Vercel)
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB URI)
- At least one AI key (`GROQ_API_KEY` and/or `GEMINI_API_KEY`) for live AI responses — the chatbot still responds with fallback tips without one
- Optional: Google Cloud OAuth credentials for real Google Sign-In

### 1. Clone the repo & install packages

```bash
git clone https://github.com/SoloArise/HerbSphere.git
cd HerbSphere

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment variables

#### Backend (`backend/.env`)
```env
PORT=5000
DATABASE_URL=mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/herbsphere
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret

# Configure at least one (Groq is used first if both are set)
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key

# Optional — falls back to a local mock Google consent screen if omitted
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Comma-separated list of allowed frontend origins
CLIENT_URL=http://localhost:3000
```

#### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
*(Note: `VITE_API_URL` is also supported via `frontend/next.config.mjs`.)*

### 3. Run locally

Start the backend:
```bash
cd backend
npm run dev
```
The server connects to MongoDB, seeds initial data if the database is empty, and listens on `http://localhost:5000`.

Start the frontend in a separate terminal:
```bash
cd frontend
npm run dev
```
Open `http://localhost:3000`.

---

## API Overview

Most routes require an `Authorization: Bearer <token>` header.

### Health
- `GET /` — Basic API running check
- `GET /api/health` — Server and MongoDB connection status

### Auth
- `POST /api/auth/register` — Register a new account (rate-limited, auto-seeds user data)
- `POST /api/auth/login` — Log in and receive a JWT token (rate-limited)
- `GET /api/auth/me` — Get the logged-in user's profile *(protected)*
- `GET /api/auth/google` — Start Google OAuth (or local mock consent screen)
- `GET /api/auth/google/callback` — Google OAuth callback

### Products *(protected)*
- `GET /api/products` — List all products for the current user
- `GET /api/products/search?q=...` — Search products
- `GET /api/products/:id` — Get a single product
- `POST /api/products` — Create a product
- `PUT /api/products/:id` — Update a product
- `DELETE /api/products/:id` — Delete a product

### Customers *(protected)*
- `GET /api/customers` — List customers
- `GET /api/customers/:id` — Get a single customer
- `POST /api/customers` — Create a customer
- `PUT /api/customers/:id` — Update a customer
- `DELETE /api/customers/:id` — Delete a customer

### Orders *(protected)*
- `GET /api/orders` — List orders
- `GET /api/orders/:id` — Get a single order
- `POST /api/orders` — Create an order
- `PUT /api/orders/:id` — Update an order or its status
- `DELETE /api/orders/:id` — Delete an order

### Dashboard, Insights & AI
- `GET /api/dashboard` — Aggregated KPIs, 6-month sales, order breakdown, inventory overview, and recent activity *(protected)*
- `GET /api/insights` — Demand forecasts and restock suggestions *(protected)*
- `POST /api/ai/generate-content` — Generate structured marketing copy *(protected)*
- `POST /api/ai/assistant-chat` — Sprout AI chatbot endpoint

You can also import [backend/HerbSphere.postman_collection.json](./backend/HerbSphere.postman_collection.json) into Postman to test endpoints directly.

---

## Deployment

For setup instructions on MongoDB Atlas, Google OAuth, Render (backend), and Vercel (frontend), see [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## Planned Improvements

- Finish wiring real Google OAuth JWT redirect on the production callback route
- One-click PDF/CSV export for orders and invoices
- Live database-driven demand forecasting inside `/api/insights`
- Mobile-friendly barcode/SKU scanning for quick inventory updates

---

## Author

Built by **Harsh Verma** ([@SoloArise](https://github.com/SoloArise))
