# Shree Creation — Development Audit

**Audit Date:** 2026-11-25  
**Scope:** Full inspection of `client/`, `server/`, MongoDB schemas, API routes, authentication, Cloudinary integration, environment configuration, and deployment readiness.

---

## 1. Existing Functionality

### Backend (`server/`)
- **Server & Middleware (`server/src/server.js`)**: Express 4 app with `helmet`, `express-mongo-sanitize`, `express-rate-limit`, `cors`, JSON body parsing, `/api/health` endpoint, 404 handler, and centralized `errorHandler`.
- **Database (`server/src/config/db.js`, `server/src/models/`)**: 11 Mongoose models (`Admin`, `BusinessSettings`, `Category`, `Customer`, `Enquiry`, `Gallery`, `Invoice`, `Order`, `OrderActivity`, `Payment`, `Product`) plus `Counter` in `generateId.js`.
- **Routes (`server/src/routes/`)**:
  - `auth.js`: Login, `/me`, change password.
  - `categories.js`, `products.js`, `gallery.js`: CRUD endpoints.
  - `enquiries.js`: Public submit, admin list/detail/update/notes, convert-to-order.
  - `orders.js`: Admin CRUD, status updates, `OrderActivity` logging, auto customer linking.
  - `payments.js`: Admin list/detail/create/update, updates order `amountPaid`.
  - `invoices.js` & `pdfGenerator.js`: Invoice/quotation/receipt creation and PDFKit PDF streaming.
  - `settings.js`: Singleton `BusinessSettings` GET/PUT.
  - `dashboard.js`: MongoDB aggregations for stats, status counts, recent orders/enquiries.
  - `upload.js`: Cloudinary upload via Multer (`single`, `multiple`, `reference`, `DELETE`).
- **Auto-Seeding (`server/src/utils/ensureSeed.js`, `server/src/seed.js`)**: Initializes default admin, business settings, and 9 signage categories when DB is empty.

### Frontend (`client/`)
- **Stack**: Vite 6, React 18, React Router 7, Tailwind CSS 3, Axios, Lucide React.
- **Contexts**: `AuthContext`, `LanguageContext` (English/Hindi), `SettingsContext`.
- **Public Pages**: `HomePage`, `ProductsPage`, `GalleryPage`, `AboutContactPage`, `EnquiryModal`, `Navbar`, `Footer`, `FloatingActions`.
- **Admin Pages**: `LoginPage`, `DashboardPage`, `ProductsManagerPage`, `CategoriesManagerPage`, `EnquiriesManagerPage`, `OrdersManagerPage`, `PaymentsManagerPage`, `InvoicesManagerPage`, `SettingsPage`.

---

## 2. Missing Functionality

1. **Public Pages**:
   - Dedicated `ProductDetailsPage` (`/products/:slug`).
   - Dedicated `CustomEnquiryPage` (`/enquiry`).
   - Public `OrderTrackingPage` (`/track-order`) with `POST /api/orders/track` endpoint.
   - `PrivacyPolicyPage` (`/privacy-policy`) and `TermsPage` (`/terms`).
2. **Admin Modules**:
   - `GalleryManagerPage` (`/admin/gallery`) — backend exists, UI missing.
   - `CustomersManagerPage` (`/admin/customers`) — backend exists, UI missing.
   - `AdminProfilePage` (`/admin/profile`) — password change and profile view.
3. **Product & Image Management**:
   - Multi-image upload, image reordering, individual image removal/replacement, and product preview in `ProductsManagerPage`.
   - Colors, sizes, and customization options editors in `ProductsManagerPage`.
   - Cloudinary cleanup when product/gallery images are replaced or deleted.
   - Sorting and pagination on `ProductsPage`.
4. **Google Maps Integration**:
   - Navbar/contact/footer Google Maps icons and "Get Directions" links using exact Jaipur address.
   - Embedded map display on Contact page with graceful fallback when API key is absent.
   - Admin Location Management picker (address, latitude, longitude, Google Maps URL, interactive map picker, preview, reset).
5. **SEO & Deployment**:
   - `sitemap.xml`, `robots.txt`, per-page dynamic titles/meta/Open Graph tags.
   - `client/.env.example`, `DEPLOYMENT.md`, `README.md`, `TEST_REPORT.md`.

---

## 3. Bugs Identified

