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

## 🏛️ System Architecture Diagram

```mermaid
flowchart TB
    %% STYLING AND THEME
    classDef sources fill:#2563EB,stroke:#1E40AF,stroke-width:2px,color:#FFFFFF;
    classDef ingestion fill:#EA580C,stroke:#C2410C,stroke-width:2px,color:#FFFFFF;
    classDef backend fill:#16A34A,stroke:#15803D,stroke-width:2px,color:#FFFFFF;
    classDef engine fill:#DC2626,stroke:#991B1B,stroke-width:2px,color:#FFFFFF;
    classDef realtime fill:#9333EA,stroke:#7E22CE,stroke-width:2px,color:#FFFFFF;
    classDef database fill:#475569,stroke:#334155,stroke-width:2px,color:#FFFFFF;
    classDef frontend fill:#0D9488,stroke:#0F766E,stroke-width:2px,color:#FFFFFF;
    classDef users fill:#F59E0B,stroke:#D97706,stroke-width:2px,color:#000000;

    %% LAYER 1: SOURCES
    subgraph L1 ["1. SOURCES LAYER"]
        direction TB
        C1["RTSP Traffic Cameras<br/>(H.264 / H.265 Streams)"]:::sources
        C2["ONVIF Fixed Cameras<br/>(Junction PTZ / City Feeds)"]:::sources
        C3["Simulated Mock Feeds<br/>(Edge Replay Simulator)"]:::sources
    end

    %% LAYER 2: INGESTION
    subgraph L2 ["2. INGESTION LAYER"]
        direction TB
        ADAPTER["Video & Event Ingestion Adapter<br/>• Protocol Normalizer (RTSP / ONVIF / Webhook)<br/>• Standardizes DTO Payload"]:::ingestion
        AI_SVC["External / Pluggable AI Service<br/>• YOLOv8 / DeepStream ANPR<br/>• Vehicle Classification & Bounding Boxes"]:::ingestion
    end

    %% LAYER 6: ENGINE (Sits between Ingestion and DB)
    subgraph L6 ["6. WATCHLIST CORRELATION ENGINE"]
        ENGINE["Watchlist Correlator & Hotlist Matcher<br/>• Instant Hotlist Lookup (Plate / Face / Entity)<br/>• 60-Second Sliding Window Duplicate Suppression<br/>• Suppresses Alert Storms / Avoids Operator Fatigue"]:::engine
    end

    %% LAYER 3: BACKEND / API
    subgraph L3 ["3. BACKEND / API LAYER (Node.js / Express + TypeScript)"]
        direction TB
        API_CAM["/api/cameras (Registry & CRUD)"]:::backend
        API_EVT["/api/events (Detections History)"]:::backend
        API_WL["/api/watchlist (Hotlist Entities)"]:::backend
        API_ALT["/api/alerts (Triage Queue)"]:::backend
        API_DOC["/api/openapi.json (Swagger Docs)"]:::backend
        WS_HUB["WebSocket Hub (/ws/dashboard)<br/>Broadcast & Client State Sync"]:::backend
    end

    %% LAYER 5: DATA LAYER
    subgraph L5 ["5. DATA LAYER (PostgreSQL)"]
        direction TB
        DB_CAM[("CAMERAS")]:::database
        DB_EVT[("EVENTS")]:::database
        DB_WL[("WATCHLIST")]:::database
        DB_ALT[("ALERTS")]:::database
        DB_AUD[("CAMERA_AUDIT_LOG")]:::database
        DB_USR[("USERS")]:::database
    end

    %% LAYER 4: REAL-TIME LAYER
    subgraph L4 ["4. REAL-TIME LAYER"]
        WS_CONN["Persistent WebSocket Connections<br/>(<200ms Latency Broadcast)"]:::realtime
    end

    %% LAYER 7: FRONTEND LAYER
    subgraph L7 ["7. FRONTEND / DASHBOARD LAYER (React 19 + Vite + Tailwind CSS)"]
        direction TB
        UI_GRID["Surveillance Camera Grid<br/>(ANPR Bounding Boxes)"]:::frontend
        UI_MAP["Leaflet GIS Map<br/>(Radar Pulse & Status Pins)"]:::frontend
        UI_FEED["Live Alert Feed<br/>(Ack / Resolve Triage)"]:::frontend
        UI_ROUTE["Vehicle Route Tracer<br/>(Chronological Path History)"]:::frontend
        UI_REG["Camera Registry UI<br/>(Form & JSON Dual Onboarding)"]:::frontend
        UI_WLM["Watchlist Manager<br/>(Stolen / Wanted / Blacklist)"]:::frontend
        UI_EXP["OpenAPI 3.0 Interactive Sandbox"]:::frontend
    end

    %% LAYER 8: USERS
    subgraph L8 ["8. USERS (Role-Based Access Control)"]
        direction LR
        ADMIN["👮 Inspector V. R. Jadeja<br/>[Role: ADMIN]<br/>Full CRUD, Provisioning & Simulator"]:::users
        OPERATOR["👮‍♂️ Officer K. Sharma<br/>[Role: OPERATOR]<br/>Live Monitor, Triage & Route Search"]:::users
    end

    %% DATA FLOW CONNECTIONS
    C1 -->|"RTSP Stream"| ADAPTER
    C2 -->|"ONVIF Metadata"| ADAPTER
    C3 -->|"Synthetic Telemetry"| ADAPTER
    AI_SVC -->|"Detections via REST / Webhook"| ADAPTER

    ADAPTER -->|"Normalized Detection Events"| ENGINE
    ENGINE -->|"1. Check Hotlist Matches"| DB_WL
    ENGINE -->|"2. Write All Sighting Events"| DB_EVT
    ENGINE -->|"3. Insert Alert (if Match & not Suppressed)"| DB_ALT

    ENGINE -->|"Emit New Detections & Alerts"| WS_HUB
    WS_HUB -->|"Broadcast Packets"| WS_CONN

    API_CAM <-->|"Query / Mutate"| DB_CAM
    API_CAM -->|"Log Actions"| DB_AUD
    API_EVT <-->|"Query Sightings"| DB_EVT
    API_WL <-->|"CRUD Hotlist"| DB_WL
    API_ALT <-->|"Triage Status"| DB_ALT

    WS_CONN -->|"Push Live Events & Radar Alerts"| L7
    L7 <-->|"REST API Requests (Axios / Fetch)"| L3

    ADMIN -->|"Admin Privileges (Read/Write/Config)"| L7
    OPERATOR -->|"Operator Privileges (Monitor/Ack/Resolve)"| L7
```

