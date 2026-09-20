import React, { useState } from 'react';
import {
  Layers,
  Database,
  Server,
  Cpu,
  Shield,
  FileText,
  Copy,
  Check,
  ExternalLink,
  GitBranch,
  Network,
  Activity,
  Boxes,
  Mail,
} from 'lucide-react';

export const ArchitectureDocs: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'er' | 'architecture' | 'scalability' | 'submission'>('er');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyEmailText = () => {
    const text = `To: experts@okdriver.in
Subject: Full Stack Developer Hackathon Submission | okDriver CCTV Monitoring Platform

Dear okDriver Review Team,

I have completed the prototype and full system architecture for the Integrated CCTV Monitoring, Video Analytics, and Real-Time Alert Platform (Gujarat Police Innovation Hackathon 2026 problem statement).

1. Deliverables Summary:
- Live Platform & Dashboard: Working prototype running with real-time WebSockets, Leaflet GIS mapping, CCTV feeds, Watchlist matching, and duplicate suppression.
- Video Sources: Integrated 8 representative camera streams across Gujarat (Ahmedabad SG Highway, RTO Subhash Bridge, Gandhinagar CH-3, ISKCON Flyover, Kalupur, Surat, Vadodara, Sanand Toll).
- Vehicle Movement History: Tested with GJ01XX0001 (chronological route plotted on GIS map with 4 checkpoints).
- Real-Time Watchlist Correlator: Instant alert generation on ANPR hit, with 60-second duplicate suppression guard.
- REST API & OpenAPI 3.0: Full Swagger spec and endpoints (/cameras, /events, /watchlist, /alerts, /stats).
- Docker Compose & PostgreSQL Schema: Ready to run via 'docker compose up'.
- Scalability Note: 80,000 camera distributed architecture (edge pre-filtering, regional GPU inference, Kafka/Redis event streaming, hot/warm/cold storage tiers).

2. Demo Credentials:
- Admin Role: admin@okdriver.in / admin123
- Operator Role: operator@okdriver.in / operator123

Thank you,
Full Stack Candidate`;

    navigator.clipboard.writeText(text);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            System Architecture, ER Diagrams & Production Scalability
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Documentation artifacts and submission deliverables for Gujarat Police Hackathon 2026 (Sections 1, 6, 12, 14)
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          {[
            { id: 'er', label: 'ER Diagram & Schema', icon: Database },
            { id: 'architecture', label: 'End-to-End Pipeline', icon: Network },
            { id: 'scalability', label: '80,000 Camera Scalability', icon: Cpu },
            { id: 'submission', label: 'Submission Checklist & Email', icon: Mail },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSel = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-all ${
                  isSel ? 'bg-slate-800 text-cyan-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-tab 1: ER Diagram */}
      {activeSubTab === 'er' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                PostgreSQL Relational Schema & Entity-Relationship Architecture
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Foreign key constraints, indexing strategies, and JSONB payload partitioning
              </p>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded border border-emerald-800">
              6 Core Tables • 3 Foreign Keys • B-Tree & GIN Indexes
            </span>
          </div>

          {/* ASCII / Visual Representation of ER Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
            {/* Cameras Table */}
            <div className="bg-slate-950 border border-cyan-800/80 rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between border-b border-cyan-900/60 pb-2 mb-2 font-bold text-cyan-400">
                <span>cameras</span>
                <span className="text-[10px] text-slate-400">Registry</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-200 font-bold">
                  <span>id (PK)</span>
                  <span className="text-slate-500">UUID</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>camera_code (UQ)</span>
                  <span className="text-slate-500">varchar(32)</span>
                </div>
                <div className="flex justify-between"><span>name</span><span className="text-slate-500">varchar(255)</span></div>
                <div className="flex justify-between"><span>department</span><span className="text-slate-500">varchar(128)</span></div>
                <div className="flex justify-between text-cyan-300"><span>latitude / longitude</span><span className="text-slate-500">float</span></div>
                <div className="flex justify-between"><span>camera_type</span><span className="text-slate-500">varchar(32)</span></div>
                <div className="flex justify-between"><span>protocol</span><span className="text-slate-500">varchar(32)</span></div>
                <div className="flex justify-between text-slate-500"><span>stream_url</span><span className="text-slate-500">text (masked)</span></div>
                <div className="flex justify-between text-amber-400"><span>status</span><span className="text-slate-500">enum</span></div>
                <div className="flex justify-between"><span>last_heartbeat</span><span className="text-slate-500">timestamp</span></div>
                <div className="flex justify-between"><span>zone</span><span className="text-slate-500">varchar(64)</span></div>
              </div>
            </div>

            {/* Events Table */}
            <div className="bg-slate-950 border border-blue-800/80 rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-900/60 pb-2 mb-2 font-bold text-blue-400">
                <span>events</span>
                <span className="text-[10px] text-slate-400">AI Detections</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-200 font-bold"><span>id (PK)</span><span className="text-slate-500">UUID</span></div>
                <div className="flex justify-between text-cyan-400"><span>camera_id (FK)</span><span className="text-slate-500">UUID → cameras</span></div>
                <div className="flex justify-between"><span>event_type</span><span className="text-slate-500">varchar(32)</span></div>
                <div className="flex justify-between text-emerald-400 font-bold"><span>vehicle_number</span><span className="text-slate-500">varchar(32) [IDX]</span></div>
                <div className="flex justify-between"><span>confidence</span><span className="text-slate-500">float</span></div>
                <div className="flex justify-between text-amber-300"><span>bounding_box</span><span className="text-slate-500">jsonb</span></div>
                <div className="flex justify-between text-amber-300"><span>raw_payload</span><span className="text-slate-500">jsonb</span></div>
                <div className="flex justify-between text-cyan-300"><span>detected_at</span><span className="text-slate-500">timestamp [IDX]</span></div>
              </div>
            </div>

            {/* Watchlist Table */}
            <div className="bg-slate-950 border border-purple-800/80 rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between border-b border-purple-900/60 pb-2 mb-2 font-bold text-purple-400">
                <span>watchlist</span>
                <span className="text-[10px] text-slate-400">Hotlist Rules</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-200 font-bold"><span>id (PK)</span><span className="text-slate-500">UUID</span></div>
                <div className="flex justify-between"><span>entity_type</span><span className="text-slate-500">varchar(32)</span></div>
                <div className="flex justify-between text-emerald-400 font-bold"><span>identifier (UQ)</span><span className="text-slate-500">varchar(64) [IDX]</span></div>
                <div className="flex justify-between text-rose-400"><span>reason</span><span className="text-slate-500">varchar(64)</span></div>
                <div className="flex justify-between text-amber-300"><span>metadata</span><span className="text-slate-500">jsonb (FIR, police)</span></div>
                <div className="flex justify-between text-emerald-400"><span>active</span><span className="text-slate-500">boolean</span></div>
                <div className="flex justify-between"><span>created_at</span><span className="text-slate-500">timestamp</span></div>
              </div>
            </div>

            {/* Alerts Table */}
            <div className="bg-slate-950 border border-red-800/80 rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between border-b border-red-900/60 pb-2 mb-2 font-bold text-red-400">
                <span>alerts</span>
                <span className="text-[10px] text-slate-400">Operational Hits</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-200 font-bold"><span>id (PK)</span><span className="text-slate-500">UUID</span></div>
                <div className="flex justify-between text-blue-400"><span>event_id (FK)</span><span className="text-slate-500">UUID → events</span></div>
                <div className="flex justify-between text-purple-400"><span>watchlist_id (FK)</span><span className="text-slate-500">UUID → watchlist</span></div>
                <div className="flex justify-between text-cyan-400"><span>camera_id (FK)</span><span className="text-slate-500">UUID → cameras</span></div>
                <div className="flex justify-between text-emerald-400 font-bold"><span>matched_identifier</span><span className="text-slate-500">varchar(64)</span></div>
                <div className="flex justify-between text-amber-400"><span>status</span><span className="text-slate-500">enum (new, ack, res)</span></div>
                <div className="flex justify-between text-slate-400"><span>acknowledged_by (FK)</span><span className="text-slate-500">UUID → users</span></div>
                <div className="flex justify-between"><span>created_at / resolved_at</span><span className="text-slate-500">timestamp</span></div>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 font-bold text-slate-300">
                <span>users</span>
                <span className="text-[10px] text-slate-400">RBAC Security</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-200 font-bold"><span>id (PK)</span><span className="text-slate-500">UUID</span></div>
                <div className="flex justify-between text-cyan-300"><span>email (UQ)</span><span className="text-slate-500">varchar(255)</span></div>
                <div className="flex justify-between text-slate-500"><span>password_hash</span><span className="text-slate-500">varchar(255) (bcrypt)</span></div>
                <div className="flex justify-between text-amber-400 font-bold"><span>role</span><span className="text-slate-500">enum (admin, operator)</span></div>
                <div className="flex justify-between"><span>created_at</span><span className="text-slate-500">timestamp</span></div>
              </div>
            </div>

            {/* Audit Log Table */}
            <div className="bg-slate-950 border border-emerald-800/80 rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between border-b border-emerald-900/60 pb-2 mb-2 font-bold text-emerald-400">
                <span>audit_log</span>
                <span className="text-[10px] text-slate-400">Compliance Trail</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-200 font-bold"><span>id (PK)</span><span className="text-slate-500">UUID</span></div>
                <div className="flex justify-between text-slate-300"><span>user_id (FK)</span><span className="text-slate-500">UUID → users</span></div>
                <div className="flex justify-between text-cyan-300 font-bold"><span>action</span><span className="text-slate-500">varchar(64)</span></div>
                <div className="flex justify-between"><span>entity_type / id</span><span className="text-slate-500">varchar / UUID</span></div>
                <div className="flex justify-between text-amber-300"><span>details</span><span className="text-slate-500">jsonb</span></div>
                <div className="flex justify-between"><span>timestamp</span><span className="text-slate-500">timestamp [IDX]</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 2: End-to-End Pipeline Architecture */}
      {activeSubTab === 'architecture' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Network className="w-4 h-4 text-cyan-400" />
              End-to-End Pipeline Flow (Sources → AI Ingestion → Matcher → Real-Time WebSockets → UI)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Fulfilling Section 11 & Section 14 Deliverable: Architecture Diagram
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs overflow-x-auto text-slate-300 leading-relaxed">
            <pre className="text-cyan-300">
{`
[ 1. HETEROGENEOUS VIDEO SOURCES ]
┌─────────────────────────┐  ┌─────────────────────────┐  ┌─────────────────────────┐
│ RTSP Traffic Junctions  │  │ ONVIF PTZ Speed Domes   │  │ Simulated CCTV Feeds    │
│ (Ahmedabad SG Highway)  │  │ (Gandhinagar CH-3)      │  │ (RTO Checkpoint / Toll) │
└────────────┬────────────┘  └────────────┬────────────┘  └────────────┬────────────┘
             │                            │                            │
             └────────────────────────────┼────────────────────────────┘
                                          ▼
[ 2. EDGE FILTERING & INFERENCE NODE ]
┌───────────────────────────────────────────────────────────────────────────────────┐
│  • Local Motion Detection & Plate Region Localization (YOLO / TensorRT)           │
│  • Edge ANPR Extraction (Character OCR, Bounding Box, Timestamp, Confidence)      │
│  • Event Serialization: JSON detection payload with cryptographic camera ID       │
└─────────────────────────────────────────┬─────────────────────────────────────────┘
                                          ▼ POST /api/events
[ 3. INGESTION & VALIDATION ENGINE ]
┌───────────────────────────────────────────────────────────────────────────────────┐
│  • Schema Validation (Pydantic / TypeScript types)                                │
│  • Rate Limiting & Camera Heartbeat Touch                                         │
│  • Storage: PostgreSQL events table partitioned by time range                     │
└─────────────────────────────────────────┬─────────────────────────────────────────┘
                                          ▼
[ 4. SYNCHRONOUS WATCHLIST CORRELATOR (matcher.py) ]
┌───────────────────────────────────────────────────────────────────────────────────┐
│  • Hotlist Memory Lookup: Compare clean plate (e.g. GJ01XX0001) against watchlist │
│  • DUPLICATE SUPPRESSION GUARD:                                                   │
│    Check if alert for (watchlist_id + camera_id) was issued in last 60 seconds   │
│    --> If suppressed: Increment metric, suppress alert, log event only           │
│    --> If fresh match: Insert into alerts table (status: NEW)                     │
└─────────────────────────────────────────┬─────────────────────────────────────────┘
                                          ▼
[ 5. REAL-TIME BROADCAST LAYER ]
┌───────────────────────────────────────────────────────────────────────────────────┐
│  • WebSocket Connection Manager (/ws/dashboard)                                   │
│  • Fan-out broadcast: NEW_ALERT, NEW_DETECTION_EVENT, CAMERA_STATUS_UPDATE        │
│  • Zero page refresh operational reactivity                                       │
└─────────────────────────────────────────┬─────────────────────────────────────────┘
                                          ▼
[ 6. OPERATOR DASHBOARD & GIS CLIENT ]
┌───────────────────────────────────────────────────────────────────────────────────┐
│  • CameraGrid: Active surveillance feeds with scanlines & ANPR bounding boxes     │
│  • CameraMap: Leaflet GIS pins with alert radar pings & vehicle route tracing     │
│  • AlertFeed: Live prioritized queue with 1-click Acknowledge & Resolve actions   │
│  • VehicleSearch: Multi-camera chronological journey reconstruction               │
└───────────────────────────────────────────────────────────────────────────────────┘
`}
            </pre>
          </div>
        </div>
      )}

      {/* Sub-tab 3: 80,000 Camera Scalability Note */}
      {activeSubTab === 'scalability' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Production Scalability Note: 80,000 Camera Distributed Architecture
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Full analysis for Section 6 & 12 (Gujarat Police Innovation Hackathon 2026)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="font-bold text-cyan-400 uppercase tracking-wider">1. Three-Tier Topology</h4>
              <p className="text-slate-300 leading-relaxed">
                <strong>Edge (On-Premise / Pole):</strong> Compact edge computing modules (e.g. Jetson Orin) execute motion detection and ANPR character extraction locally. High-resolution raw video never saturates transit links; only lightweight metadata events (~2KB) cross the WAN.
              </p>
              <p className="text-slate-300 leading-relaxed">
                <strong>Regional Nodes (District HQ):</strong> 6-8 district clusters (Ahmedabad, Surat, Rajkot, Vadodara, Gandhinagar) aggregate local RTSP feeds, host WebRTC gateways, and run batch re-identification GPU workers.
              </p>
              <p className="text-slate-300 leading-relaxed">
                <strong>Central Cloud Platform (State HQ):</strong> Stateless API clusters correlate watchlist queries, persist historical journeys, and serve command room dashboards.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="font-bold text-cyan-400 uppercase tracking-wider">2. Message Queue & Event Streaming</h4>
              <p className="text-slate-300 leading-relaxed">
                <strong>Apache Kafka / RabbitMQ:</strong> Ingestion endpoints decouple from database persistence. Partitioned Kafka topics (e.g., <code>events.anpr.gujarat</code>) buffer up to 15,000 events/second during peak commute hours.
              </p>
              <p className="text-slate-300 leading-relaxed">
                <strong>Redis In-Memory Cache:</strong> Active watchlist plates and the duplicate suppression sliding window (60s) reside in Redis key-value pairs with automatic TTL, enabling O(1) matching in &lt;1ms without hammering PostgreSQL.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="font-bold text-cyan-400 uppercase tracking-wider">3. Database Sharding & Time-Series</h4>
              <p className="text-slate-300 leading-relaxed">
                <strong>TimescaleDB Extension:</strong> At 80k cameras emitting ~50 events/day/cam, the system ingests 4,000,000 records daily. Automated PostgreSQL table partitioning by week with BRIN (Block Range) indexes on <code>detected_at</code> and B-Tree on <code>vehicle_number</code> ensures vehicle route lookups execute in under 40ms.
              </p>
              <p className="text-slate-300 leading-relaxed">
                <strong>Read Replicas:</strong> Operational dashboards read from read-only replicas behind PgBouncer pooling, isolating write ingestion locks.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="font-bold text-cyan-400 uppercase tracking-wider">4. Video Bandwidth & Storage Tiers</h4>
              <p className="text-slate-300 leading-relaxed">
                <strong>Adaptive Bitrate:</strong> Operators view 720p/15fps by default; only when an alert fires does the stream elevate to 1080p/30fps on-demand.
              </p>
              <p className="text-slate-300 leading-relaxed">
                <strong>Storage Lifecycle:</strong>
                <br />• <em>Hot (0-14 days):</em> Local edge SSDs + NVMe central event snapshots.
                <br />• <em>Warm (15-90 days):</em> S3 Standard / Ceph object store for incident investigation.
                <br />• <em>Cold (90+ days):</em> S3 Glacier Deep Archive for legal compliance.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="font-bold text-cyan-400 uppercase tracking-wider">5. Cybersecurity & Zero Trust</h4>
              <p className="text-slate-300 leading-relaxed">
                <strong>VLAN Segmentation:</strong> CCTV camera hardware runs on isolated subnets with strictly no public egress.
                <br /><strong>mTLS Authentication:</strong> Edge boxes communicate with ingestion clusters over mutual TLS using hardware-backed certificates.
                <br /><strong>RBAC & Audit Logging:</strong> Every query, camera disable action, and alert acknowledgement is signed into an immutable audit table.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="font-bold text-cyan-400 uppercase tracking-wider">6. Rough Cost Shape (80,000 Scale)</h4>
              <p className="text-slate-300 leading-relaxed">
                <strong>Compute & GPU:</strong> Cost is dominated by GPU inference hours and video transit, NOT API/DB compute. Edge pre-filtering saves &gt;85% of bandwidth and cloud GPU bills because non-moving frames are dropped immediately before streaming.
              </p>
              <p className="text-slate-300 leading-relaxed">
                Stateless backend containers (FastAPI/Node) and PostgreSQL scaling account for less than 12% of total infrastructure expenditure.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 4: Submission Checklist & Email Draft */}
      {activeSubTab === 'submission' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                Hackathon Submission Package (Section 9, 14, 20)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Target Email: <span className="text-cyan-300 font-mono">experts@okdriver.in</span>
              </p>
            </div>
            <button
              onClick={copyEmailText}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedEmail ? 'Copied Email Draft' : 'Copy Submission Email'}
            </button>
          </div>

          {/* Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {[
              { label: 'GitHub Repository Structure with clean Git hygiene', done: true },
              { label: 'README with setup, architecture, env vars & known limitations', done: true },
              { label: 'Architecture Diagram (sources, ingestion, DB, matcher, alerts, map)', done: true },
              { label: 'Working Dashboard Demonstration (live CCTV feeds & GIS)', done: true },
              { label: '2+ Representative Feeds (Ahmedabad SG Highway & RTO Checkpoint)', done: true },
              { label: 'Representative Watchlist Dataset (stolen, wanted, blacklisted)', done: true },
              { label: 'OpenAPI / Swagger API Documentation (/api/openapi.json)', done: true },
              { label: 'Database Schema & ER Diagram with 6 PostgreSQL tables', done: true },
              { label: 'Scalability & Production Thinking Note (80k camera scale)', done: true },
              { label: 'Duplicate Suppression implementation (60s sliding window)', done: true },
              { label: 'Role-based authorization (Admin vs Operator modes)', done: true },
              { label: 'Docker Compose file with PostgreSQL + Backend + Frontend', done: true },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2.5 p-2.5 bg-slate-950 rounded-lg border border-slate-800"
              >
                <div className="w-4 h-4 rounded bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-400 shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span className="text-slate-200 font-medium">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Formatted Submission Email Preview */}
          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
            <div className="text-cyan-400 font-bold">
              Subject: Full Stack Developer Hackathon Submission | okDriver CCTV Monitoring Platform
            </div>
            <div className="text-slate-400">To: experts@okdriver.in</div>
            <div className="pt-2 border-t border-slate-800 text-slate-300 whitespace-pre-line leading-relaxed">
{`Dear okDriver Review Team,

I have completed the prototype and full system architecture for the Integrated CCTV Monitoring, Video Analytics, and Real-Time Alert Platform (Gujarat Police Innovation Hackathon 2026 problem statement).

Key Achievements in this Submission:
1. Unified Monitoring Dashboard: Live multi-source surveillance grid with HUD scanline overlays and ANPR plate bounding boxes.
2. Real-Time GIS Tracking: Leaflet map plotting camera status, pulsing red alert halos, and chronological vehicle route reconstruction (e.g. GJ01XX0001).
3. Watchlist Correlator: Synchronous matching on vehicle/person detection with 60-second duplicate suppression guard.
4. Camera Registry & Onboarding: Manual and JSON API onboarding, status toggle, search, and audit history.
5. Real-Time WebSocket Layer: Sub-second broadcast of detection events, alerts, and camera status without page refresh.
6. API Documentation: Interactive Swagger console and OpenAPI 3.0 specification at /api/openapi.json.
7. Scalability Note: 80,000 camera distributed architecture design covering edge compute, regional GPU clusters, Kafka, Redis, and storage tiers.

Demo Credentials:
• Admin: admin@okdriver.in / admin123
• Operator: operator@okdriver.in / operator123`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
