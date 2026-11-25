# Shree Creation — Test Report

**Test Date:** 2026-11-25  
**Environment:** Local Windows (`Node.js v26.12.1`, `MongoDB 8.3.x`, `Vite 6.4.6`, `Express 4.21.1`)

---

## 1. Frontend Production Build

- **Command:** `cd client && npm run build`
- **Result:** **PASS** (`✓ 1687 modules transformed`, built in `18.05s`, 0 errors)
- **Artifacts:** `client/dist/index.html`, `client/dist/assets/index-*.css`, `client/dist/assets/index-*.js`

---

## 2. Live Backend + MongoDB Integration Tests

All API tests were executed against the live Express server (`http://localhost:5000/api`) connected to MongoDB (`127.0.0.1:27017/shree-creation`):

| # | Test Case | Endpoint / Action | Result | Observed Output |
|---|---|---|---|---|
| 1 | Health Check | `GET /api/health` | **PASS** | `success: True` |
| 2 | Protected Route Guard | `GET /api/dashboard` (no cookie) | **PASS** | HTTP `401 Unauthorized` |
| 3 | Invalid Admin Login | `POST /api/auth/login` (wrong password) | **PASS** | HTTP `401 Unauthorized` |
| 4 | Valid Admin Login (HttpOnly Cookie) | `POST /api/auth/login` | **PASS** | `success: True`, `admin: 22tec2cs083@vgu.ac.in` |
| 5 | Dashboard Analytics | `GET /api/dashboard` | **PASS** | `success: True`, `totalCategories: 9` |
| 6 | Categories Fetch | `GET /api/categories?active=true` | **PASS** | `9` active categories (`led-boards`, etc.) |
| 7 | Product CRUD, Slug Filter & Detail | `POST`, `GET ?category=led-boards&sort=price_asc`, `GET /:slug`, `DELETE` | **PASS** | All returned `success: True`, slug resolved |
| 8 | Gallery CRUD | `POST /api/gallery`, `DELETE /api/gallery/:id` | **PASS** | `success: True` |
| 9 | Business Settings GET/PUT | `GET /api/settings`, `PUT /api/settings` | **PASS** | `phone: +91 95490 04444` persisted |
| 10 | Enquiry Submit & Convert to Order | `POST /api/enquiries`, `POST /api/enquiries/:id/convert-to-order` | **PASS** | Created `ENQ-20261125-003` → `ORD-20261125-004` |
| 11 | Order Status & Public Tracking | `PATCH /api/orders/:id/status`, `POST /api/orders/track` | **PASS** | Status `advance_payment_received` verified |
| 12 | Payment Create, Edit & Balance Recalc | `POST /api/payments`, `PUT /api/payments/:id`, `GET /api/orders/:id` | **PASS** | `amountPaid=2500`, `paymentStatus=partial` |
| 13 | Invoice Generation & PDF Stream | `POST /api/invoices`, `GET /api/invoices/:id/pdf` | **PASS** | `SC-INV-2026-002`, `application/pdf`, `2830` bytes |
| 14 | Admin Logout | `POST /api/auth/logout` | **PASS** | `success: True` (cookie cleared) |

---

## 3. External Service Integrations Requiring User Credentials

- **Cloudinary Image Upload (`POST /api/upload/single`, `/multiple`, `/reference`)**: Multer + `multer-storage-cloudinary` routes and validation are implemented; live upload/deletion requires valid `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`.
- **Google Maps JS API Picker**: Implemented in `AdminLocationPicker.jsx` and `GoogleMapWidget.jsx` with automatic graceful fallback (embedded map + directions URL) when `VITE_GOOGLE_MAPS_API_KEY` is not set.
