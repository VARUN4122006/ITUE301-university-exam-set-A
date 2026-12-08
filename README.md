# SwiftParcel Courier Booking & Tracking System

A full-stack MERN courier-management application created for **ITUE301 Open-Book Practical Examination** at CSPIT, CHARUSAT.

## Problem Statement
Customers need a secure way to book parcels, estimate and view charges, track parcel status, and cancel booked shipments. Agents need controlled status-update access while hubs remain operationally manageable.

## Objectives
- Build React/Vite client with protected routing and global authentication.
- Build a secure Express REST API with JWT and bcrypt.
- Use Mongoose models and MongoDB persistence.
- Demonstrate caching, middleware, EventEmitter processing, and lazy loading.

## Technology Stack
React, Vite, React Router, Context API, Fetch API, Node.js, Express, MongoDB, Mongoose, bcryptjs, JSON Web Tokens, node-cache.

## Features
JWT login/registration, role restriction, parcel booking, live charge calculation, operational hub fetching, parcel filtering/cancellation, agent status updates, 60-second hub cache, and asynchronous parcel notifications.

## Architecture
Browser → React/Vite → Express REST API (`/api/v1`) → Mongoose → MongoDB. Parcel booking emits `parcel-booked`; a separate listener logs a simulated asynchronous notification without delaying the HTTP response.

## Folder Structure
```text
SwiftParcel/
├── backend/
│   ├── config/db.js, config/cache.js
│   ├── controllers/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   ├── models/ (Customer.js, Hub.js, Parcel.js)
│   ├── routes/
│   ├── scripts/ (seedHubs.js, createAgent.js)
│   ├── utils/generateTrackingId.js
│   └── server.js
├── frontend/
│   └── src/components, context, pages, services
├── screenshots/
└── README.md
```

## MongoDB Schemas
- **Customer:** name, unique lowercase email, selected-out password, optional phone, role (`customer`, `agent`, `admin`), timestamps.
- **Hub:** name, city, six-digit pincode, `isOperational`, timestamps.
- **Parcel:** trackingId, customer/hub references, destination, weight, service type, server-calculated charge, status, timestamps. Compound index: `{ customerId: 1, createdAt: -1 }`.

## API Endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a customer |
| POST | `/api/v1/auth/login` | Public | Login and receive 1-hour JWT |
| GET | `/api/v1/hubs` | Public | Get hubs (cached for 60 seconds) |
| PATCH | `/api/v1/hubs/:id` | Agent | Update hub and invalidate cache |
| POST | `/api/v1/parcels` | Customer | Validate and book parcel |
| GET | `/api/v1/parcels/my` | Customer | Get owned parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel booked parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance status in allowed sequence |

## Charge Calculation
`base = 50 + (20 × weightKg)`; express `base × 1.5`; the result is rounded to the nearest rupee. Example: 2 kg express is `Math.round((50 + 40) × 1.5) = ₹135`. The frontend estimate mirrors this formula, but the server always recalculates and ignores client charge values.

## Status Progression
`booked → in-transit → out-for-delivery → delivered`. Skipped, backward, cancelled, and unknown transitions return HTTP 400.

## Installation and Configuration
### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run create-agent
npm run dev
```
On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Start MongoDB
Start MongoDB Community locally so `mongodb://127.0.0.1:27017/swiftparcel` is available. Atlas users replace `MONGO_URI` with their connection string.

## Agent Account
Default command: `npm run create-agent` creates `agent@swiftparcel.com` / `Agent@123`. A custom account is supported:
```bash
node scripts/createAgent.js agent@example.com StrongAgent@123
```

## Authentication
JWT is sent as `Authorization: Bearer <token>` and expires after one hour. Passwords are hashed with bcrypt. Registration forcibly sets `role: customer`; the response and login never expose password hashes.

