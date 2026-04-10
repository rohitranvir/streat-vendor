<div align="center">

# 🛒 HyperLocal Vendor Marketplace

**Full-stack geolocation-aware vendor discovery platform · Django · React 19 · MongoDB Atlas · Razorpay**

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-4.x-092E20?style=flat&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-02042B?style=flat&logo=razorpay&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

[Features](#-features) · [Architecture](#-architecture) · [Setup](#-setup--installation) · [API Docs](#-api-reference) · [Security](#-security) · [Geospatial Engine](#-geospatial-engine)

</div>

---

## 📖 Overview

HyperLocal Vendor Marketplace is a production-ready platform enabling **real-time, radius-bound vendor discovery** for buyers and seamless shop management for sellers. Vendors onboard with geolocation-tagged profiles stored in **MongoDB Atlas** via PyMongo, buyers discover shops within a configurable radius using a custom **Haversine-based geospatial engine**, and payments are processed securely via **Razorpay** with HMAC-SHA256 webhook verification.

The system ships **12+ DRF ViewSet-based REST endpoints**, a hardened API with **6 security layers**, and a React 19 frontend with an interactive **Leaflet map** for visual vendor discovery.

---

## ✨ Features

### 🗺️ Geolocation & Vendor Discovery
- Real-time **radius-bound vendor search** within a configurable distance (default: 5 km)
- Custom **Haversine formula engine** implemented in the Django service layer — O(n) complexity with indexed geo-coordinates
- Interactive **Leaflet map** with vendor pins, cluster markers, and shop preview cards
- Geo-coordinate tagging on all shop profiles at onboarding time

### 🏪 Vendor Management
- Full vendor **onboarding flow**: registration → profile setup → geo-tagging → catalog creation
- **Product catalog CRUD** — create, update, delete, and list products with Cloudinary-hosted images
- Flexible schema storage via **PyMongo** on MongoDB Atlas — accommodates varied product attributes per vendor category
- Shop profile management with operating hours, categories, and contact details

### 💳 Payments
- **Razorpay SDK** integration for order creation and payment capture
- **HMAC-SHA256 webhook signature verification** — every webhook event is cryptographically validated before processing
- Payment status lifecycle: `created → authorized → captured → failed → refunded`
- Order history persisted per vendor and per buyer

### 🔐 Security
- **JWT authentication** with enforced token expiry and refresh rotation
- **bcrypt** password hashing (configurable work factor)
- **Rate limiting** via middleware: 100 requests/minute per IP
- **Custom DRF permission classes** for ownership validation — vendors can only modify their own resources
- Input validation and sanitization on all write endpoints
- HTTPS-enforced webhook endpoints

### 📦 Media Storage
- **Cloudinary SDK** integration for all vendor storefront images
- Automatic image optimization on upload (format conversion, quality tuning, responsive transforms)
- CDN-delivered images with reduced load latency for shop profile pages

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React 19 Frontend                        │
│   Leaflet Map │ Vendor Dashboard │ Product Catalog │ Checkout   │
└─────────────────────────┬───────────────────────────────────────┘
                          │ REST API (JSON over HTTPS)
┌─────────────────────────▼───────────────────────────────────────┐
│                     Django + DRF Backend                        │
│                                                                 │
│  ┌──────────────────┐  ┌───────────────────┐  ┌─────────────┐  │
│  │  Auth Layer       │  │  ViewSet Router   │  │  Middleware  │  │
│  │  JWT + bcrypt     │  │  12+ endpoints    │  │  Rate limit  │  │
│  │  Token refresh    │  │  Permission cls.  │  │  CORS/HTTPS  │  │
│  └──────────────────┘  └────────┬──────────┘  └─────────────┘  │
│                                  │                              │
│  ┌──────────────────────────────▼──────────────────────────┐    │
│  │                    Service Layer                         │    │
│  │  ┌─────────────────┐   ┌────────────────────────────┐   │    │
│  │  │ GeoService       │   │  VendorService             │   │    │
│  │  │ Haversine engine │   │  Onboarding, catalog CRUD  │   │    │
│  │  │ Radius filtering │   │  Profile management        │   │    │
│  │  └─────────────────┘   └────────────────────────────┘   │    │
│  │  ┌─────────────────┐   ┌────────────────────────────┐   │    │
│  │  │ PaymentService   │   │  MediaService              │   │    │
│  │  │ Razorpay SDK     │   │  Cloudinary SDK            │   │    │
│  │  │ HMAC-SHA256      │   │  Upload + optimize         │   │    │
│  │  └─────────────────┘   └────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Data Layer                                               │   │
│  │  PyMongo → MongoDB Atlas (vendors, products, orders)     │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
         │ Webhooks (HMAC-verified)          │ CDN
┌────────▼────────┐                ┌─────────▼────────┐
│  Razorpay       │                │  Cloudinary CDN  │
│  Payment events │                │  Vendor images   │
└─────────────────┘                └──────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Backend framework** | Django 4.x + DRF | REST API, auth, middleware |
| **Database** | MongoDB Atlas + PyMongo | Flexible schema document storage |
| **Authentication** | JWT (djangorestframework-simplejwt) | Stateless auth with token expiry |
| **Password hashing** | bcrypt | Secure credential storage |
| **Frontend** | React 19 + Tailwind CSS | UI, vendor dashboard, map |
| **Mapping** | Leaflet.js | Interactive geospatial UI |
| **Payments** | Razorpay SDK | Order creation, payment capture |
| **Media storage** | Cloudinary SDK | Image upload, optimization, CDN |
| **Containerisation** | Docker + Docker Compose | Reproducible dev and prod environments |

---

## 📁 Project Structure

```
hyperlocal-marketplace/
├── backend/
│   ├── core/
│   │   ├── settings.py              # Django settings (env-driven)
│   │   ├── urls.py                  # Root URL config
│   │   └── wsgi.py
│   ├── auth_app/
│   │   ├── views.py                 # Register, login, refresh, logout
│   │   ├── serializers.py
│   │   └── permissions.py           # Custom DRF permission classes
│   ├── vendors/
│   │   ├── viewsets.py              # VendorViewSet (CRUD + onboarding)
│   │   ├── serializers.py
│   │   ├── services.py              # VendorService, GeoService
│   │   └── urls.py
│   ├── products/
│   │   ├── viewsets.py              # ProductViewSet (catalog CRUD)
│   │   ├── serializers.py
│   │   └── services.py
│   ├── payments/
│   │   ├── viewsets.py              # OrderViewSet, WebhookView
│   │   ├── razorpay_client.py       # Razorpay SDK wrapper + HMAC verify
│   │   └── services.py
│   ├── media/
│   │   └── cloudinary_client.py     # Cloudinary SDK wrapper
│   ├── db/
│   │   └── mongo.py                 # PyMongo connection + collection accessors
│   ├── middleware/
│   │   └── rate_limiter.py          # Token-bucket rate limiter (100 req/min)
│   ├── requirements.txt
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Map/
│   │   │   │   ├── VendorMap.jsx    # Leaflet map with vendor pins
│   │   │   │   ├── VendorPin.jsx    # Custom marker component
│   │   │   │   └── RadiusCircle.jsx # Visual radius overlay
│   │   │   ├── Vendor/
│   │   │   │   ├── OnboardingForm.jsx
│   │   │   │   ├── ShopProfile.jsx
│   │   │   │   └── ProductCard.jsx
│   │   │   ├── Checkout/
│   │   │   │   ├── CartSummary.jsx
│   │   │   │   └── RazorpayButton.jsx
│   │   │   └── Auth/
│   │   │       ├── Login.jsx
│   │   │       └── Register.jsx
│   │   ├── pages/
│   │   │   ├── DiscoveryPage.jsx    # Map + nearby vendors
│   │   │   ├── VendorDashboard.jsx
│   │   │   ├── ProductCatalog.jsx
│   │   │   └── OrderHistory.jsx
│   │   ├── hooks/
│   │   │   ├── useGeolocation.js    # Browser Geolocation API wrapper
│   │   │   └── useVendors.js        # SWR-based vendor fetching
│   │   ├── api/
│   │   │   └── client.js            # Axios instance with JWT interceptor
│   │   └── App.jsx
│   ├── tailwind.config.js
│   └── package.json
│
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── .env.example
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites

| Requirement | Version |
|---|---|
| Python | 3.10+ |
| Node.js | 18+ |
| Docker + Docker Compose | Latest |
| MongoDB Atlas account | [Free tier](https://www.mongodb.com/atlas) |
| Razorpay account | [Test keys](https://dashboard.razorpay.com) |
| Cloudinary account | [Free tier](https://cloudinary.com) |

---

### Option A — Docker (Recommended)

```bash
git clone https://github.com/your-username/hyperlocal-marketplace.git
cd hyperlocal-marketplace

cp .env.example .env
# Fill in all required values in .env

docker-compose up --build
```

- Backend: `http://localhost:8000`
- Frontend: `http://localhost:5173`

---

### Option B — Manual Setup

#### Backend

```bash
cd backend

python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

pip install -r requirements.txt

cp .env.example .env
# Edit .env (see Environment Variables below)

python manage.py migrate        # runs any relational migrations (auth, sessions)
python manage.py runserver
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Environment Variables

```env
# Django
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# MongoDB Atlas
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/
MONGO_DB_NAME=hyperlocal_db

# JWT
JWT_SECRET_KEY=your-jwt-secret
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=30
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-razorpay-secret
RAZORPAY_WEBHOOK_SECRET=your-webhook-secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Rate Limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW_SECONDS=60
```

---

## 📡 API Reference

### Authentication

#### `POST /api/auth/register/`
Register a new user (buyer or vendor).

**Request:**
```json
{
  "email": "vendor@example.com",
  "password": "SecurePass123!",
  "role": "vendor",
  "full_name": "Rahul Sharma"
}
```

**Response `201 Created`:**
```json
{
  "user_id": "64f2a1...",
  "email": "vendor@example.com",
  "role": "vendor",
  "access_token": "eyJhbGci...",
  "refresh_token": "eyJhbGci..."
}
```

---

#### `POST /api/auth/login/`
Authenticate and receive JWT tokens.

#### `POST /api/auth/token/refresh/`
Exchange a valid refresh token for a new access token.

#### `POST /api/auth/logout/`
Blacklist the provided refresh token.

---

### Vendors

#### `POST /api/vendors/`
Onboard a new vendor with shop profile and geolocation.

**Request:**
```json
{
  "shop_name": "Fresh Harvest Store",
  "description": "Organic vegetables and fruits",
  "category": "grocery",
  "address": "MG Road, Hyderabad",
  "latitude": 17.4126,
  "longitude": 78.2770,
  "operating_hours": {
    "open": "08:00",
    "close": "21:00",
    "days": ["mon", "tue", "wed", "thu", "fri", "sat"]
  },
  "contact_phone": "+91-9876543210"
}
```

**Response `201 Created`:**
```json
{
  "vendor_id": "64f2b3...",
  "shop_name": "Fresh Harvest Store",
  "geo_coordinates": { "lat": 17.4126, "lng": 78.2770 },
  "status": "active",
  "created_at": "2024-11-01T10:22:00Z"
}
```

---

#### `GET /api/vendors/nearby/`
Discover vendors within a radius of the buyer's location.

**Query params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `lat` | `float` | ✅ | Buyer latitude |
| `lng` | `float` | ✅ | Buyer longitude |
| `radius_km` | `float` | ❌ | Search radius in km (default: `5.0`) |
| `category` | `string` | ❌ | Filter by vendor category |
| `page` | `int` | ❌ | Pagination (default: `1`) |

**Example:**
```
GET /api/vendors/nearby/?lat=17.4126&lng=78.2770&radius_km=5&category=grocery
```

**Response `200 OK`:**
```json
{
  "count": 3,
  "results": [
    {
      "vendor_id": "64f2b3...",
      "shop_name": "Fresh Harvest Store",
      "category": "grocery",
      "distance_km": 0.83,
      "geo_coordinates": { "lat": 17.4126, "lng": 78.2770 },
      "operating_hours": { "open": "08:00", "close": "21:00" },
      "is_open_now": true,
      "thumbnail_url": "https://res.cloudinary.com/..."
    }
  ]
}
```

---

#### `GET /api/vendors/:id/`
Retrieve full shop profile for a vendor.

#### `PUT /api/vendors/:id/`
Update shop profile. Requires ownership (vendor can only update their own profile).

#### `DELETE /api/vendors/:id/`
Deactivate a vendor account. Requires ownership.

---

### Products

#### `POST /api/vendors/:vendor_id/products/`
Add a product to the vendor's catalog.

**Request (multipart/form-data):**
```
name=Organic Tomatoes
description=Farm-fresh, pesticide-free
price=45.00
unit=kg
stock_quantity=200
image=<file upload>
```

**Response `201 Created`:**
```json
{
  "product_id": "64f3c1...",
  "name": "Organic Tomatoes",
  "price": 45.00,
  "unit": "kg",
  "image_url": "https://res.cloudinary.com/your-cloud/image/upload/v1/products/tomatoes.webp",
  "vendor_id": "64f2b3..."
}
```

---

#### `GET /api/vendors/:vendor_id/products/`
List all products in a vendor's catalog. Public endpoint.

#### `PUT /api/vendors/:vendor_id/products/:product_id/`
Update a product. Requires ownership.

#### `DELETE /api/vendors/:vendor_id/products/:product_id/`
Remove a product from the catalog. Requires ownership.

---

### Payments

#### `POST /api/orders/`
Create a Razorpay order.

**Request:**
```json
{
  "vendor_id": "64f2b3...",
  "items": [
    { "product_id": "64f3c1...", "quantity": 2 }
  ],
  "delivery_address": "Flat 4B, Jubilee Hills, Hyderabad"
}
```

**Response `201 Created`:**
```json
{
  "order_id": "order_Pxxxxxxxxxxxxxx",
  "razorpay_order_id": "order_Pxxxxxxxxxxxxxx",
  "amount": 9000,
  "currency": "INR",
  "key_id": "rzp_test_xxxxxxxxxxxx"
}
```

---

#### `POST /api/payments/webhook/`
Razorpay webhook endpoint. All events verified via HMAC-SHA256 before processing.

**Handled events:**
- `payment.captured` — mark order as paid
- `payment.failed` — mark order as failed, trigger buyer notification
- `refund.created` — update order to refunded status

---

## 🌍 Geospatial Engine

### Haversine Implementation

Vendor discovery is powered by a custom Haversine-based distance calculator in the Django service layer — no external geospatial library required.

```python
# vendors/services.py

import math
from typing import List, Dict

EARTH_RADIUS_KM = 6371.0

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great-circle distance between two points on Earth.
    Returns distance in kilometres.
    """
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
    )
    return EARTH_RADIUS_KM * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def get_vendors_within_radius(
    buyer_lat: float,
    buyer_lng: float,
    radius_km: float = 5.0,
    category: str = None,
) -> List[Dict]:
    """
    Fetch all vendors from MongoDB, filter by radius using Haversine,
    sort by distance ascending.

    Complexity: O(n) over indexed geo-coordinate documents.
    Pre-filter using a bounding box query in MongoDB to reduce n
    before Haversine computation.
    """
    # 1. Bounding box pre-filter in MongoDB (cheap index scan)
    lat_delta = radius_km / EARTH_RADIUS_KM * (180 / math.pi)
    lng_delta = lat_delta / math.cos(math.radians(buyer_lat))

    query = {
        "latitude":  {"$gte": buyer_lat - lat_delta, "$lte": buyer_lat + lat_delta},
        "longitude": {"$gte": buyer_lng - lng_delta, "$lte": buyer_lng + lng_delta},
        "status": "active",
    }
    if category:
        query["category"] = category

    candidates = db.vendors.find(query)

    # 2. Exact Haversine filter on the reduced candidate set
    results = []
    for vendor in candidates:
        dist = haversine_distance(buyer_lat, buyer_lng, vendor["latitude"], vendor["longitude"])
        if dist <= radius_km:
            results.append({**vendor, "distance_km": round(dist, 2)})

    return sorted(results, key=lambda v: v["distance_km"])
```

### MongoDB Index

The `latitude` and `longitude` fields carry a compound index to make the bounding box pre-filter a fast index scan:

```python
# db/mongo.py — applied once at startup
db.vendors.create_index([("latitude", 1), ("longitude", 1)])
db.vendors.create_index([("category", 1), ("status", 1)])
```

---

## 🔐 Security

### Six Hardened Layers

| # | Layer | Implementation | Details |
|---|---|---|---|
| 1 | **JWT expiry enforcement** | `simplejwt` | Access: 30 min · Refresh: 7 days · Blacklist on logout |
| 2 | **bcrypt password hashing** | `bcrypt` | Work factor 12 — configurable via `BCRYPT_ROUNDS` env var |
| 3 | **Rate limiting** | Custom middleware | Token-bucket: 100 req/min per IP · 429 response on breach |
| 4 | **Ownership permission** | Custom `DRF BasePermission` | Vendors can only write to their own vendor/product documents |
| 5 | **Webhook HMAC verification** | `hmac.compare_digest` | Every Razorpay webhook validated against `RAZORPAY_WEBHOOK_SECRET` |
| 6 | **Input validation** | DRF serializers | Type coercion, range checks, sanitization on all write endpoints |

### Custom Ownership Permission

```python
# auth_app/permissions.py

from rest_framework.permissions import BasePermission

class IsResourceOwner(BasePermission):
    """
    Grants write access only if the requesting JWT user
    is the owner of the vendor resource being modified.
    """
    message = "You do not have permission to modify this resource."

    def has_object_permission(self, request, view, obj):
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        return str(obj.get("owner_id")) == str(request.user.id)
```

### Razorpay Webhook Verification

```python
# payments/razorpay_client.py

import hmac
import hashlib
from django.conf import settings

def verify_webhook_signature(payload_body: bytes, signature: str) -> bool:
    """
    Validate that the webhook event genuinely originated from Razorpay.
    Uses HMAC-SHA256 with the webhook secret.
    """
    expected = hmac.new(
        key=settings.RAZORPAY_WEBHOOK_SECRET.encode(),
        msg=payload_body,
        digestmod=hashlib.sha256,
    ).hexdigest()

    return hmac.compare_digest(expected, signature)
```

### Rate Limiter Middleware

```python
# middleware/rate_limiter.py

import time
from collections import defaultdict
from django.http import JsonResponse

class RateLimiterMiddleware:
    """
    Token-bucket rate limiter: 100 requests per 60-second window per IP.
    """
    def __init__(self, get_response):
        self.get_response = get_response
        self.buckets = defaultdict(lambda: {"tokens": 100, "last_refill": time.time()})

    def __call__(self, request):
        ip = self._get_client_ip(request)
        bucket = self.buckets[ip]
        now = time.time()
        elapsed = now - bucket["last_refill"]

        # Refill tokens proportionally to elapsed time
        bucket["tokens"] = min(100, bucket["tokens"] + elapsed * (100 / 60))
        bucket["last_refill"] = now

        if bucket["tokens"] < 1:
            return JsonResponse(
                {"error": "Rate limit exceeded. Try again shortly."},
                status=429
            )

        bucket["tokens"] -= 1
        return self.get_response(request)

    @staticmethod
    def _get_client_ip(request) -> str:
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
        return forwarded.split(",")[0] if forwarded else request.META.get("REMOTE_ADDR")
```

---

## 🗄️ MongoDB Document Schemas

### Vendor Document

```json
{
  "_id": "ObjectId('64f2b3...')",
  "owner_id": "64e1a2...",
  "shop_name": "Fresh Harvest Store",
  "description": "Organic vegetables and fruits",
  "category": "grocery",
  "address": "MG Road, Hyderabad",
  "latitude": 17.4126,
  "longitude": 78.2770,
  "operating_hours": {
    "open": "08:00",
    "close": "21:00",
    "days": ["mon", "tue", "wed", "thu", "fri", "sat"]
  },
  "contact_phone": "+91-9876543210",
  "thumbnail_url": "https://res.cloudinary.com/...",
  "status": "active",
  "created_at": "2024-11-01T10:22:00Z",
  "updated_at": "2024-11-01T10:22:00Z"
}
```

### Product Document

```json
{
  "_id": "ObjectId('64f3c1...')",
  "vendor_id": "64f2b3...",
  "name": "Organic Tomatoes",
  "description": "Farm-fresh, pesticide-free",
  "price": 45.00,
  "unit": "kg",
  "stock_quantity": 200,
  "image_url": "https://res.cloudinary.com/...",
  "is_available": true,
  "attributes": {
    "origin": "Andhra Pradesh",
    "shelf_life_days": 5
  },
  "created_at": "2024-11-02T08:15:00Z"
}
```

### Order Document

```json
{
  "_id": "ObjectId('64f4d2...')",
  "razorpay_order_id": "order_Pxxxxxxxxxxxxxx",
  "buyer_id": "64e1a2...",
  "vendor_id": "64f2b3...",
  "items": [
    { "product_id": "64f3c1...", "name": "Organic Tomatoes", "qty": 2, "unit_price": 45.00 }
  ],
  "total_amount": 9000,
  "currency": "INR",
  "status": "captured",
  "delivery_address": "Flat 4B, Jubilee Hills, Hyderabad",
  "payment_captured_at": "2024-11-03T14:10:00Z",
  "created_at": "2024-11-03T14:08:00Z"
}
```

---

## 🐳 Docker Setup

### `docker-compose.yml`

```yaml
version: "3.9"

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "8000:8000"
    env_file: .env
    volumes:
      - ./backend:/app
    command: gunicorn core.wsgi:application --bind 0.0.0.0:8000 --workers 4

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "5173:5173"
    env_file: .env
    volumes:
      - ./frontend:/app
    command: npm run dev -- --host

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - backend
      - frontend
```

---

## 🧪 Running Tests

```bash
cd backend

# All tests
python manage.py test

# Specific modules
python manage.py test vendors.tests
python manage.py test payments.tests
python manage.py test auth_app.tests

# With coverage
coverage run manage.py test && coverage report -m
```

**Key test cases covered:**
- Haversine distance accuracy (validated against known coordinate pairs)
- Radius boundary edge cases (vendor exactly at 5.00 km)
- JWT expiry enforcement (expired token rejected with 401)
- Ownership permission (vendor B cannot modify vendor A's products)
- Webhook HMAC verification (tampered payload rejected with 400)
- Rate limiter (101st request in window returns 429)

---

## 🚀 Deployment

### Production Checklist

```bash
# In .env
DEBUG=False
ALLOWED_HOSTS=yourdomain.com

# Collect static files
python manage.py collectstatic

# Run with Gunicorn
gunicorn core.wsgi:application --workers 4 --bind 0.0.0.0:8000 --timeout 60
```

**Recommended production stack:**
- **Nginx** — reverse proxy, SSL termination
- **Gunicorn** — WSGI server (4 workers minimum)
- **MongoDB Atlas** — managed cluster with VPC peering
- **Cloudinary** — media CDN (already integrated)
- **Razorpay Webhooks** — register `https://yourdomain.com/api/payments/webhook/`

---

## 🛣️ Roadmap

- [ ] Native MongoDB `$geoNear` aggregation pipeline to replace bounding box + Haversine
- [ ] Celery + Redis for async order confirmation emails and webhook retry logic
- [ ] Real-time vendor availability via Django Channels (WebSocket)
- [ ] Buyer review and rating system per vendor
- [ ] Analytics dashboard for vendors (daily orders, revenue, top products)
- [ ] Multi-language support (Telugu, Hindi)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit: `git commit -m "feat: describe your change"`
4. Push: `git push origin feat/your-feature`
5. Open a Pull Request

---


<div align="center">
Built with Django · DRF · MongoDB Atlas · PyMongo · JWT · Razorpay · React 19 · Leaflet · Tailwind CSS · Docker
</div>