1. **Category Slug Filter Bug (`server/src/routes/products.js` & `ProductsPage.jsx`)**: `ProductsPage` passes category slug (`?category=led-boards`), while `GET /api/products` assigns `filter.category = category` directly as a MongoDB `ObjectId`, causing a `CastError`.
2. **Cloudinary Delete Route Bug (`server/src/routes/upload.js`)**: `DELETE /api/upload/:publicId` fails when `publicId` contains a folder slash (e.g., `shree-creation/xyz`).
3. **Payment Edit Balance Drift (`server/src/routes/payments.js`)**: `PUT /api/payments/:id` updates the payment document without recalculating the linked order's `amountPaid`, `remainingBalance`, and `paymentStatus`.
4. **Order Status Enum Gap (`server/src/models/Order.js`)**: Missing `advance_payment_received` status required by the order workflow.
5. **Enquiry Status Enum Gap (`server/src/models/Enquiry.js`)**: Missing `contacted` and `rejected` statuses.
6. **EnquiryModal Category Field (`client/src/components/public/EnquiryModal.jsx`)**: Category field is not populated from `/api/categories` and submits empty string `""`, failing `isMongoId()` validation on `POST /api/enquiries`.
7. **Mock Data Fallbacks**: `HomePage.jsx`, `GalleryPage.jsx`, and `DashboardPage.jsx` contain hardcoded fallback mock items/stats instead of relying strictly on MongoDB.
8. **Incorrect Business Info Defaults**: `SettingsContext.jsx` has placeholder phone `+91 98765 43210` and placeholder address instead of `215-A, 200 Feet Bypass Road, Brij Mandal Colony, Jhotwara, Jaipur, Rajasthan, India – 302012` and `+91 95490 04444`.

---

## 4. Security Problems

1. **Hardcoded Default Credentials in UI (`LoginPage.jsx`)**: Pre-fills email/password in component state and renders a "Default Credentials" box on the login screen.
2. **Token Storage in `localStorage`**: JWT is stored in `localStorage` instead of `HttpOnly` cookies (server `auth.js` middleware already supports cookies, but `cookie-parser` is not installed and `/api/auth/login` does not set a cookie).
3. **Missing Auth UX**: No show/hide password toggle, no remember-me option, and no forgot-password workflow.
4. **Frontend API Base URL**: Hardcoded `/api` without `VITE_API_URL` environment variable support for cross-origin production deployment.

---

## 5. Database Problems

- `BusinessSettings` lacks structured `location` (`latitude`, `longitude`, `googleMapsUrl`) fields and accurate Jaipur defaults.
- `Product` and `Category` need consistent slug resolution and index coverage.
- `Order` needs `advance_payment_received` in `orderStatus` enum.
- `Enquiry` needs `contacted` and `rejected` in `status` enum.
- Sample real products/gallery should be seeded in `seed.js` / `ensureSeed.js` only if desired, or real CRUD used without fake hardcoded UI arrays.

---

## 6. Deployment Requirements

- **Frontend**: Vercel (`VITE_API_URL`, `VITE_GOOGLE_MAPS_API_KEY`).
- **Backend**: Render or Railway (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `CLOUDINARY_*`, `CLIENT_URL`, `NODE_ENV=production`, `COOKIE_SAME_SITE`).
- **Database**: MongoDB Atlas with IP access & strong credentials.
- **Media**: Cloudinary account with valid cloud name, API key, and API secret.

---

## 7. Implementation Plan (Phases 2–10)

- **Phase 2**: Fix business info, `Order`/`Enquiry`/`BusinessSettings` schemas, `EnquiryModal` category validation, product slug filtering, payment recalculation, and remove mock data fallbacks.
- **Phase 3**: Complete multi-image upload, reordering, Cloudinary cleanup, colors/sizes/preview in `ProductsManagerPage`, and full `ProductDetailsPage` + sorting/pagination in `ProductsPage`.
- **Phase 4**: Install `cookie-parser`, switch auth to `HttpOnly` cookies + `logout` endpoint, remove hardcoded credentials from `LoginPage`, add show/hide password, remember me, forgot password, `AdminProfilePage`, `CustomersManagerPage`, and `GalleryManagerPage`.
- **Phase 5**: Implement Google Maps icons, directions links, Contact map section, and Admin Location Picker in `SettingsPage`.
- **Phase 6**: Complete `CustomEnquiryPage`, enquiry statuses (`contacted`, `rejected`), `GalleryManagerPage`, `PrivacyPolicyPage`, `TermsPage`.
- **Phase 7**: Complete `advance_payment_received` status, `OrderTrackingPage` + `POST /api/orders/track`, payment edit recalculation, and invoice printing/PDF.
- **Phase 8**: Audit mobile responsiveness, add `robots.txt`, `sitemap.xml`, and dynamic SEO metadata.
- **Phase 9**: Run backend & frontend integration tests against live MongoDB and document in `TEST_REPORT.md`.
- **Phase 10**: Create `client/.env.example`, `DEPLOYMENT.md`, and `README.md`.