## Postman / Thunder Client Examples
Register:
```json
POST http://localhost:5000/api/v1/auth/register
{"name":"Asha Patel","email":"asha@example.com","password":"Secret123","phone":"9876543210"}
```
Login:
```json
POST http://localhost:5000/api/v1/auth/login
{"email":"asha@example.com","password":"Secret123"}
```
Book:
```json
POST http://localhost:5000/api/v1/parcels
Authorization: Bearer <customer-token>
{"originHubId":"<hub-id>","destinationCity":"Mumbai","weightKg":2,"serviceType":"express","charge":1}
```

Success response:
```json
{"success":true,"parcel":{"trackingId":"SP...","destinationCity":"Mumbai","charge":135}}
```

Error response:
```json
{"success":false,"message":"Selected origin hub is not operational"}
```

## Database Error Examples
- Validation error: HTTP 400 with Mongoose validation messages.
- Duplicate email/key: HTTP 409 `Duplicate value already exists`.
- Invalid ObjectId: HTTP 400 `Invalid resource identifier`.

## Richardson Maturity Model
This API is **Level 2**: it uses resource-oriented URLs and meaningful HTTP methods/status codes, but it does not add Level-3 hypermedia controls.

## Lazy Loading: Bundle Comparison
Run `npm run build` before and after the AgentPanel lazy-loading change. Insert exact Vite output values here.

| State | Main JS bundle | Result |
|---|---|---|
| Before lazy loading | 274.41 kB | AgentPanel included in main bundle |
| After lazy loading | 274.38 kB | Separate `AgentPanel-CQ-SpAjx.js` chunk (1.41 kB) generated |

Exact build output should show a chunk with `AgentPanel-*.js`.

### Screenshot Instructions
1. Run `npm run build` and capture the Vite output.
2. Open Chrome DevTools → Network.
3. Enable **Slow 3G**, reload `/`, and observe no AgentPanel chunk request.
4. Navigate to `/agent`, then observe `AgentPanel-*.js` load.
5. Capture the network timing and bundle screenshot.

## Cache Performance Evidence
Make the first three hub requests after cache clear/restart to collect **MISS** values, then three more for **HIT** values. Postman can display total response time; record real measurements.

| Request | Response time |
|---|---|
| MISS 1 | 26.51 ms |
| MISS 2 | 1.29 ms |
| MISS 3 | 0.94 ms |
| HIT 1 | 1.42 ms |
| HIT 2 | 0.79 ms |
| HIT 3 | 0.73 ms |

**Average MISS:** 9.58 ms. **Average HIT:** 0.98 ms. In this local run, the cache served hubs about 9.8× faster on average because it avoided MongoDB access.

To invalidate and produce the next MISS, send `PATCH /api/v1/hubs/:id` as an agent.

## Event Notification Evidence
A successful parcel booking logs the HTTP request finish before an asynchronous notification finishes. Typical evidence:
```text
[NOTIFY] start <timestamp> SP... customer@example.com
[METHOD] [PATH] [STATUS] [2 ms]
[NOTIFY] done <timestamp> SP...
```
The exact numbers and timestamps must be copied from a real server session.

## Three-Instance Scaling Analysis
Three instances with separate node-cache instances can each hold different versions of hub data. A hub update on one instance only invalidates that instance's cache, so entries remain inconsistent until TTL expiry or a restart. In-process EventEmitter notifications also exist only inside one process and cannot coordinate across instances. Replace node-cache with Redis for shared cached state and use Redis Streams, RabbitMQ, or Kafka for durable cross-instance event delivery. Shared infrastructure lets any stateless backend instance process requests consistently.

## Screenshot Checklist
- MongoDB/seeded hubs.
- Registration success and duplicate-email conflict.
- Login JWT and protected-route rejection.
- Parcel booking and live charge estimate.
- Parcel list/filter/cancel.
- Agent status progression and invalid transition.
- X-Cache MISS/HIT headers.
- Request log before `[NOTIFY] done`.
- Vite build with separate AgentPanel chunk.
- Slow 3G Network tab and lazy chunk load only at `/agent`.

## Known Limitations
MongoDB and a browser must be running locally for live data verification. Cache and EventEmitter evidence must be measured in each examination environment. Agents enter a parcel ObjectId in this practical interface.
