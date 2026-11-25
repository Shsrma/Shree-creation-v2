# Shree Creation (श्री क्रिएशन) — Business Website & Admin Management System

Full-stack MERN application for **Shree Creation**, a custom signage and laser cutting workshop in Jhotwara, Jaipur, Rajasthan.

- **Location:** 215-A, 200 Feet Bypass Road, Brij Mandal Colony, Jhotwara, Jaipur, Rajasthan, India – 302012
- **Phone / WhatsApp:** `+91 95490 04444`
- **Languages:** English & Hindi (हिन्दी)

---

## Features

### Public Website
- **Bilingual Catalogue (EN/HI)**: Browse LED Boards, Neon Lights, SS/LED Name Plates, Laser Cutting, Acrylic & 3D Letters, and Glow Sign Boards with search, category filtering, sorting, and pagination.
- **Product Details (`/products/:slug`)**: Multi-photo gallery, materials, colors, sizes, customisation options, WhatsApp enquiry, and direct call.
- **Custom Enquiry (`/enquiry` & modal)**: Submit dimensions, material, quantity, and up to 5 reference images.
- **Order Tracking (`/track-order`)**: Customers track order/payment status using Order ID + last 4 digits of mobile number.
- **Google Maps Integration**: Navbar/footer map links, Contact page embedded map, and "Get Directions" links.

### Admin Dashboard (`/admin/login` → `/admin/dashboard`)
- **Secure Auth**: bcrypt password hashing, JWT in `HttpOnly` cookies, rate limiting, show/hide password, remember me, and password reset script.
- **Product & Gallery Management**: Full CRUD, multi-image Cloudinary uploads, reordering, image replacement, preview, and automatic Cloudinary cleanup.
- **Enquiries, Orders & Customers**: Lead status workflow (`new`, `contacted`, `quoted`, `converted`, `rejected`), 1-click convert enquiry to order, 9-stage order pipeline, `OrderActivity` audit logs.
- **Payments & PDF Invoices**: Record/edit UPI & bank payments with automatic order balance recalculation; generate & download/print GST PDF invoices.
- **Business Settings & Location Picker**: Edit contact info, opening hours, GST details, and workshop coordinates/Google Maps URL.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   cd server && npm install --legacy-peer-deps && cd ..
   cd client && npm install && cd ..
   ```
2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - Copy `client/.env.example` to `client/.env` if deploying or using `VITE_GOOGLE_MAPS_API_KEY`.
3. **Run development servers:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`
   - Health check: `http://localhost:5000/api/health`
4. **Reset Admin Password (CLI):**
   Update `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, then run:
   ```bash
   cd server && npm run reset-admin
   ```

---

## Documentation
- [DEVELOPMENT_AUDIT.md](./DEVELOPMENT_AUDIT.md)
- [TEST_REPORT.md](./TEST_REPORT.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)
