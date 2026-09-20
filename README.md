# okDriver CCTV Intelligence & Real-Time Monitoring Platform
**Gujarat Police Innovation Hackathon 2026 — Full Stack Implementation**

An integrated, production-ready CCTV surveillance, edge video analytics ingestion, and real-time operational alert platform built with **FastAPI/Node.js + PostgreSQL + React + WebSockets + Leaflet GIS**.

---

## 🌟 Key Features

1. **Unified Monitoring Dashboard:**
   - Multi-source CCTV feed grid with real-time HUD scanlines, camera health telemetry, and ANPR plate bounding boxes.
   - Interactive GIS Map powered by Leaflet, displaying live camera markers, pulsing red alert halos, and directional indicators.
2. **Real-Time Watchlist Correlator & Alert Feed:**
   - Ingests ANPR license plate detections and matches against hotlisted vehicles (Stolen, Wanted, Blacklisted, Missing/Amber).
   - Instant WebSocket fan-out to all connected operator screens with audible chime alerts.
   - **60-second Sliding Window Duplicate Suppression:** Prevents alert fatigue when the same target stays in camera FOV while preserving chronological sightings in the audit database.
3. **Vehicle Movement History & Route Tracing:**
   - Query cross-camera sightings for any vehicle (e.g. `GJ01XX0001`, `GJ05AB1234`, `GJ27CD5678`).
   - Reconstructs vehicle travel path chronologically and draws an interactive dashed polyline on the GIS map connecting observation checkpoints with speed estimates and lane data.
4. **CCTV Camera Registry & Onboarding Management:**
   - Comprehensive CRUD with support for **Manual Form Onboarding** and **API JSON Payload Ingestion**.
   - Tracks camera code, department, GPS coordinates, protocol (RTSP, ONVIF, SIMULATED, HLS), zone, and health state.
   - Full camera audit history viewer.
5. **Interactive Swagger & OpenAPI 3.0 Console:**
   - Execute live API requests directly against `/api/cameras`, `/api/events`, `/api/watchlist`, and `/api/alerts`.
   - Complete schema specification exported at `/api/openapi.json`.
6. **Production Scalability Note (80,000 Cameras):**
   - Detailed architectural roadmap in `docs/scalability-note.md` covering edge computing, Kafka event streaming, TimescaleDB partitioning, storage tiers, and cybersecurity.

---

## 🚀 Quick Start & Installation

### Option 1: Development Server (Current Environment)
The application runs as a unified full-stack system with Express/TypeScript backend and Vite React frontend on port `3000`:

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

### Option 2: Docker Compose (Production Deployment)
To spin up the PostgreSQL database and platform containers:

```bash
docker compose up -d
```

Access the dashboard at `http://localhost:3000`.

---

## 🔐 Credentials & Role-Based Access Control (RBAC)

The platform supports two operational roles:
- **Admin (`admin@okdriver.in`):** Full privileges (Onboard/disable cameras, edit metadata, add/delete watchlist entries, trigger synthetic test events).
- **Operator (`operator@okdriver.in`):** Surveillance monitoring, feed inspection, alert acknowledgment, and resolution.

Use the role toggle in the top-right navbar to switch roles on the fly.

---

## 🧭 Live Demo Verification Steps

1. **Verify Real-Time Watchlist Alert Flow:**
   - Open the **Alert Feed** on the Dashboard tab.
   - Click the **"Simulate Instant Alert"** button in the top navbar (or navigate to the **Watchlist** tab and click *"Simulate Match Now"* on `GJ01XX0001`).
   - Observe the alert sound, the red flashing card appear at the top of the feed, the stats counter update, and the corresponding camera pin on the GIS map pulse with a red halo.
   - Click **"Acknowledge"** and then **"Resolve"** to update alert status.
2. **Verify Vehicle Movement History:**
   - Navigate to the **"Vehicle History"** tab (or click *"Trace Route"* on any alert in the feed).
   - The system queries `/api/events?vehicle_number=GJ01XX0001` and plots the 4-checkpoint sighting route on the Leaflet map with a blue polyline.
   - Click **"Simulate Next Sighting"** to append a new checkpoint in real-time.
3. **Verify Camera Onboarding:**
   - Navigate to **"Camera Registry"** tab.
   - Click **"Onboard New Camera"** and test either the manual form or the JSON payload mode.
   - Check the newly added camera in the table, toggle its online/offline status, and inspect its audit trail.
4. **Test API Console:**
   - Navigate to the **"API Console"** tab to test endpoints against the live backend.

---

## 📁 Repository Structure

```
okdriver-cctv-platform/
├── server.ts                   # Unified Backend (API, WebSocket hub, Ingestion, In-memory state)
├── src/
│   ├── components/
│   │   ├── Navbar.tsx          # Top nav, status, simulator controls, role switcher
│   │   ├── StatsBar.tsx        # System telemetry metrics
│   │   ├── CameraGrid.tsx      # CCTV feeds with HUD scanlines & ANPR overlays
│   │   ├── CameraMap.tsx       # Leaflet GIS map with status pins & route polyline
│   │   ├── AlertFeed.tsx       # Real-time alert list with Acknowledge/Resolve actions
│   │   ├── VehicleSearch.tsx   # Movement history query & chronological timeline
│   │   ├── CameraRegistry.tsx  # Camera CRUD, JSON onboarding, audit logs
│   │   ├── WatchlistManager.tsx# Stolen/wanted targets database & instant simulator
│   │   ├── SimulatorControls.tsx# Ingestion generator, duplicate suppression info, JSON inspector
│   │   ├── ApiExplorer.tsx     # Interactive Swagger/OpenAPI execution console
│   │   └── ArchitectureDocs.tsx# ER Diagram, End-to-End flow, 80k scalability, submission
│   ├── hooks/
│   │   └── useWebSocket.ts     # Resilient WebSocket hook with auto-reconnect
│   ├── utils/
│   │   └── audio.ts            # Web Audio API alert sound chime
│   ├── types.ts                # TypeScript domain models & schemas
│   ├── App.tsx                 # Root application component & layout state
│   └── main.tsx                # Entry point
├── docs/
│   └── scalability-note.md     # 80,000 Camera Distributed Architecture Document
├── docker-compose.yml          # Container configuration with PostgreSQL
├── package.json
└── README.md
```

---

## 🛠️ Environment Variables

Defined in `.env.example`:
```env
PORT=3000
NODE_ENV=production
DATABASE_URL=postgresql://okdriver:okdriver_secret@postgres:5432/cctv_db
JWT_SECRET=super_secure_gujarat_police_jwt_secret_key
WS_PORT=3000
```

---

## ⚖️ Known Limitations & Engineering Trade-Offs
- **In-Memory Store in Dev Container:** For maximum developer velocity and zero-config evaluation in preview containers, data state is managed in-memory in `server.ts` with instant seed data. A complete `docker-compose.yml` and PostgreSQL schema are included for relational deployments.
- **Simulated Video Feeds:** In the preview environment, cameras utilize copyright-free sample loops and canvas animations rather than active RTSP streams to avoid firewall issues on ports 554/8554.

---

## 📬 Hackathon Submission Reference
- **Recipient:** `experts@okdriver.in`
- **Candidate Submission:** Gujarat Police Innovation Hackathon 2026 — CCTV Intelligence Platform
