import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { StatsBar } from './components/StatsBar.tsx';
import { CameraGrid } from './components/CameraGrid.tsx';
import { CameraMap } from './components/CameraMap.tsx';
import { AlertFeed } from './components/AlertFeed.tsx';
import { VehicleSearch } from './components/VehicleSearch.tsx';
import { CameraRegistry } from './components/CameraRegistry.tsx';
import { WatchlistManager } from './components/WatchlistManager.tsx';
import { SimulatorControls } from './components/SimulatorControls.tsx';
import { ApiExplorer } from './components/ApiExplorer.tsx';
import { ArchitectureDocs } from './components/ArchitectureDocs.tsx';
import { useWebSocket, WebSocketMessage } from './hooks/useWebSocket.ts';
import { playAlertChime } from './utils/audio.ts';
import {
  Camera,
  DetectionEvent,
  Alert,
  WatchlistItem,
  SystemStats,
  UserRole,
  AuditLog,
} from './types.ts';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [role, setRole] = useState<UserRole>('admin');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Core Platform Data
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [events, setEvents] = useState<DetectionEvent[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);

  // Vehicle Movement Tracking State
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>('GJ01XX0001');
  const [routeEvents, setRouteEvents] = useState<DetectionEvent[]>([]);

  // Camera Inspection Modal / Map focus
  const [inspectedCamera, setInspectedCamera] = useState<Camera | null>(null);

  // Fetch initial data via REST API
  const fetchAllInitialData = useCallback(async () => {
    try {
      const [cRes, eRes, aRes, wRes, sRes] = await Promise.all([
        fetch('/api/cameras'),
        fetch('/api/events?limit=30'),
        fetch('/api/alerts'),
        fetch('/api/watchlist'),
        fetch('/api/stats'),
      ]);

      if (cRes.ok) setCameras(await cRes.json());
      if (eRes.ok) {
        const newEvts: DetectionEvent[] = await eRes.json();
        setEvents((prev) => {
          const map = new Map<string, DetectionEvent>();
          prev.forEach((e) => map.set(e.id, e));
          newEvts.forEach((e) => {
            if (!map.has(e.id)) map.set(e.id, e);
          });
          return Array.from(map.values()).slice(0, 50);
        });
      }
      if (aRes.ok) {
        const newAlts: Alert[] = await aRes.json();
        setAlerts((prev) => {
          const map = new Map<string, Alert>();
          prev.forEach((a) => map.set(a.id, a));
          newAlts.forEach((a) => {
            if (!map.has(a.id)) map.set(a.id, a);
          });
          return Array.from(map.values());
        });
      }
      if (wRes.ok) setWatchlist(await wRes.json());
      if (sRes.ok) setStats(await sRes.json());
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }, []);

  // Fetch route history for selected vehicle
  const fetchVehicleRoute = useCallback(async (plate: string) => {
    try {
      const res = await fetch(`/api/events?vehicle_number=${encodeURIComponent(plate)}`);
      if (res.ok) {
        const history: DetectionEvent[] = await res.json();
        const map = new Map<string, DetectionEvent>();
        history.forEach((h) => map.set(h.id, h));
        setRouteEvents(Array.from(map.values()));
        setSelectedVehicle(plate);
      }
    } catch (err) {
      console.error('Failed to fetch vehicle route:', err);
    }
  }, []);

  useEffect(() => {
    fetchAllInitialData();
  }, [fetchAllInitialData]);

  useEffect(() => {
    if (selectedVehicle) {
      fetchVehicleRoute(selectedVehicle);
    }
  }, [selectedVehicle, fetchVehicleRoute]);

  // WebSocket Message Handler
  const handleWebSocketMessage = useCallback(
    (msg: WebSocketMessage) => {
      switch (msg.type) {
        case 'INITIAL_STATE':
          if (msg.payload.cameras) setCameras(msg.payload.cameras);
          if (msg.payload.recent_alerts) {
            setAlerts((prev) => {
              const map = new Map<string, Alert>();
              (msg.payload.recent_alerts as Alert[]).forEach((a) => map.set(a.id, a));
              prev.forEach((a) => {
                if (!map.has(a.id)) map.set(a.id, a);
              });
              return Array.from(map.values());
            });
          }
          if (msg.payload.recent_events) {
            setEvents((prev) => {
              const map = new Map<string, DetectionEvent>();
              (msg.payload.recent_events as DetectionEvent[]).forEach((e) => map.set(e.id, e));
              prev.forEach((e) => {
                if (!map.has(e.id)) map.set(e.id, e);
              });
              return Array.from(map.values()).slice(0, 50);
            });
          }
          if (msg.payload.stats) setStats(msg.payload.stats);
          break;

        case 'NEW_DETECTION_EVENT':
          setEvents((prev) => {
            if (prev.some((e) => e.id === msg.payload.id)) return prev;
            return [msg.payload, ...prev.slice(0, 50)];
          });
          // If the new event matches the currently tracked vehicle, append to route
          if (
            selectedVehicle &&
            msg.payload.vehicle_number &&
            msg.payload.vehicle_number.toUpperCase().replace(/[\s-]/g, '') ===
              selectedVehicle.toUpperCase().replace(/[\s-]/g, '')
          ) {
            setRouteEvents((prev) => {
              if (prev.some((e) => e.id === msg.payload.id)) return prev;
              return [...prev, msg.payload];
            });
          }
          break;

        case 'NEW_ALERT':
          setAlerts((prev) => {
            if (prev.some((a) => a.id === msg.payload.id)) return prev;
            return [msg.payload, ...prev];
          });
          if (soundEnabled) {
            playAlertChime();
          }
          break;

        case 'ALERT_STATUS_UPDATE':
          setAlerts((prev) =>
            prev.map((a) => (a.id === msg.payload.id ? msg.payload : a))
          );
          break;

        case 'CAMERA_STATUS_UPDATE':
          setCameras((prev) => {
            const idx = prev.findIndex((c) => c.id === msg.payload.id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = msg.payload;
              return updated;
            }
            return [...prev, msg.payload];
          });
          break;

        case 'SYSTEM_STATS_UPDATE':
          setStats(msg.payload);
          break;

        default:
          break;
      }
    },
    [selectedVehicle, soundEnabled]
  );

  const { isConnected } = useWebSocket(handleWebSocketMessage);

  // Alert Handlers
  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      const res = await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'acknowledged', acknowledged_by: role === 'admin' ? 'Admin Inspector' : 'Duty Operator' }),
      });
      if (res.ok) {
        const updated = await res.json();
        setAlerts((prev) => prev.map((a) => (a.id === alertId ? updated : a)));
      }
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    try {
      const res = await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' }),
      });
      if (res.ok) {
        const updated = await res.json();
        setAlerts((prev) => prev.map((a) => (a.id === alertId ? updated : a)));
      }
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  // Simulator Controls
  const handleToggleSimulator = async () => {
    try {
      const res = await fetch('/api/simulator/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const data = await res.json();
        setStats((prev) => (prev ? { ...prev, simulator_active: data.simulator_active } : null));
      }
    } catch (err) {
      console.error('Failed to toggle simulator:', err);
    }
  };

  const handleChangeSimulatorInterval = async (sec: number) => {
    try {
      const res = await fetch('/api/simulator/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval_sec: sec }),
      });
      if (res.ok) {
        const data = await res.json();
        setStats((prev) => (prev ? { ...prev, simulator_interval_sec: data.interval_sec } : null));
      }
    } catch (err) {
      console.error('Failed to change interval:', err);
    }
  };

  const handleTriggerInstantAlert = async () => {
    try {
      await fetch('/api/simulator/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plate: 'GJ01XX0001' }),
      });
    } catch (err) {
      console.error('Failed to fire instant alert:', err);
    }
  };

  const handleManualTrigger = async (cameraId?: string, plate?: string) => {
    try {
      await fetch('/api/simulator/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ camera_id: cameraId, plate }),
      });
    } catch (err) {
      console.error('Failed to trigger manual event:', err);
    }
  };

  // Camera Management Handlers
  const handleAddCamera = async (cameraData: Partial<Camera>): Promise<boolean> => {
    try {
      const res = await fetch('/api/cameras', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cameraData),
      });
      if (res.ok) {
        const newCam = await res.json();
        setCameras((prev) => [...prev, newCam]);
        return true;
      }
      const err = await res.json();
      alert(err.error || 'Failed to add camera');
      return false;
    } catch (e) {
      console.error('Add camera failed:', e);
      return false;
    }
  };

  const handleUpdateCamera = async (id: string, updates: Partial<Camera>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/cameras/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updated = await res.json();
        setCameras((prev) => prev.map((c) => (c.id === id ? updated : c)));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Update camera failed:', e);
      return false;
    }
  };

  const handleViewCameraAudit = async (id: string): Promise<AuditLog[]> => {
    try {
      const res = await fetch(`/api/cameras/${id}/audit`);
      if (res.ok) return await res.json();
      return [];
    } catch (e) {
      return [];
    }
  };

  // Watchlist Handlers
  const handleAddWatchlist = async (item: Partial<WatchlistItem>): Promise<boolean> => {
    try {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (res.ok) {
        const created = await res.json();
        setWatchlist((prev) => [created, ...prev]);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Add watchlist failed:', e);
      return false;
    }
  };

  const handleToggleWatchlistActive = async (id: string, active: boolean): Promise<boolean> => {
    try {
      const res = await fetch(`/api/watchlist/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active }),
      });
      if (res.ok) {
        const updated = await res.json();
        setWatchlist((prev) => prev.map((w) => (w.id === id ? updated : w)));
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleDeleteWatchlist = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/watchlist/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setWatchlist((prev) => prev.filter((w) => w.id !== id));
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleTestMatch = (identifier: string) => {
    handleManualTrigger(undefined, identifier);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={isConnected}
        simulatorActive={stats?.simulator_active ?? true}
        onToggleSimulator={handleToggleSimulator}
        onTriggerInstantAlert={handleTriggerInstantAlert}
        role={role}
        setRole={setRole}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        activeAlertCount={alerts.filter((a) => a.status === 'new').length}
      />

      {/* Global Real-Time Statistics Bar */}
      <StatsBar stats={stats} />

      {/* Main Operational Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* Tab 1: Unified Monitoring Dashboard (Section 5) */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Split Screen Layout: Map & Alert Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* GIS Map View */}
              <div className="lg:col-span-7 flex flex-col space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Live GIS Deployment Grid (Gujarat Police)
                  </h2>
                  <span className="text-[11px] text-cyan-400 font-mono">
                    {cameras.length} Active Nodes
                  </span>
                </div>
                <div className="h-[430px] rounded-xl overflow-hidden border border-slate-800">
                  <CameraMap
                    cameras={cameras}
                    activeAlerts={alerts}
                    routeEvents={routeEvents}
                    selectedVehicle={selectedVehicle}
                    onCameraClick={(cam) => setInspectedCamera(cam)}
                  />
                </div>
              </div>

              {/* Real-time Alert Feed */}
              <div className="lg:col-span-5 h-[460px]">
                <AlertFeed
                  alerts={alerts}
                  onAcknowledge={handleAcknowledgeAlert}
                  onResolve={handleResolveAlert}
                  onTrackVehicle={(plate) => {
                    setSelectedVehicle(plate);
                    fetchVehicleRoute(plate);
                    setActiveTab('movement');
                  }}
                  onLocateCamera={(camId) => {
                    const cam = cameras.find((c) => c.id === camId || c.camera_code === camId);
                    if (cam) setInspectedCamera(cam);
                  }}
                />
              </div>
            </div>

            {/* Live Surveillance Camera Grid */}
            <div className="pt-2">
              <CameraGrid
                cameras={cameras}
                recentEvents={events}
                onSelectCamera={(cam) => setInspectedCamera(cam)}
              />
            </div>
          </div>
        )}

        {/* Tab 2: GIS & Vehicle Movement Tracing (Section 6) */}
        {activeTab === 'movement' && (
          <div className="space-y-6">
            <VehicleSearch
              onSearch={(plate) => {
                setSelectedVehicle(plate);
                fetchVehicleRoute(plate);
              }}
              selectedVehicle={selectedVehicle}
              routeEvents={routeEvents}
              cameras={cameras}
              onTriggerEventForVehicle={(plate) => handleManualTrigger(undefined, plate)}
              onSelectCamera={(cam) => setInspectedCamera(cam)}
            />

            <div className="h-[480px] rounded-xl overflow-hidden border border-slate-800">
              <CameraMap
                cameras={cameras}
                activeAlerts={alerts}
                routeEvents={routeEvents}
                selectedVehicle={selectedVehicle}
                onCameraClick={(cam) => setInspectedCamera(cam)}
              />
            </div>
          </div>
        )}

        {/* Tab 3: Camera Registry & Onboarding (Section 3) */}
        {activeTab === 'registry' && (
          <CameraRegistry
            cameras={cameras}
            role={role}
            onAddCamera={handleAddCamera}
            onUpdateCamera={handleUpdateCamera}
            onViewAudit={handleViewCameraAudit}
            onSelectCamera={(cam) => setInspectedCamera(cam)}
          />
        )}

        {/* Tab 4: Watchlist & Alert Rules (Section 8) */}
        {activeTab === 'watchlist' && (
          <WatchlistManager
            watchlist={watchlist}
            role={role}
            onAddWatchlist={handleAddWatchlist}
            onToggleActive={handleToggleWatchlistActive}
            onDeleteWatchlist={handleDeleteWatchlist}
            onTestMatch={handleTestMatch}
          />
        )}

        {/* Tab 5: AI Simulator & Ingestion Pipeline (Section 2 & 9) */}
        {activeTab === 'simulator' && (
          <SimulatorControls
            stats={stats}
            cameras={cameras}
            recentEvents={events}
            onToggleSimulator={handleToggleSimulator}
            onChangeInterval={handleChangeSimulatorInterval}
            onManualTrigger={handleManualTrigger}
          />
        )}

        {/* Tab 6: API Documentation & Live Execution Console (Section 2 & 8) */}
        {activeTab === 'api_docs' && <ApiExplorer />}

        {/* Tab 7: Architecture, ER Diagram & 80k Scalability Notes (Section 1, 6, 12, 14) */}
        {activeTab === 'architecture' && <ArchitectureDocs />}
      </main>

      {/* Camera Inspection Modal */}
      {inspectedCamera && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-mono">
                <span className="text-cyan-400 font-bold bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 text-sm">
                  {inspectedCamera.camera_code}
                </span>
                <span className="text-white font-bold text-sm">{inspectedCamera.name}</span>
              </div>
              <button
                onClick={() => setInspectedCamera(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
              {inspectedCamera.stream_url ? (
                <video
                  src={inspectedCamera.stream_url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                  NO LIVE FEED SIGNAL
                </div>
              )}
              <div className="absolute top-2 left-2 bg-black/70 px-2 py-0.5 rounded text-[10px] font-mono text-cyan-400">
                {inspectedCamera.resolution} • {inspectedCamera.fps} FPS • {inspectedCamera.protocol}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block uppercase text-[10px]">Department</span>
                <span className="font-semibold text-slate-200">{inspectedCamera.department}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block uppercase text-[10px]">Zone</span>
                <span className="font-semibold text-slate-200">{inspectedCamera.zone}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono">
                <span className="text-slate-500 block uppercase text-[10px]">GPS Coordinates</span>
                <span className="text-cyan-400">
                  {inspectedCamera.latitude.toFixed(6)}, {inspectedCamera.longitude.toFixed(6)}
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block uppercase text-[10px]">Health Status</span>
                <span
                  className={`font-bold capitalize ${
                    inspectedCamera.status === 'online'
                      ? 'text-emerald-400'
                      : inspectedCamera.status === 'degraded'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {inspectedCamera.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-500 text-xs py-4 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            okDriver CCTV Intelligence Platform • Gujarat Police Innovation Hackathon 2026 Submission Prototype
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>FastAPI + PostgreSQL + React + WebSockets + Leaflet</span>
            <span className="text-slate-600">|</span>
            <a href="/api/openapi.json" target="_blank" className="hover:text-cyan-400 transition-colors">
              OpenAPI Spec
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
