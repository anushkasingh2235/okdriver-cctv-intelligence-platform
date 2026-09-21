# okDriver CCTV Intelligence Platform — Architecture & Database Diagrams

This document contains the official **System Architecture Diagram** and **Entity-Relationship (ER) Schema** for the okDriver CCTV Monitoring & Video Analytics Platform (Gujarat Police Innovation Hackathon 2026).

---

## 1. System Architecture Diagram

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

    %% LEGEND
    subgraph LEGEND ["DIAGRAM COLOR LEGEND"]
        direction LR
        LG1["Sources (Blue)"]:::sources
        LG2["Ingestion (Orange)"]:::ingestion
        LG3["Engine (Red)"]:::engine
        LG4["Backend (Green)"]:::backend
        LG5["Real-Time (Purple)"]:::realtime
        LG6["Database (Slate)"]:::database
        LG7["Frontend (Teal)"]:::frontend
        LG8["Users (Amber)"]:::users
    end
```

---

## 2. Database Schema / Entity-Relationship (ER) Diagram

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

## 3. Cardinality & Business Rules Matrix

| Source Table | Relationship | Target Table | Cardinality | Business Rule Enforced |
| :--- | :---: | :--- | :---: | :--- |
| `CAMERAS` | ➔ | `EVENTS` | **`1 : 0..N`** | One camera records many vehicle/ANPR detection events over time. |
| `CAMERAS` | ➔ | `CAMERA_AUDIT_LOG` | **`1 : 0..N`** | Every camera configuration update or status change creates an immutable audit trail entry. |
| `EVENTS` | ➔ | `ALERTS` | **`1 : 0..1`** | A detection event generates **at most one** alert when matched against the watchlist. If the 60-second sliding window suppression is active, no duplicate alert row is created. |
| `WATCHLIST` | ➔ | `ALERTS` | **`1 : 0..N`** | A single hotlisted vehicle (e.g., Stolen Scorpio `GJ01XX0001`) can trigger alerts across multiple camera locations. |
| `CAMERAS` | ➔ | `ALERTS` | **`1 : 0..N`** | A high-traffic junction camera can log multiple distinct vehicle hotlist hits. |
| `USERS` | ➔ | `CAMERA_AUDIT_LOG` | **`1 : 0..N`** | Administrators and Operators are audited for camera onboarding and configuration changes (`performed_by`). |
