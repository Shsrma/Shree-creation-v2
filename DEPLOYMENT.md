# Shree Creation — Production Deployment Guide

Recommended production stack:
- **Frontend:** Vercel (`client/`)
- **Backend:** Render or Railway (`server/`)
- **Database:** MongoDB Atlas
- **Image Storage:** Cloudinary
- **Maps:** Google Maps (directions URLs work out of the box; optional Maps JS API key for interactive admin picker)

---

## 1. MongoDB Atlas Setup
1. Create a free or dedicated cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow your backend host IP (or `0.0.0.0/0` if using dynamic Render/Railway IPs).
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shree-creation?retryWrites=true&w=majority
   ```

## 2. Cloudinary Setup
1. Create a Cloudinary account at [cloudinary.com](https://cloudinary.com).
2. From the **Dashboard**, copy:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

## 3. Google Maps API Configuration (Optional)
The website includes working Google Maps directions links and embedded workshop maps even without an API key. To enable the interactive **Places Autocomplete & draggable marker picker** in `Admin > Business Settings`:
1. Enable **Maps JavaScript API**, **Maps Embed API**, and **Places API** in Google Cloud Console.
2. Create an API Key and apply **HTTP referrer restrictions** (e.g., `https://shreecreation.com/*`, `https://*.vercel.app/*`).
3. Set `VITE_GOOGLE_MAPS_API_KEY` in Vercel environment variables.

## 4. Backend Deployment (Render / Railway)
- **Root Directory:** `server`
- **Build Command:** `npm install --legacy-peer-deps`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Required Environment Variables:**
  ```env
  PORT=5000
  NODE_ENV=production
  MONGODB_URI=<your-mongodb-atlas-uri>
  JWT_SECRET=<strong-random-64-char-secret>
  JWT_EXPIRE=7d
  CLOUDINARY_CLOUD_NAME=<your-cloud-name>
  CLOUDINARY_API_KEY=<your-api-key>
  CLOUDINARY_API_SECRET=<your-api-secret>
  ADMIN_EMAIL=<your-admin-email>
  ADMIN_PASSWORD=<strong-admin-password>
  CLIENT_URL=https://shree-creation.netlify.app,https://shreecreation.com
  ```

> **Note on Cross-Origin Cookies:** When frontend (`vercel.app` or `shreecreation.com`) and backend (`onrender.com`) are on different domains, `NODE_ENV=production` automatically configures `SameSite=None; Secure; HttpOnly` on the auth cookie.

## 5. Frontend Deployment (Vercel)
- **Root Directory:** `client`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  ```env
  VITE_API_URL=https://api.shreecreation.com/api
  VITE_GOOGLE_MAPS_API_KEY=<optional-restricted-key>
  ```

## 6. Custom Domain & DNS (`shreecreation.com`)
1. Add `shreecreation.com` and `www.shreecreation.com` in Vercel **Domains** and point your DNS `A` / `CNAME` records as instructed by Vercel.
2. Optionally map `api.shreecreation.com` via `CNAME` to your Render/Railway backend URL, then set `CLIENT_URL=https://shreecreation.com` on the backend and `VITE_API_URL=https://api.shreecreation.com/api` on the frontend.
