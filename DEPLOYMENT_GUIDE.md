# 🚀 Deployment & Submission Guide

Bhai, tera **React Frontend** aur **Node.js Backend** puri tarah se ready hai. Ab tujhe apni assignment submission ke liye live links chahiye. Niche diye gaye steps ko dhyan se follow kar, sab kuch 5 minute mein deploy ho jayega.

---

## 1️⃣ Backend Deployment (Render.com - Free)
Kyunki tera backend MongoDB use karta hai, tujhe ise kisi cloud par host karna hoga.

1. **GitHub pe push kar:** Apna naya code (jisme `backend/` folder hai) apne GitHub repo pe push kar de.
2. **Render pe login kar:** [Render.com](https://render.com) pe ja aur GitHub se login kar.
3. **Naya Web Service bana:**
   - Top right mein **New > Web Service** click kar.
   - Apni GitHub repository select kar.
4. **Configuration:**
   - **Root Directory:** `backend` likh de.
   - **Build Command:** `npm install`
   - **Start Command:** `npm start` (ya `node server.js`)
5. **Environment Variables:** Niche scroll karke `Advanced` me ja aur ye daal:
   - `PORT` = `5000`
   - `MONGO_URI` = `mongodb+srv://<username>:<password>@cluster.mongodb.net/customer_churn` (Tujhe MongoDB Atlas banakar uska URI yahan daalna hoga kyunki local `127.0.0.1` cloud pe nahi chalega).
   - `JWT_SECRET` = `teri_secret_key`
6. **Deploy:** Deploy pe click kar. Kuch minutes mein tera backend live ho jayega aur Render tujhe ek URL dega (e.g., `https://customer-api.onrender.com`).

---

## 2️⃣ Frontend Deployment (Vercel - Free & Fastest)

1. Pehle apne code mein backend URL update kar:
   - `frontend/src/services/api.js` open kar.
   - `baseURL: 'http://localhost:5000'` ko badal kar apna Render wala URL daal de (jaise `baseURL: 'https://customer-api.onrender.com'`).
   - GitHub pe dubara push kar de.
2. **Vercel pe login kar:** [Vercel.com](https://vercel.com) pe ja aur GitHub se login kar.
3. **Add New Project:**
   - Apna GitHub repository import kar.
4. **Configuration:**
   - **Framework Preset:** Vercel khud `Vite` detect kar lega.
   - **Root Directory:** `frontend` likh de (edit pe click karke).
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. **Deploy:** Deploy pe click kar de! 1 minute mein tera React Dashboard live ho jayega aur tujhe link mil jayega.

---

## 3️⃣ Postman Documentation Link

Tune Postman URL manga tha. Yahan kaise banana hai dekho:
1. Apne laptop pe **Postman App** (ya web) open kar.
2. Top left mein **"Import"** pe click kar aur project ke andar ki `Postman_Collection.json` file select kar.
3. Teri collection import ho jayegi jisme saari APIs hain.
4. Collection ke naam ke aage **3 dots (⋮)** pe click kar aur **"View Documentation"** select kar.
5. Top right corner mein **"Publish"** button hoga. Uspar click kar.
6. Postman tujhe ek **Public URL** de dega. Yahi URL apni submission mein daal de!

---

**🔥 Final Submission Links Format:**
Jab tu ye teeno step kar lega, toh apne professor/evaluator ko aise link bhej dena:

- **Frontend Dashboard:** `https://tera-app.vercel.app`
- **Backend API:** `https://tera-backend.onrender.com`
- **Postman Docs:** `https://documenter.getpostman.com/view/...`

All the best for your submission! 🏆
