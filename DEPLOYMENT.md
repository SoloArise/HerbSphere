# 🚀 HerbSphere Deployment Guide

This guide covers step-by-step instructions to deploy the HerbSphere full-stack application to production.

---

## 1. MongoDB Atlas Setup (Database)

1. **Create an Account**: Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Create a Cluster**: Spin up a free shared cluster (`M0 Sandbox`) in your preferred region.
3. **Database Access User**:
   - Navigate to **Database Security** -> **Database Access**.
   - Click **Add New Database User**.
   - Create a user with password authentication. Set the role to **Read and Write to any database**.
4. **Network Access (IP Whitelist)**:
   - Go to **Security** -> **Network Access**.
   - Click **Add IP Address**.
   - Select **Allow Access From Anywhere** (`0.0.0.0/0`) since Render's hosting servers use dynamic IPs.
5. **Get Connection String**:
   - Go to **Database** -> **Connect**.
   - Choose **Connect your application** (Node.js driver).
   - Copy the URI, replacing `<password>` with your created database user's password.
   - Use this connection string for your `DATABASE_URL` environment variable.

---

## 2. Google OAuth Credentials Setup

1. **Google Cloud Console**: Go to [Google Cloud Console](https://console.cloud.google.com/).
2. **Create a Project**: Create a new project named `HerbSphere`.
3. **OAuth Consent Screen**:
   - Configure the OAuth Consent Screen. Select **External** user type.
   - Fill in app name (`HerbSphere`), email contact, and developer details.
   - Publish the app to testing or production.
4. **Credentials**:
   - Navigate to **APIs & Services** -> **Credentials**.
   - Click **Create Credentials** -> **OAuth client ID**.
   - Set Application Type to **Web application**.
   - **Authorized JavaScript Origins**:
     - Local dev: `http://localhost:3000`
     - Production: `https://your-vercel-domain.vercel.app` (replace with your Vercel URL)
   - **Authorized Redirect URIs**:
     - Local dev: `http://localhost:5000/api/auth/google/callback`
     - Production: `https://your-backend.onrender.com/api/auth/google/callback` (replace with your Render backend URL)
5. **Get Credentials**: Copy the generated **Client ID** and **Client Secret**.

---

## 3. Deploying the Backend to Render

1. **Log in**: Sign up or log in at [Render](https://render.com/).
2. **Create a Web Service**:
   - Click **New +** -> **Web Service**.
   - Connect your GitHub repository containing the HerbSphere workspace.
3. **Configure Settings**:
   - **Name**: `herbsphere-backend`
   - **Root Directory**: `backend` (Important: target the backend subfolder)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. **Configure Environment Variables**:
   Click **Advanced** -> **Add Environment Variable**:
   
   | Variable Name | Value / Description |
   | :--- | :--- |
   | `PORT` | `10000` (or leave blank; Render binds to `PORT` automatically) |
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | Your MongoDB Atlas connection URI |
   | `JWT_SECRET` | A secure, random string used for signing login JWTs |
   | `GEMINI_API_KEY` | Google Gemini API Key |
   | `GOOGLE_CLIENT_ID` | From Google Cloud Console |
   | `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
   | `CLIENT_URL` | Your Vercel frontend URL (e.g. `https://your-vercel-domain.vercel.app`) |

5. **Deploy**: Click **Create Web Service**. Wait for the logs to say `MongoDB Connected` and `HerbSphere backend running on port...`.
6. **Note Backend URL**: Copy the live web service URL (e.g. `https://your-backend.onrender.com`).

---

## 4. Deploying the Frontend to Vercel

1. **Log in**: Go to [Vercel](https://vercel.com/) and link your GitHub account.
2. **Add New Project**:
   - Click **Add New** -> **Project**.
   - Import your HerbSphere repository.
3. **Configure Project Settings**:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `frontend` (Important: target the frontend subfolder)
   - **Build & Development Settings**: Keep defaults (Vercel automatically compiles with `next build`).
4. **Configure Environment Variables**:
   Under **Environment Variables**, add:
   
   | Name | Value |
   | :--- | :--- |
   | `VITE_API_URL` | `https://your-backend.onrender.com/api` (Replace with your actual Render API URL) |

5. **Deploy**: Click **Deploy**. Vercel will build, optimize static assets, and assign a production URL.
6. **Double-Check CORS**: Once your Vercel URL is live, copy it, navigate back to your Render web service environment variables, and update `CLIENT_URL` to match your Vercel URL. Restart Render service.

---

## 5. Troubleshooting Guide

### 1. Google OAuth fails in Production
- **Symptom**: User clicks Google login and receives redirect mismatches or OAuth errors.
- **Fix**: Check authorized redirect URIs in Google Cloud Console. Make sure the production callback matches:
  `https://your-backend.onrender.com/api/auth/google/callback` (Note the `/api/auth/google/callback` suffix).

### 2. CORS Blockages
- **Symptom**: Console shows `Origin not allowed by CORS` or Axios request failures.
- **Fix**: Verify that the `CLIENT_URL` environment variable on Render matches your exact Vercel address *without* a trailing slash (e.g. `https://herbsphere.vercel.app`).

### 3. Database connection fails
- **Symptom**: Render logs show `MongoDB connection error`.
- **Fix**: Ensure MongoDB Atlas Network Access is set to allow `0.0.0.0/0` (anywhere). Double-check your `DATABASE_URL` credentials (username/password) contain no URL-unsafe characters (if they do, URL-encode them).

### 4. Route Refresh returns 404
- **Symptom**: Navigating directly to `/products` or reloading the page on Vercel returns 404.
- **Fix**: Next.js App Router handles server-side routing out-of-the-box on Vercel. Ensure your `frontend/vercel.json` is clean and does not introduce redirect rules conflicting with Next.js router.
