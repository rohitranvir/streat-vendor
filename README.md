<<<<<<< HEAD
# VendorConnect India 🇮🇳 🥘
*A Digital Ecosystem for Indian Street Vendors & Food Stalls*

VendorConnect bridges the digital gap for local street vendors, allowing them to instantly create a highly robust online digital shop, handle live inventory, render interactive menus, route customers via Google Maps natively, and securely accept UPI payments via completely automated unified merchant QRs.

---

## 🚀 Key Features

*   **1-Minute Digital Shop Setup:** Vendors map their GPS coordinates and upload cover photos via a live dashboard.
*   **Haversine Location Engine:** Customers can browse vendors within a 5-km radius automatically sorted by proximity.
*   **Live Cart & Inventory Logic:** Fully functional add-to-cart ecosystem preventing stock-out oversells with reactive price calculation.
*   **Native Google Maps Integration:** One-click launch to physical GPS routing natively interfacing with customer navigation apps.
*   **Automated UPI Merchant Generation:** Auto-compiles strictly valid NPCI-compliant UPI Intent links (Google Pay, PhonePe, Paytm). Encodes total cart bills for 0-click payment typing. 
*   **Auto-Receipt Generation:** Generates an itemized bill of payload contents mapped to automated mock transaction IDs allowing PDF parsing via print.
*   **Cloudinary Integration:** Hands-off vendor photo resizing + WebP transmission caching out of the box.

---

## 🛠 Tech Stack

**Frontend (Client)**
- React.js + Vite
- TailwindCSS (Styling & Component architecture)
- React Leaflet (Native mapping)
- Axios (API interceptions)

**Backend (Server)**
- Node.js + Express.js
- MongoDB + Mongoose (Schema validation & data persistence)
- Form-Data Multer (Native payload routing into Cloudinary buckets)
- JWT (JSON Web Tokens) + Bcryptjs (Cryptographic salt verification for owners)

---

## 💻 Local Development Setup

### 1. Requirements
Ensure you have Node.js installed, as well as a MongoDB URI (Local or Atlas) and Cloudinary API credentials.

### 2. Environment Setup

*Backend (`/server/.env`)*
```ini
PORT=5000
MONGODB_URI=your_mongodb_cluster_url
JWT_SECRET=your_secret_hash_token
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

*Frontend (`/frontend/client/.env`)*
```ini
VITE_API_URL=http://localhost:5000
```

### 3. Installation & Run

**Start Backend**
```bash
cd server
npm install
npm run dev
```

**Start Frontend** (in a new terminal tab)
```bash
cd frontend/client
npm install
npm run dev
```
Navigate to `http://localhost:5173` in your browser.

---

## 🌍 Production Hosting Guide
This project is fully structured for simple monorepo deployments!

* **Frontend (Vercel / Netlify):** Point your build settings root directly into `/frontend/client`. Ensure `VITE_API_URL` is set to the live backend URL in the Dashboard Environment Variables.
* **Backend (Render / Railway):** Point the build directory to `/server`. Inject the MongoDB and Cloudinary variables into the Cloud Environment variables settings.

---
*Built perfectly for the Hackathon.*
=======
# street-vendor-digital-shop-builder

Street Vendor Digital Shop Builder lets vendors create digital shops, add menus, and accept UPI payments while customers find nearby vendors and order easily.

>>>>>>> f6a5d7c310e33733e2b7527997d386d36fb6ccde
