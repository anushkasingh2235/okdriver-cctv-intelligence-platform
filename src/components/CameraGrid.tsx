import React, { useState } from 'react';
import {
  Cctv,
  Maximize2,
  Minimize2,
  RefreshCw,
  Video,
  VideoOff,
  AlertCircle,
  Eye,
  Crosshair,
  Shield,
  Clock,
} from 'lucide-react';
import { Camera, DetectionEvent } from '../types.ts';

interface CameraGridProps {
  cameras: Camera[];
  recentEvents: DetectionEvent[];
  onSelectCamera?: (camera: Camera) => void;
  onFilterZone?: (zone: string) => void;
}

export const CameraGrid: React.FC<CameraGridProps> = ({
  cameras,
  recentEvents,
  onSelectCamera,
}) => {
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [enlargedCamId, setEnlargedCamId] = useState<string | null>(null);

  // Extract unique zones
  const zones = Array.from(new Set(cameras.map((c) => c.zone)));

  const filteredCameras = cameras.filter((cam) => {
    if (selectedZone !== 'all' && cam.zone !== selectedZone) return false;
    if (selectedStatus !== 'all' && cam.status !== selectedStatus) return false;
    return true;
  });

  // Helper to find latest detection on a camera
  const getLatestDetection = (camId: string) => {
    return recentEvents.find((e) => e.camera_id === camId || e.camera_code === camId);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            ONLINE
          </span>
        );
      case 'degraded':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/80 text-amber-400 border border-amber-800">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            DEGRADED
          </span>
        );
      case 'offline':
      default:
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950/80 text-rose-400 border border-rose-800">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            OFFLINE
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <Cctv className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Surveillance Feeds ({filteredCameras.length}/{cameras.length})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-cyan-500 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="online">Online Only</option>
            <option value="degraded">Degraded</option>
            <option value="offline">Offline</option>
          </select>

          {/* Zone Filter */}
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-cyan-500 outline-none"
          >
            <option value="all">All Zones ({zones.length})</option>
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Feeds */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredCameras.map((camera) => {
          const latest = getLatestDetection(camera.id);
          const isEnlarged = enlargedCamId === camera.id;

          return (
            <div
              key={camera.id}
              className={`group bg-slate-900 border rounded-xl overflow-hidden transition-all duration-200 flex flex-col ${
                camera.status === 'online'
                  ? 'border-slate-800 hover:border-slate-700 shadow-sm'
                  : camera.status === 'degraded'
                  ? 'border-amber-900/50'
                  : 'border-rose-950 opacity-85'
              }`}
            >
              {/* CCTV Header Overlay */}
              <div className="bg-slate-950 px-3 py-2 border-b border-slate-800/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate">
                  <span className="font-mono font-bold text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/50 text-[11px]">
                    {camera.camera_code}
                  </span>
                  <span className="font-semibold text-slate-200 truncate" title={camera.name}>
                    {camera.name}
                  </span>
                </div>
                <div>{statusBadge(camera.status)}</div>
              </div>

              {/* Video Screen / Simulation Canvas */}
              <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                {camera.status !== 'offline' ? (
                  <>
                    {camera.stream_url ? (
                      <video
                        src={camera.stream_url}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                    ) : (
                      // Canvas surveillance visualizer
                      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black opacity-80" />
                        <Cctv className="w-10 h-10 text-slate-700 animate-pulse relative z-10" />
                        <span className="text-[11px] font-mono text-slate-500 mt-1 relative z-10">
                          {camera.protocol} FEED ACTIVE
                        </span>
                      </div>
                    )}

                    {/* Scanlines Effect */}
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-cyan-950/5 to-transparent bg-[length:100%_4px] opacity-40"></div>

                    {/* Surveillance HUD Overlay */}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                      <span>REC</span>
                      <span className="text-slate-500">|</span>
                      <span>{camera.fps} FPS</span>
                      <span className="text-slate-500">|</span>
                      <span>{camera.resolution}</span>
                    </div>

                    <div className="absolute top-2 right-2 flex items-center gap-1">
                      <span className="bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-mono text-cyan-400 border border-cyan-900/60">
                        {camera.camera_type}
                      </span>
                    </div>

                    {/* Real-time AI Bounding Box overlay when an ANPR event is recent */}
                    {latest && (
                      <div
                        className="absolute border-2 border-emerald-400 bg-emerald-500/10 rounded-sm pointer-events-none transition-all"
                        style={{
                          left: '25%',
                          top: '30%',
                          width: '50%',
                          height: '40%',
                        }}
                      >
                        <div className="absolute -top-5 left-0 bg-emerald-500 text-black px-1.5 py-0.2 text-[9px] font-bold font-mono tracking-wider rounded-t">
                          ANPR: {latest.vehicle_number} ({Math.round(latest.confidence * 100)}%)
                        </div>
                      </div>
                    )}

                    {/* Bottom Timestamp HUD */}
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-mono text-slate-300 bg-black/60 px-2 py-1 rounded">
                      <span className="truncate">{camera.zone}</span>
                      <span className="text-amber-400">
                        {new Date().toLocaleTimeString()} IST
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <VideoOff className="w-8 h-8 text-rose-500/60 mb-2" />
                    <span className="text-xs font-semibold text-rose-400">NO SIGNAL</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Stream Disconnected</span>
                  </div>
                )}
              </div>

              {/* Card Footer Info */}
              <div className="p-3 bg-slate-900 flex-1 flex flex-col justify-between text-xs">
                <div className="space-y-1">
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span className="truncate">{camera.department}</span>
                    <span className="text-[10px] text-slate-500">
                      {camera.protocol}
                    </span>
                  </div>

                  {latest && (
                    <div className="mt-2 p-1.5 bg-slate-950/80 border border-slate-800 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Crosshair className="w-3 h-3 text-emerald-400" />
                        <span className="font-mono font-bold text-white">
                          {latest.vehicle_number}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(latest.detected_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-2.5 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span className="text-[10px]">
                      {new Date(camera.last_heartbeat).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {onSelectCamera && (
                    <button
                      onClick={() => onSelectCamera(camera)}
                      className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 text-[11px]"
                    >
                      <Eye className="w-3 h-3" />
                      Inspect
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
