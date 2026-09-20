# Scalability & Production Architecture Note (80,000 CCTV Camera Scale)
**Assignment Deliverable — okDriver CCTV Monitoring Platform**
*Target: Gujarat Police Innovation Hackathon 2026 Problem Statement*

---

## 1. Executive Summary & Scale Targets
Scaling an integrated CCTV surveillance and video analytics platform to **80,000 concurrent cameras** across Gujarat (Ahmedabad, Surat, Vadodara, Rajkot, Gandhinagar, and state transit highways) requires moving from a centralized monolith to a **three-tier distributed architecture: Edge → Regional POPs → Central Command Cloud**.

### Target Metrics
- **Active Cameras:** 80,000 streams (ANPR, PTZ, Speed Domes, Fixed Junctions).
- **Ingestion Velocity:** ~50 ANPR vehicle events/day/camera = **4,000,000 detection records/day** (peak rate: ~15,000 events/sec during rush hours).
- **Alert Latency Target:** Sub-500ms from edge optical character match to control room operator screen.
- **Bandwidth Constraint:** Direct ingestion of 80,000 1080p H.264 streams would consume **~320 Gbps of WAN transit**, which is financially and physically prohibitive. Edge-to-cloud data reduction is therefore mandatory.

---

## 2. Three-Tier Distributed Topology

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. EDGE TIER (Junction / Pole Boxes - 80,000 Nodes)                         │
│  • Edge AI Accelerators (Nvidia Jetson Orin Nano / RK3588)                  │
│  • Optical Character Recognition (ANPR) & YOLO-v10 Object Localization      │
│  • Motion Gating: 0 bandwidth streamed when no vehicular motion detected     │
│  • Emits: Lightweight JSON Metadata (~2KB/event) over 4G/5G/Fiber            │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ HTTPS / mTLS
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2. REGIONAL TIER (6-8 District Data Centers: Ahmedabad, Surat, etc.)       │
│  • District WebRTC / HLS Media Relays (MediaSoup / Janus Gateway)           │
│  • On-Demand Transcoding: 720p/15fps default; 1080p/30fps upon Active Alert  │
│  • Secondary GPU Cluster: Cross-camera Re-Identification (Re-ID)            │
│  • Local Hot Buffer: 7 days of rolling video stored on local NVMe SAN        │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Kafka Topics
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3. CENTRAL PLATFORM CLUSTER (State Police Command HQ)                        │
│  • Distributed Ingestion Cluster (FastAPI / Node async microservices)        │
│  • Apache Kafka Event Bus (16 partitions per district topic)                 │
│  • Redis In-Memory Watchlist Cache: O(1) matching in < 1ms                  │
│  • TimescaleDB / PostgreSQL Hypertable Partitioning                          │
│  • WebSocket Hub: Horizontal push to 500+ simultaneous dispatchers           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Bandwidth Optimization & Stream Strategy
1. **Edge Pre-filtering & Metadata-First:**
   - Raw video stays at the edge box. The edge node extracts license plate strings, vehicle classification (car, bike, truck), confidence, and a tight 200x200 JPEG crop of the plate.
   - Bandwidth consumption drops by **>94%**, converting raw 4 Mbps video to a bursty ~15 Kbps metadata average.
2. **Adaptive Bitrate Live Viewing:**
   - Video is only streamed across the WAN when an operator selects a camera or when an active high-priority alert fires.
   - Feeds stream via low-latency WebRTC (sub-200ms latency) or HLS for multi-viewer broadcast.

---

## 4. Message Queuing & High-Throughput Ingestion
1. **Apache Kafka Event Streaming:**
   - Ingestion endpoints push detection payloads directly into Kafka topics: `cctv.events.anpr.gujarat`.
   - Topics are partitioned by `district_id` and `camera_zone` to ensure ordering per highway corridor while allowing horizontal consumer scaling.
2. **Redis In-Memory Hotlist & Duplicate Suppression:**
   - Watchlist plates are held in a Redis Set / Hash with bloom filters.
   - **Sliding Window Duplicate Suppression:** When target `GJ01XX0001` is detected on `C001`, Redis writes key `alert:lock:GJ01XX0001:C001` with `EX 60`. If the key exists, the alert generation is suppressed while the event is still queued for route history logging.

---

## 5. Database Partitioning & Time-Series Storage
1. **PostgreSQL + TimescaleDB Extension:**
   - The `events` table is partitioned into weekly hypertables based on `detected_at`.
   - Compression policies compress chunks older than 14 days by 90% using columnar compression.
2. **Indexing Architecture:**
   - **B-Tree Index** on `(vehicle_number, detected_at DESC)` ensures queries for vehicle movement history (like `GJ01XX0001`) return within **<25ms** across hundreds of millions of historical rows.
   - **BRIN (Block Range Index)** on `detected_at` for high-speed chronological scans with minimal index storage footprint.

---

## 6. Tiered Storage Lifecycle (Compliance vs. Cost)
- **Hot Tier (0 – 14 days):** NVMe SSDs in regional hubs. Fast playback for immediate incident investigation.
- **Warm Tier (15 – 90 days):** S3 Standard / Ceph Object Store. Compressed 720p H.265 video footage.
- **Cold Tier (90 – 365+ days):** AWS S3 Glacier Flexible / Deep Archive. Retained for legal prosecution and statutory compliance at fractional cost ($0.00099 per GB/month).

---

## 7. High Availability (HA) & Disaster Recovery (DR)
- **Active-Active Stateless API Nodes:** Deployed in Kubernetes (EKS/GKE) with Horizontal Pod Autoscaler (HPA) triggered by CPU & Kafka consumer lag.
- **Database High Availability:** Patroni-managed PostgreSQL cluster with synchronous replication to an in-region replica and asynchronous replication to a DR data center. RPO = 0, RTO < 30 seconds.

---

## 8. Cybersecurity & Zero Trust Hardening
- **Network Segmentation:** CCTV cameras sit on isolated physical VLANs without default gateway internet access.
- **Mutual TLS (mTLS):** Edge devices and regional hubs communicate with central ingestion services using x509 client certificates issued by Gujarat Police private PKI.
- **Immutable Audit Trail:** All operator queries, watchlist alterations, and camera status overrides are logged into an append-only `audit_log` table with HMAC signatures.

---

## 9. Infrastructure Cost Shape Analysis
Where the budget actually goes at 80,000 camera scale:
1. **GPU Inference (Edge & Cloud Re-ID):** ~55% of recurring expenditure. Edge accelerators lower centralized GPU server requirements from thousands of A100s to a targeted cluster of 32 L4/L40S GPUs for secondary verification.
2. **Video & Snapshot Storage:** ~30% of expenditure. Tiered cold archiving saves millions annually versus uncompressed SAN arrays.
3. **Bandwidth / Transit:** ~8% of expenditure (drastically minimized via edge pre-filtering).
4. **Stateless Backend & DB Compute:** ~7% of expenditure. Highly optimized Go/FastAPI/Node microservices and partitioned PostgreSQL scale effortlessly on standard multi-core VMs.
