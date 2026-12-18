# ECOMPROFF — Cloud Deployment Guide

This guide outlines step-by-step instructions for deploying the **ECOMPROFF** application online.

---

## Architecture for Production

- **Frontend:** Hosted on **Vercel** or **GitHub Pages** (Static React Single Page Application).
- **Backend:** Hosted on **Render** or **Railway** (FastAPI Python container with Uvicorn).
- **Database:** Hosted on **Railway MySQL** or **Aiven for MySQL** (Cloud Managed MySQL 8.0).

---

## Step 1: Prepare the Cloud MySQL Database

1. Sign up on [Railway.app](https://railway.app) or [Aiven.io](https://aiven.io).
2. Create a new **MySQL** database service.
3. Retrieve the public connection parameters:
   - `Host`
   - `Port`
   - `User`
   - `Password`
   - `Database Name`
4. Formulate the SQLAlchemy connection string:
   ```env
   DATABASE_URL=mysql+pymysql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>
   ```
5. Run the seed script targeting your cloud database:
   ```bash
   python backend/migrations/seed_data.py
   ```
   This will create all 6 tables and populate the 31 products and categories.

---

## Step 2: Deploy the FastAPI Backend (Render / Railway)

### On Render:
1. Create a **New Web Service** connected to your GitHub repository.
2. Set **Root Directory** to: `backend`
3. Set **Runtime** to: `Python 3`
4. Set **Build Command**:
   ```bash
   pip install -r requirements.txt
   ```
5. Set **Start Command**:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
6. Add Environment Variables in the Render dashboard:
   - `DATABASE_URL`: `mysql+pymysql://...` (your cloud MySQL connection string)
   - `SECRET_KEY`: `<Generate a 32+ character random secret>`
   - `ALGORITHM`: `HS256`
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `1440`
   - `CORS_ORIGINS`: `https://your-frontend.vercel.app,https://your-domain.com`
7. Click **Deploy Web Service**.
8. Note down your backend URL: e.g., `https://ecomproff-backend.onrender.com`.

---

## Step 3: Deploy the React Frontend (Vercel / GitHub Pages)

### On Vercel:
1. Import your GitHub repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to: `frontend`
3. Framework Preset: **Vite**
4. Set Environment Variables:
   - `VITE_API_URL`: `https://ecomproff-backend.onrender.com` (your backend URL without trailing slash)
5. Set **Build Command**: `npm run build`
6. Set **Output Directory**: `dist`
7. Click **Deploy**.

### For React Router Subpage Reloading on Vercel:
Create `frontend/vercel.json` if needed:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## Step 4: Verification & Smoke Testing
1. Visit your deployed frontend URL.
2. Verify home page products, images, and prices load from the cloud database.
3. Register a new test account and log in.
4. Add items to cart and complete checkout.
5. Check that the order appears in **My Orders**.
6. Log in as admin (`admin@ecomproff.com` / `Admin@123`) and verify order status update in **Admin Portal**.
