# D-Shop — Multi-Role E-Commerce & Business ERP Frontend

Frontend web application for **D-Shop**, built with **Nuxt 3** (compatibility v4), **Vue 3**, **Vuetify 3**, **Tailwind CSS**, **Pinia**, and **Vite PWA**. Supports customer shopping, hyperlocal delivery tracking, multi-branch business ERP operations, and platform administration.

---

## Key Features

### 1. Customer Storefront & Account (`/`, `/products`, `/user`)
- **Product Catalog & Discovery**: Category browsing, search (`useSearch`), voice search (`useVoiceRecognition`), reviews, and recommendations.
- **Hyperlocal Delivery**: GPS & pincode-based serviceability (`usePincode`, `locationStore`).
- **Cart, Wishlist & Checkout**: Full shopping cart (`/user/cart`), wishlist (`/user/wishlist`), payments (`usePayments`, Stripe), and coupons.
- **Orders & Invoices**: Order placement, cancellation, live transit tracking (`/orders/:id/track`), and PDF/HTML invoice previews (`/user/invoices`).

### 2. Business & ERP Portal (`/business`)
- **Business Onboarding & Profile**: Multi-step business registration (`/business/setup`) and approval status tracking; unified profile management (`/business/profile`).
- **Dynamic ERP Inventory (`/business/inventory`)**: Feature-manifest-driven ERP (`useInventory`) covering stock levels, bulk cycle counts, low-stock alerts, suppliers, purchase orders, stock transfers, and inventory valuation.
- **Store Operations**: Multi-branch management (`/business/branches`), products (`/business/products`), orders (`/business/orders`), delivery fleet (`/business/riders`), team members & permissions (`/business/members`), shipping zones (`/business/shipping`), tax rules (`/business/tax`), and business settings (`/business/settings` — General, Taxes, Inventory, Dynamic).

### 3. Admin Portal (`/admin`)
- Platform telemetry dashboard (`/admin`), user & business management (`/admin/users`, `/admin/businesses`), catalog & coupons (`/admin/products`, `/admin/categories`, `/admin/coupons`, `/admin/reviews`), orders (`/admin/orders`), tenant capabilities & dynamic settings schema (`/admin/settings`), and admin profile (`/admin/profile`).

### 4. Unified Account Profile Hub & Auth
- **Shared Profile Hub** (`src/components/Account/ProfileHub.vue`): Used across `/user?tab=profile`, `/business/profile`, and `/admin/profile` for personal details, avatar upload (`/api/user/profile-image`), saved addresses (`Home`, `Business`, `Billing`, `Default`), recent orders, password updates, and active sessions.
- **Authentication & RBAC**: JWT Bearer authentication (`authStore`, `src/middleware/auth-role.ts`), SSO callback support (`/sso/:provider`), reCAPTCHA v3 verification, and inactivity auto-logout (`AutoLogOut`).
- **Resilient API & WebSocket Layer**:
  - `src/composables/useApi.ts`: Centralized `$fetch` client with Bearer token injection, automatic retries, concurrent GET deduplication, sequential client queue, exact error/timeout reporting, and global non-blocking loading indicator (`GlobalPageLoader`).
  - `src/composables/useNotifications.ts`: Singleton WebSocket client (`/ws/notifications?token=<JWT>`) with bounded reconnect backoff.
  - `server/middleware/`: Helmet & CSP security headers (`00.helmet.js`, `security-headers.js`, `inject-csp-nonce.js`), compression, and tracking redirects.

---

## Tech Stack

- **Framework**: Nuxt 3 (`srcDir: 'src'`, SSR enabled, Vite)
- **UI & Styling**: Vue 3, Vuetify 3 (`vuetify-nuxt-module`), Tailwind CSS, `@nuxt/icon` (`mdi`, `ri`), `vue3-toastify`
- **State Management**: Pinia (`@pinia/nuxt`, `pinia-plugin-persistedstate`)
- **Utilities**: `dayjs`, `zod`, `chart.js` / `vue-chartjs`, `jspdf`, `xlsx`, `write-excel-file`, `jsbarcode`

---

## Setup & Environment

### 1. Install Dependencies

```bash
yarn install
```

### 2. Configure Environment Variables

Copy `.env.example` or update `.env.dev` / `.env.uat` / `.env.prod` as needed:

```env
API_BASE_URL=http://localhost:8001
NUXT_API_URL=http://localhost:8001
NUXT_SERVER_API_URL=http://localhost:8001
APP_URL=http://localhost:5000
NUXT_SECRET_KEY=your-secret-key
RECAPTCHA_SITE_KEY=
MICROSOFT_CLIENT_ID=
MICROSOFT_DIRECTORY_ID=
```

> **Note:** `API_BASE_URL` should point to your backend origin (with or without `/api` — `useApi.ts`, `useNotifications.ts`, `useImageUrl.ts`, and `auth.ts` normalize it automatically).

---

## Available Scripts

The dev server runs on `http://0.0.0.0:5000` (configured in `nuxt.config.ts`):

```bash
# Development server (.env.dev)
yarn dev

# UAT dev server (.env.uat)
yarn uat

# Production builds
yarn dev:build
yarn uat:build
yarn prod:build

# Preview production build
yarn dev:preview
yarn uat:preview
yarn prod

# Static generation
yarn dev:generate
```

---

## Project Structure

```text
├── nuxt.config.ts              # Nuxt, Vuetify, Tailwind, PWA, and runtimeConfig
├── server/
│   ├── api/                    # Server API routes (e.g. captcha verification)
│   ├── middleware/             # Helmet, CSP/security headers, compression, redirects
│   └── plugins/                # CSP nonce injection
└── src/
    ├── app.vue                 # Root shell, theme initialization, global loader & WS notifications
    ├── assets/css/             # Tailwind & multi-theme stylesheets (light, dark, sepia, etc.)
    ├── components/             # Shared UI, Account/ProfileHub, Inventory/ErpPanel, Topbar, Sidebar
    ├── composables/            # API & feature composables (useApi, useProfile, useInventory, etc.)
    ├── layouts/                # default, user, admin, login, error
    ├── middleware/             # auth-role RBAC & business setup routing
    ├── pages/                  # File-based routes (admin, business, user, products, orders, etc.)
    ├── plugins/                # Auth hydration, toastify, reCAPTCHA, page-loader
    ├── stores/                 # Pinia stores (auth, cart, nav, theme, location, filter)
    └── utils/                  # Enums, validation, schemas, and error handlers
```