---

## 🗄️ Database Schema / Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    %% ENTITIES AND ATTRIBUTES
    
    CAMERAS {
        varchar camera_id PK "Unique camera identifier (e.g., C001, cam-001)"
        varchar name "Human-readable junction/station name"
        varchar department "Traffic Police / Surveillance Authority"
        numeric latitude "GPS Latitude (Decimal Degrees)"
        numeric longitude "GPS Longitude (Decimal Degrees)"
        varchar camera_type "ANPR | SPEED | SURVEILLANCE | PTZ"
        varchar source_protocol "RTSP | ONVIF | SIMULATED | HLS"
        text stream_endpoint_reference "RTSP URL, HLS m3u8, or Mock URI"
        varchar status "ONLINE | OFFLINE | DEGRADED"
        timestamp last_heartbeat "Timestamp of latest device ping"
        varchar zone "Police Administrative Zone / Sector"
        jsonb storage_metadata "Resolution, FPS, Bitrate, Encoding info"
        timestamp created_at "Record creation timestamp"
        timestamp updated_at "Record update timestamp"
    }

    EVENTS {
        varchar event_id PK "Unique detection event identifier"
        varchar camera_id FK "Reference to origin camera"
        timestamp timestamp "UTC timestamp of AI detection"
        varchar event_type "ANPR | VEHICLE_DETECTION | PERSON_DETECTION"
        varchar vehicle_number "Normalized License Plate (e.g. GJ01XX0001)"
        varchar vehicle_type "SUV | SEDAN | MOTORCYCLE | TRUCK | BUS"
        float confidence "AI recognition confidence (0.00 to 1.00)"
        jsonb bounding_box "{ x, y, width, height, frame_width, frame_height }"
        timestamp created_at "Database insertion timestamp"
    }

    WATCHLIST {
        varchar watchlist_id PK "Unique hotlist record identifier"
        varchar entity_type "VEHICLE | PERSON"
        varchar identifier "Normalized Plate Number or National ID"
        varchar category "STOLEN | BLACKLISTED | WANTED | MISSING"
        text description "FIR Number, Crime notes, Registering Police Station"
        varchar status "ACTIVE | INACTIVE"
        timestamp created_at "Record creation timestamp"
        timestamp updated_at "Record update timestamp"
    }

    ALERTS {
        varchar alert_id PK "Unique security incident alert identifier"
        varchar event_id FK "Reference to triggering detection event"
        varchar watchlist_id FK "Reference to matched hotlist entry"
        varchar camera_id FK "Reference to camera location where matched"
        varchar matched_entity "Target plate or identifier that triggered alert"
        float confidence "Combined AI & matching confidence score"
        timestamp timestamp "Time incident occurred"
        varchar status "NEW | ACKNOWLEDGED | RESOLVED"
        varchar acknowledged_by "User ID or Officer Name who acknowledged"
        varchar resolved_by "User ID or Officer Name who cleared incident"
        timestamp created_at "Alert generated timestamp"
        timestamp updated_at "Alert updated timestamp"
    }

    CAMERA_AUDIT_LOG {
        varchar log_id PK "Unique audit transaction log ID"
        varchar camera_id FK "Reference to modified camera"
        varchar action "ADDED | EDITED | DISABLED | ENABLED | DECOMMISSIONED"
        varchar performed_by "User ID or system service that performed change"
        timestamp timestamp "Time of audit event"
        jsonb details "JSON diff before/after or payload details"
    }

    USERS {
        varchar user_id PK "Unique user identifier"
        varchar email "Officer official department email"
        varchar role "ADMIN | OPERATOR"
        timestamp created_at "Account creation timestamp"
    }

    %% CROW'S FOOT RELATIONSHIPS
    CAMERAS ||--o{ EVENTS : "records / captures (1:0..N)"
    CAMERAS ||--o{ CAMERA_AUDIT_LOG : "has audit history (1:0..N)"
    CAMERAS ||--o{ ALERTS : "is incident location (1:0..N)"
    WATCHLIST ||--o{ ALERTS : "flags / triggers (1:0..N)"
    EVENTS ||--o| ALERTS : "may generate (1:0..1)"
    USERS ||--o{ CAMERA_AUDIT_LOG : "performs change (1:0..N)"
```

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
