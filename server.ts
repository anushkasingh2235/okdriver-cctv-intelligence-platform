import 'dotenv/config';
import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import {
  Camera,
  DetectionEvent,
  WatchlistItem,
  Alert,
  AuditLog,
  SystemStats,
  User,
} from './src/types.ts';

const DEFAULT_PORT = Number(process.env.PORT || 3000);
const MAX_PORT_RETRIES = 10;
const DUPLICATE_SUPPRESSION_WINDOW_SEC = 60;

// In-Memory Data Store (Postgres Model representation)
let cameras: Camera[] = [
  {
    id: 'cam-001',
    camera_code: 'C001',
    name: 'Ahmedabad SG Highway Junction',
    department: 'Ahmedabad Traffic Police',
    latitude: 23.0300,
    longitude: 72.5086,
    camera_type: 'ANPR',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-traffic-at-night-in-a-city-4144-large.mp4',
    status: 'online',
    last_heartbeat: new Date().toISOString(),
    zone: 'SG Highway Corridor',
    fps: 25,
    resolution: '1920x1080',
    created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-002',
    camera_code: 'C002',
    name: 'Ahmedabad RTO Subhash Bridge Checkpoint',
    department: 'Gujarat RTO Enforcement',
    latitude: 23.0645,
    longitude: 72.5802,
    camera_type: 'ANPR',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-highway-traffic-during-the-day-4148-large.mp4',
    status: 'online',
    last_heartbeat: new Date().toISOString(),
    zone: 'Sabarmati Riverfront',
    fps: 30,
    resolution: '1920x1080',
    created_at: new Date(Date.now() - 86400000 * 25).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-003',
    camera_code: 'C003',
    name: 'Gandhinagar CH-3 Circle Traffic',
    department: 'Gandhinagar City Police',
    latitude: 23.2156,
    longitude: 72.6369,
    camera_type: 'PTZ',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-4151-large.mp4',
    status: 'online',
    last_heartbeat: new Date().toISOString(),
    zone: 'Capital Core Sector',
    fps: 25,
    resolution: '2560x1440',
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-004',
    camera_code: 'C004',
    name: 'Ahmedabad ISKCON Cross Road Flyover',
    department: 'Ahmedabad Traffic Police',
    latitude: 23.0275,
    longitude: 72.5070,
    camera_type: 'ANPR',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-traffic-moving-on-a-highway-4146-large.mp4',
    status: 'online',
    last_heartbeat: new Date().toISOString(),
    zone: 'SG Highway Corridor',
    fps: 30,
    resolution: '1920x1080',
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-005',
    camera_code: 'C005',
    name: 'Ahmedabad Kalupur Central Station Plaza',
    department: 'Railway Police Force (GRP)',
    latitude: 23.0232,
    longitude: 72.5997,
    camera_type: 'fixed',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-security-camera-view-of-a-parking-lot-4147-large.mp4',
    status: 'degraded',
    last_heartbeat: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
    zone: 'Walled City Zone',
    fps: 15,
    resolution: '1280x720',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-006',
    camera_code: 'C006',
    name: 'Surat Ring Road Majura Gate',
    department: 'Surat City Police',
    latitude: 21.1702,
    longitude: 72.8311,
    camera_type: 'ANPR',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-cars-moving-fast-on-a-highway-4145-large.mp4',
    status: 'online',
    last_heartbeat: new Date().toISOString(),
    zone: 'South Gujarat Industrial',
    fps: 30,
    resolution: '1920x1080',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-007',
    camera_code: 'C007',
    name: 'Vadodara Alkapuri Junction',
    department: 'Vadodara Traffic Branch',
    latitude: 22.3072,
    longitude: 73.1812,
    camera_type: 'fixed',
    protocol: 'SIMULATED',
    stream_url: '',
    status: 'offline',
    last_heartbeat: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    zone: 'Central Gujarat Hub',
    fps: 0,
    resolution: '1920x1080',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cam-008',
    camera_code: 'C008',
    name: 'Sardar Patel Ring Road Sanand Toll',
    department: 'Highway Patrol Gujarat',
    latitude: 22.9868,
    longitude: 72.3820,
    camera_type: 'ANPR',
    protocol: 'SIMULATED',
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-highway-traffic-during-the-day-4148-large.mp4',
    status: 'online',
    last_heartbeat: new Date().toISOString(),
    zone: 'Outer Ring Expressway',
    fps: 30,
    resolution: '1920x1080',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

let watchlist: WatchlistItem[] = [
  {
    id: 'wl-001',
    entity_type: 'vehicle',
    identifier: 'GJ01XX0001',
    reason: 'stolen',
    metadata: {
      owner_name: 'Rajesh K. Patel',
      fir_number: 'FIR-2026/0491-SG-HWY',
      vehicle_model: 'Mahindra Scorpio Black',
      color: 'Black',
      police_station: 'Vastrapur PS, Ahmedabad',
      notes: 'Reported stolen from AlphaOne Mall parking. Armed suspects suspected.',
    },
    active: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'wl-002',
    entity_type: 'vehicle',
    identifier: 'GJ05AB1234',
    reason: 'blacklisted',
    metadata: {
      owner_name: 'Dhaval Shah Logistics',
      fir_number: 'ENF-2026/1102',
      vehicle_model: 'Tata Ace White',
      color: 'White',
      police_station: 'Surat Crime Branch',
      notes: 'Repeat toll runner with counterfeit fast-tag and illicit transport flags.',
    },
    active: true,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'wl-003',
    entity_type: 'vehicle',
    identifier: 'GJ27CD5678',
    reason: 'wanted',
    metadata: {
      owner_name: 'Unknown Operator',
      fir_number: 'FIR-2026/0882-CRIME',
      vehicle_model: 'Hyundai Creta Silver',
      color: 'Silver',
      police_station: 'Gandhinagar Sector 7 PS',
      notes: 'Vehicle linked to hit & run on SG Highway; impound on visual confirmation.',
    },
    active: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'wl-004',
    entity_type: 'person',
    identifier: 'P-9942',
    reason: 'wanted',
    metadata: {
      owner_name: 'Vikram alias Vicky Solanki',
      fir_number: 'CID-NBW-2026/410',
      police_station: 'CID Crime Gujarat',
      notes: 'Non-bailable warrant pending for extortion ring. High alert around transit hubs.',
    },
    active: true,
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: 'wl-005',
    entity_type: 'vehicle',
    identifier: 'GJ01XY9999',
    reason: 'missing',
    metadata: {
      owner_name: 'Sunita Mehra',
      fir_number: 'MISSING-2026/012',
      vehicle_model: 'Honda City Red',
      color: 'Red',
      police_station: 'Navrangpura PS, Ahmedabad',
      notes: 'Vehicle occupant missing with minor child. Immediate interception needed.',
    },
    active: true,
    created_at: new Date(Date.now() - 86400000 * 1.5).toISOString(),
  },
];

// Seed sample historical detections for GJ01XX0001 so route reconstruction is instant
let events: DetectionEvent[] = [
  {
    id: 'evt-seed-1',
    camera_id: 'cam-008',
    camera_code: 'C008',
    camera_name: 'Sardar Patel Ring Road Sanand Toll',
    event_type: 'anpr',
    vehicle_number: 'GJ01XX0001',
    vehicle_type: 'SUV',
    confidence: 0.94,
    bounding_box: { x: 120, y: 180, width: 220, height: 160 },
    raw_payload: { speed_kmh: 78, lane: 2 },
    detected_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 'evt-seed-2',
    camera_id: 'cam-004',
    camera_code: 'C004',
    camera_name: 'Ahmedabad ISKCON Cross Road Flyover',
    event_type: 'anpr',
    vehicle_number: 'GJ01XX0001',
    vehicle_type: 'SUV',
    confidence: 0.97,
    bounding_box: { x: 280, y: 140, width: 240, height: 170 },
    raw_payload: { speed_kmh: 62, lane: 3 },
    detected_at: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
  },
  {
    id: 'evt-seed-3',
    camera_id: 'cam-001',
    camera_code: 'C001',
    camera_name: 'Ahmedabad SG Highway Junction',
    event_type: 'anpr',
    vehicle_number: 'GJ01XX0001',
    vehicle_type: 'SUV',
    confidence: 0.99,
    bounding_box: { x: 310, y: 155, width: 250, height: 180 },
    raw_payload: { speed_kmh: 54, lane: 1 },
    detected_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: 'evt-seed-4',
    camera_id: 'cam-002',
    camera_code: 'C002',
    camera_name: 'Ahmedabad RTO Subhash Bridge Checkpoint',
    event_type: 'anpr',
    vehicle_number: 'GJ01XX0001',
    vehicle_type: 'SUV',
    confidence: 0.96,
    bounding_box: { x: 190, y: 160, width: 230, height: 165 },
    raw_payload: { speed_kmh: 48, lane: 2 },
    detected_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
];

let alerts: Alert[] = [
  {
    id: 'alt-001',
    event_id: 'evt-seed-4',
    watchlist_id: 'wl-001',
    camera_id: 'cam-002',
    camera_code: 'C002',
    camera_name: 'Ahmedabad RTO Subhash Bridge Checkpoint',
    matched_identifier: 'GJ01XX0001',
    reason: 'stolen',
    confidence: 0.96,
    status: 'new',
    acknowledged_by: null,
    created_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    resolved_at: null,
    notes: 'Real-time hit at RTO barrier checkpoint. Intercept dispatched.',
  },
];

let auditLogs: AuditLog[] = [
  {
    id: 'aud-001',
    user_id: 'usr-admin',
    user_email: 'admin@okdriver.in',
    action: 'CAMERA_REGISTERED',
    entity_type: 'camera',
    entity_id: 'cam-008',
    details: { code: 'C008', location: 'Sanand Toll' },
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'aud-002',
    user_id: 'usr-admin',
    user_email: 'admin@okdriver.in',
    action: 'WATCHLIST_ADDED',
    entity_type: 'watchlist',
    entity_id: 'wl-001',
    details: { identifier: 'GJ01XX0001', reason: 'stolen' },
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

let duplicatesSuppressedCount = 0;
let simulatorActive = true;
let simulatorIntervalSec = 10;
let simulatorTimer: NodeJS.Timeout | null = null;

// Track last alert time by watchlist_id + camera_id for duplicate suppression
const recentAlertTimestamps = new Map<string, number>();

// WebSocket Server Holder
let wss: WebSocketServer | null = null;

function broadcast(type: string, payload: unknown) {
  if (!wss) return;
  const message = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(message);
      } catch (err) {
        console.error('Failed to send WS message:', err);
      }
    }
  });
}

function getSystemStats(): SystemStats {
  const oneHourAgo = Date.now() - 3600000;
  const recentEvents = events.filter((e) => new Date(e.created_at).getTime() >= oneHourAgo).length;
  const onlineCount = cameras.filter((c) => c.status === 'online').length;
  const offlineCount = cameras.filter((c) => c.status === 'offline').length;
  const degradedCount = cameras.filter((c) => c.status === 'degraded').length;
  const activeAlerts = alerts.filter((a) => a.status === 'new').length;

  return {
    total_cameras: cameras.length,
    online_cameras: onlineCount,
    offline_cameras: offlineCount,
    degraded_cameras: degradedCount,
    active_alerts: activeAlerts,
    total_events: events.length,
    events_last_hour: recentEvents,
    duplicates_suppressed: duplicatesSuppressedCount,
    ingestion_rate_per_min: Math.max(1, Math.round(recentEvents / 60) || (simulatorActive ? Math.round(60 / simulatorIntervalSec) : 0)),
    simulator_active: simulatorActive,
    simulator_interval_sec: simulatorIntervalSec,
  };
}

// Watchlist Matcher with Duplicate Suppression (Section 2, Day 1-2 & Section 9)
function processEventMatch(event: DetectionEvent): Alert | null {
  if (!event.vehicle_number) return null;

  const cleanNum = event.vehicle_number.trim().toUpperCase().replace(/[\s-]/g, '');
  const match = watchlist.find(
    (w) => w.active && w.identifier.trim().toUpperCase().replace(/[\s-]/g, '') === cleanNum
  );

  if (!match) return null;

  // Duplicate suppression check
  const suppressionKey = `${match.id}:${event.camera_id}`;
  const lastAlertTime = recentAlertTimestamps.get(suppressionKey) || 0;
  const now = Date.now();

  if (now - lastAlertTime < DUPLICATE_SUPPRESSION_WINDOW_SEC * 1000) {
    duplicatesSuppressedCount++;
    console.log(
      `[DUPLICATE SUPPRESSION] Alert suppressed for entity ${match.identifier} on camera ${event.camera_code} (Window: ${DUPLICATE_SUPPRESSION_WINDOW_SEC}s)`
    );
    broadcast('SYSTEM_STATS_UPDATE', getSystemStats());
    return null;
  }

  // Record this alert timestamp
  recentAlertTimestamps.set(suppressionKey, now);

  const newAlert: Alert = {
    id: `alt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    event_id: event.id,
    watchlist_id: match.id,
    camera_id: event.camera_id,
    camera_code: event.camera_code,
    camera_name: event.camera_name,
    matched_identifier: match.identifier,
    reason: match.reason,
    confidence: event.confidence,
    status: 'new',
    acknowledged_by: null,
    created_at: new Date().toISOString(),
    resolved_at: null,
    notes: `Automated ANPR match against watchlist: ${match.reason.toUpperCase()} (${match.metadata?.fir_number || 'No FIR'})`,
  };

  alerts.unshift(newAlert);
  if (alerts.length > 500) alerts.pop();

  // Broadcast real-time alert
  broadcast('NEW_ALERT', newAlert);
  broadcast('SYSTEM_STATS_UPDATE', getSystemStats());

  return newAlert;
}

// AI Simulator Service (Stand-in for AI edge detection inference service)
const samplePlates = [
  'GJ01XX0001', // Watchlist: Stolen Scorpio
  'GJ05AB1234', // Watchlist: Blacklisted
  'GJ27CD5678', // Watchlist: Wanted Creta
  'GJ01EM3421',
  'GJ03KL7890',
  'GJ18ZX1122',
  'GJ06BQ4455',
  'GJ01XY9999', // Watchlist: Missing
  'GJ20AA9090',
  'GJ12CC5566',
];

const vehicleTypes = ['Sedan', 'SUV', 'Hatchback', 'Truck', 'Motorcycle', 'Commercial Bus'];

function triggerSyntheticEvent(forcedCameraId?: string, forcedPlate?: string): DetectionEvent {
  const onlineCameras = cameras.filter((c) => c.status !== 'offline');
  const selectedCamera = forcedCameraId
    ? cameras.find((c) => c.id === forcedCameraId) || onlineCameras[0]
    : onlineCameras[Math.floor(Math.random() * onlineCameras.length)];

  // 35% chance to hit a watchlist plate to test live matching during demo
  const isWatchlistPick = Math.random() < 0.35;
  const chosenPlate = forcedPlate
    ? forcedPlate
    : isWatchlistPick
    ? samplePlates[Math.floor(Math.random() * 3)] // Top 3 watchlist items
    : samplePlates[Math.floor(Math.random() * samplePlates.length)];

  const chosenType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
  const confidence = parseFloat((0.85 + Math.random() * 0.14).toFixed(2));

  // Update camera heartbeat
  selectedCamera.last_heartbeat = new Date().toISOString();

  const newEvent: DetectionEvent = {
    id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    camera_id: selectedCamera.id,
    camera_code: selectedCamera.camera_code,
    camera_name: selectedCamera.name,
    event_type: 'anpr',
    vehicle_number: chosenPlate,
    vehicle_type: chosenType,
    confidence,
    bounding_box: {
      x: Math.floor(100 + Math.random() * 300),
      y: Math.floor(100 + Math.random() * 150),
      width: Math.floor(180 + Math.random() * 80),
      height: Math.floor(120 + Math.random() * 60),
    },
    raw_payload: {
      speed_kmh: Math.floor(40 + Math.random() * 55),
      lane: Math.floor(1 + Math.random() * 3),
      ambient_light: 'daylight',
    },
    detected_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };

  events.unshift(newEvent);
  if (events.length > 500) events.pop(); // Keep manageable size

  // Real-time broadcast
  broadcast('NEW_DETECTION_EVENT', newEvent);

  // Watchlist correlation & alert generation
  processEventMatch(newEvent);

  return newEvent;
}

function startSimulator() {
  if (simulatorTimer) clearInterval(simulatorTimer);
  simulatorTimer = setInterval(() => {
    if (simulatorActive) {
      triggerSyntheticEvent();
    }
  }, simulatorIntervalSec * 1000);
}

// Start Server Setup
async function startServer() {
  const app = express();
  app.use(express.json());

  const server = http.createServer(app);

  // Setup WebSocket Server
  wss = new WebSocketServer({ server, path: '/ws/dashboard' });
  wss.on('connection', (ws) => {
    ws.send(
      JSON.stringify({
        type: 'INITIAL_STATE',
        payload: {
          stats: getSystemStats(),
          cameras,
          recent_alerts: alerts.slice(0, 10),
          recent_events: events.slice(0, 15),
        },
        timestamp: new Date().toISOString(),
      })
    );

    ws.on('message', (msg) => {
      try {
        const data = JSON.parse(msg.toString());
        if (data.type === 'PING') {
          ws.send(JSON.stringify({ type: 'PONG', timestamp: new Date().toISOString() }));
        }
      } catch (err) {
        console.error('WS parse error:', err);
      }
    });
  });

  // REST API Routes

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'okdriver-cctv-platform', timestamp: new Date().toISOString() });
  });

  // 1. Auth Route
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (email === 'admin@okdriver.in' && (password === 'admin123' || !password)) {
      const user: User = {
        id: 'usr-admin',
        email: 'admin@okdriver.in',
        name: 'Inspector V. R. Jadeja',
        role: 'admin',
        department: 'Gujarat State Command Center',
      };
      return res.json({ token: 'mock-jwt-token-admin-gujarat-police', user });
    }
    if (email === 'operator@okdriver.in' || email?.includes('operator')) {
      const user: User = {
        id: 'usr-operator',
        email: 'operator@okdriver.in',
        name: 'Officer K. Sharma',
        role: 'operator',
        department: 'Ahmedabad City Control Room',
      };
      return res.json({ token: 'mock-jwt-token-operator-control-room', user });
    }
    // Default fallback admin user for easy evaluation
    const fallbackUser: User = {
      id: 'usr-admin',
      email: email || 'admin@okdriver.in',
      name: 'Gujarat Police Admin',
      role: 'admin',
      department: 'Traffic Command HQ',
    };
    return res.json({ token: 'mock-jwt-token-default', user: fallbackUser });
  });

  // 2. Camera Registry Routes (CRUD + Filters + Audit)
  app.get('/api/cameras', (req: Request, res: Response) => {
    const { status, zone, search } = req.query;
    let filtered = [...cameras];

    if (status && typeof status === 'string') {
      filtered = filtered.filter((c) => c.status.toLowerCase() === status.toLowerCase());
    }
    if (zone && typeof zone === 'string') {
      filtered = filtered.filter((c) => c.zone.toLowerCase().includes(zone.toLowerCase()));
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.camera_code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          c.zone.toLowerCase().includes(q)
      );
    }
    res.json(filtered);
  });

  app.post('/api/cameras', (req: Request, res: Response) => {
    const body = req.body;
    if (!body.camera_code || !body.name || body.latitude === undefined || body.longitude === undefined) {
      return res.status(400).json({ error: 'camera_code, name, latitude, longitude are required' });
    }

    const existing = cameras.find((c) => c.camera_code.toUpperCase() === body.camera_code.toUpperCase());
    if (existing) {
      return res.status(409).json({ error: `Camera code ${body.camera_code} already exists` });
    }

    const newCamera: Camera = {
      id: `cam-${Date.now()}`,
      camera_code: body.camera_code.toUpperCase(),
      name: body.name,
      department: body.department || 'Gujarat Police Department',
      latitude: parseFloat(body.latitude),
      longitude: parseFloat(body.longitude),
      camera_type: body.camera_type || 'ANPR',
      protocol: body.protocol || 'SIMULATED',
      stream_url: body.stream_url || 'https://assets.mixkit.co/videos/preview/mixkit-traffic-at-night-in-a-city-4144-large.mp4',
      status: body.status || 'online',
      last_heartbeat: new Date().toISOString(),
      zone: body.zone || 'Ahmedabad Metro',
      fps: body.fps || 25,
      resolution: body.resolution || '1920x1080',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    cameras.push(newCamera);

    const audit: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: 'usr-admin',
      user_email: 'admin@okdriver.in',
      action: 'CAMERA_CREATED',
      entity_type: 'camera',
      entity_id: newCamera.id,
      details: { camera_code: newCamera.camera_code, name: newCamera.name },
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(audit);

    broadcast('CAMERA_STATUS_UPDATE', newCamera);
    broadcast('SYSTEM_STATS_UPDATE', getSystemStats());

    res.status(201).json(newCamera);
  });

  app.get('/api/cameras/:id', (req: Request, res: Response) => {
    const cam = cameras.find((c) => c.id === req.params.id || c.camera_code === req.params.id);
    if (!cam) return res.status(404).json({ error: 'Camera not found' });
    res.json(cam);
  });

  app.patch('/api/cameras/:id', (req: Request, res: Response) => {
    const camIndex = cameras.findIndex((c) => c.id === req.params.id || c.camera_code === req.params.id);
    if (camIndex === -1) return res.status(404).json({ error: 'Camera not found' });

    const updated = {
      ...cameras[camIndex],
      ...req.body,
      updated_at: new Date().toISOString(),
    };
    cameras[camIndex] = updated;

    const audit: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: 'usr-admin',
      user_email: 'admin@okdriver.in',
      action: 'CAMERA_UPDATED',
      entity_type: 'camera',
      entity_id: updated.id,
      details: req.body,
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(audit);

    broadcast('CAMERA_STATUS_UPDATE', updated);
    broadcast('SYSTEM_STATS_UPDATE', getSystemStats());

    res.json(updated);
  });

  app.get('/api/cameras/:id/audit', (req: Request, res: Response) => {
    const cam = cameras.find((c) => c.id === req.params.id || c.camera_code === req.params.id);
    if (!cam) return res.status(404).json({ error: 'Camera not found' });
    const logs = auditLogs.filter((a) => a.entity_id === cam.id || a.details?.camera_code === cam.camera_code);
    res.json(logs);
  });

  // 3. Events Routes (AI Detections & Movement Search)
  app.get('/api/events', (req: Request, res: Response) => {
    const { camera_id, vehicle_number, event_type, limit } = req.query;
    let list = [...events];

    if (camera_id && typeof camera_id === 'string') {
      list = list.filter((e) => e.camera_id === camera_id || e.camera_code === camera_id);
    }
    if (vehicle_number && typeof vehicle_number === 'string') {
      const q = vehicle_number.trim().toUpperCase().replace(/[\s-]/g, '');
      list = list.filter(
        (e) => e.vehicle_number && e.vehicle_number.toUpperCase().replace(/[\s-]/g, '').includes(q)
      );
      // For movement history, sort chronologically ascending
      list.sort((a, b) => new Date(a.detected_at).getTime() - new Date(b.detected_at).getTime());
      return res.json(list);
    }
    if (event_type && typeof event_type === 'string') {
      list = list.filter((e) => e.event_type === event_type);
    }

    const max = limit ? parseInt(limit as string, 10) : 50;
    res.json(list.slice(0, max));
  });

  app.post('/api/events', (req: Request, res: Response) => {
    const { camera_id, event_type, vehicle_number, confidence, bounding_box, detected_at, vehicle_type, raw_payload } = req.body;

    if (!camera_id || !event_type) {
      return res.status(400).json({ error: 'camera_id and event_type are required' });
    }

    const cam = cameras.find((c) => c.id === camera_id || c.camera_code === camera_id);
    if (!cam) {
      return res.status(404).json({ error: `Camera ${camera_id} not registered` });
    }

    cam.last_heartbeat = new Date().toISOString();

    const newEvent: DetectionEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      camera_id: cam.id,
      camera_code: cam.camera_code,
      camera_name: cam.name,
      event_type,
      vehicle_number: vehicle_number ? vehicle_number.toUpperCase() : undefined,
      vehicle_type: vehicle_type || 'Vehicle',
      confidence: confidence !== undefined ? parseFloat(confidence) : 0.95,
      bounding_box: bounding_box || { x: 100, y: 100, width: 200, height: 150 },
      raw_payload: raw_payload || {},
      detected_at: detected_at || new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    events.unshift(newEvent);
    broadcast('NEW_DETECTION_EVENT', newEvent);

    // Watchlist Matcher & Alert Creation
    const generatedAlert = processEventMatch(newEvent);

    res.status(201).json({
      event: newEvent,
      alert_generated: !!generatedAlert,
      alert: generatedAlert,
    });
  });

  // 4. Watchlist Routes
  app.get('/api/watchlist', (req: Request, res: Response) => {
    res.json(watchlist);
  });

  app.post('/api/watchlist', (req: Request, res: Response) => {
    const { entity_type, identifier, reason, metadata } = req.body;
    if (!identifier || !reason) {
      return res.status(400).json({ error: 'identifier and reason are required' });
    }

    const newItem: WatchlistItem = {
      id: `wl-${Date.now()}`,
      entity_type: entity_type || 'vehicle',
      identifier: identifier.toUpperCase(),
      reason,
      metadata: metadata || {},
      active: true,
      created_at: new Date().toISOString(),
    };

    watchlist.unshift(newItem);

    const audit: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: 'usr-admin',
      user_email: 'admin@okdriver.in',
      action: 'WATCHLIST_ADDED',
      entity_type: 'watchlist',
      entity_id: newItem.id,
      details: { identifier: newItem.identifier, reason: newItem.reason },
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(audit);

    res.status(201).json(newItem);
  });

  app.patch('/api/watchlist/:id', (req: Request, res: Response) => {
    const itemIndex = watchlist.findIndex((w) => w.id === req.params.id);
    if (itemIndex === -1) return res.status(404).json({ error: 'Watchlist entry not found' });

    watchlist[itemIndex] = { ...watchlist[itemIndex], ...req.body };

    const audit: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: 'usr-admin',
      user_email: 'admin@okdriver.in',
      action: 'WATCHLIST_UPDATED',
      entity_type: 'watchlist',
      entity_id: watchlist[itemIndex].id,
      details: req.body,
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(audit);

    res.json(watchlist[itemIndex]);
  });

  app.delete('/api/watchlist/:id', (req: Request, res: Response) => {
    const itemIndex = watchlist.findIndex((w) => w.id === req.params.id);
    if (itemIndex === -1) return res.status(404).json({ error: 'Watchlist entry not found' });

    const deleted = watchlist.splice(itemIndex, 1)[0];

    const audit: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: 'usr-admin',
      user_email: 'admin@okdriver.in',
      action: 'WATCHLIST_DELETED',
      entity_type: 'watchlist',
      entity_id: deleted.id,
      details: { identifier: deleted.identifier },
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(audit);

    res.json({ message: 'Watchlist entry deleted', id: deleted.id });
  });

  // 5. Alerts Routes
  app.get('/api/alerts', (req: Request, res: Response) => {
    const { status } = req.query;
    if (status && typeof status === 'string') {
      return res.json(alerts.filter((a) => a.status === status));
    }
    res.json(alerts);
  });

  app.patch('/api/alerts/:id', (req: Request, res: Response) => {
    const alertIndex = alerts.findIndex((a) => a.id === req.params.id);
    if (alertIndex === -1) return res.status(404).json({ error: 'Alert not found' });

    const current = alerts[alertIndex];
    const { status, notes, acknowledged_by } = req.body;

    alerts[alertIndex] = {
      ...current,
      status: status || current.status,
      notes: notes || current.notes,
      acknowledged_by: acknowledged_by || current.acknowledged_by || 'Inspector V. R. Jadeja',
      resolved_at: status === 'resolved' ? new Date().toISOString() : current.resolved_at,
    };

    const updated = alerts[alertIndex];

    const audit: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: 'usr-operator',
      user_email: 'operator@okdriver.in',
      action: `ALERT_${(status || 'UPDATED').toUpperCase()}`,
      entity_type: 'alert',
      entity_id: updated.id,
      details: { status: updated.status, matched_identifier: updated.matched_identifier },
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(audit);

    broadcast('ALERT_STATUS_UPDATE', updated);
    broadcast('SYSTEM_STATS_UPDATE', getSystemStats());

    res.json(updated);
  });

  // 6. System Stats & Audit Routes
  app.get('/api/stats', (req: Request, res: Response) => {
    res.json(getSystemStats());
  });

  app.get('/api/audit', (req: Request, res: Response) => {
    res.json(auditLogs);
  });

  // 7. Simulator Control Routes
  app.post('/api/simulator/toggle', (req: Request, res: Response) => {
    if (req.body.active !== undefined) {
      simulatorActive = !!req.body.active;
    } else {
      simulatorActive = !simulatorActive;
    }
    if (req.body.interval_sec && req.body.interval_sec >= 3) {
      simulatorIntervalSec = parseInt(req.body.interval_sec, 10);
      startSimulator();
    }
    broadcast('SYSTEM_STATS_UPDATE', getSystemStats());
    res.json({ simulator_active: simulatorActive, interval_sec: simulatorIntervalSec });
  });

  app.post('/api/simulator/trigger', (req: Request, res: Response) => {
    const { camera_id, plate } = req.body;
    const evt = triggerSyntheticEvent(camera_id, plate);
    res.json({ success: true, event: evt });
  });

  // 8. Swagger / OpenAPI 3.0 Documentation JSON
  app.get('/api/openapi.json', (req: Request, res: Response) => {
    res.json({
      openapi: '3.0.3',
      info: {
        title: 'okDriver CCTV Monitoring & Video Analytics API',
        version: '1.0.0',
        description: 'Gujarat Police Innovation Hackathon 2026 Reference Implementation for 80k Camera Scalability.',
      },
      paths: {
        '/api/cameras': {
          get: { summary: 'List cameras with status, zone, and search filters' },
          post: { summary: 'Register new camera (manual or API onboarding)' },
        },
        '/api/cameras/{id}': {
          get: { summary: 'Get camera details and stream endpoint reference' },
          patch: { summary: 'Update camera metadata, health status or disable camera' },
        },
        '/api/events': {
          get: { summary: 'Search and query AI detection events / vehicle movement history' },
          post: { summary: 'Ingest edge AI event (ANPR/object) with automated watchlist matching' },
        },
        '/api/watchlist': {
          get: { summary: 'List active and inactive watchlist entities' },
          post: { summary: 'Add vehicle plate or wanted person to surveillance watchlist' },
        },
        '/api/alerts': {
          get: { summary: 'Get real-time alert feed filtered by status' },
          patch: { summary: 'Acknowledge or resolve an active alert' },
        },
        '/api/stats': {
          get: { summary: 'Get real-time platform metrics and duplicate suppression counters' },
        },
      },
    });
  });

  // Start the background simulator
  startSimulator();

  // Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const portToUse = DEFAULT_PORT;
  let port = portToUse;

  const listenOnAvailablePort = () => {
    server.removeAllListeners('error');
    server.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE' && port < portToUse + MAX_PORT_RETRIES) {
        port += 1;
        console.warn(`Port ${port - 1} is busy. Retrying on port ${port}...`);
        listenOnAvailablePort();
        return;
      }

      console.error('Fatal server startup error:', err);
      process.exit(1);
    });

    server.listen(port, '0.0.0.0', () => {
      console.log(`okDriver CCTV Platform server running on http://0.0.0.0:${port}`);
      console.log(`WebSocket dashboard endpoint ready at ws://0.0.0.0:${port}/ws/dashboard`);
    });
  };

  listenOnAvailablePort();
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
