import React, { useState } from 'react';
import {
  Cpu,
  Play,
  Pause,
  Zap,
  Sliders,
  FilterX,
  Activity,
  Terminal,
  Clock,
  ShieldAlert,
  Car,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { Camera, DetectionEvent, SystemStats } from '../types.ts';

interface SimulatorControlsProps {
  stats: SystemStats | null;
  cameras: Camera[];
  recentEvents: DetectionEvent[];
  onToggleSimulator: () => void;
  onChangeInterval: (sec: number) => void;
  onManualTrigger: (cameraId?: string, plate?: string) => void;
}

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  stats,
  cameras,
  recentEvents,
  onToggleSimulator,
  onChangeInterval,
  onManualTrigger,
}) => {
  const [selectedCam, setSelectedCam] = useState<string>('');
  const [customPlate, setCustomPlate] = useState<string>('GJ01XX0001');
  const [activeJsonEvent, setActiveJsonEvent] = useState<DetectionEvent | null>(
    recentEvents[0] || null
  );

  const isSimActive = stats?.simulator_active ?? true;
  const currentInterval = stats?.simulator_interval_sec ?? 10;

  const uniqueEvents = React.useMemo(() => {
    const map = new Map<string, DetectionEvent>();
    recentEvents.forEach((e) => {
      if (!map.has(e.id)) {
        map.set(e.id, e);
      }
    });
    return Array.from(map.values());
  }, [recentEvents]);

  const handleManualPost = (e: React.FormEvent) => {
    e.preventDefault();
    onManualTrigger(selectedCam || undefined, customPlate || undefined);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            AI Video Analytics Ingestion Engine & Simulator
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Demonstrating Section 2 & 9: Real-time event pipeline, watchlist correlation, and duplicate suppression
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSimulator}
            className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md ${
              isSimActive
                ? 'bg-amber-950/80 hover:bg-amber-900 border border-amber-800 text-amber-300'
                : 'bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 text-emerald-300'
            }`}
          >
            {isSimActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isSimActive ? 'Pause Background Ingestion' : 'Resume Background Ingestion'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Simulator Parameters */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Generator Controls
          </h3>

          {/* Interval Selector */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Event Generation Frequency:</span>
              <span className="font-mono text-cyan-400 font-bold">Every {currentInterval}s</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 20].map((sec) => (
                <button
                  key={sec}
                  onClick={() => onChangeInterval(sec)}
                  className={`py-2 rounded-lg text-xs font-semibold border transition-all ${
                    currentInterval === sec
                      ? 'bg-cyan-950 border-cyan-700 text-cyan-300 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sec} Seconds
                </button>
              ))}
            </div>
          </div>

          {/* Duplicate Suppression Info Card */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <FilterX className="w-4 h-4" />
                Duplicate Suppression
              </span>
              <span className="font-mono text-xs text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                Window: 60s
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              If the same watchlist entity triggers on the same camera within 60 seconds, new alert creation is suppressed to prevent alert storms while still persisting the detection event for audit reporting.
            </p>
            <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Suppressed Hits:</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                {stats?.duplicates_suppressed ?? 0}
              </span>
            </div>
          </div>

          {/* Manual Synthetic Trigger */}
          <form onSubmit={handleManualPost} className="pt-3 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              Manual Event Injection
            </h4>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Target Camera</label>
              <select
                value={selectedCam}
                onChange={(e) => setSelectedCam(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white outline-none focus:border-cyan-500"
              >
                <option value="">Random Online Camera</option>
                {cameras
                  .filter((c) => c.status !== 'offline')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.camera_code} — {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Vehicle License Plate</label>
              <input
                type="text"
                value={customPlate}
                onChange={(e) => setCustomPlate(e.target.value.toUpperCase())}
                placeholder="e.g. GJ01XX0001 (triggers alert)"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-900/40"
            >
              <Zap className="w-3.5 h-3.5" />
              Fire Detection Event
            </button>
          </form>
        </div>

        {/* Live Event Stream Log */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-[520px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Live Ingestion Log (WebSocket Stream)
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">
              Auto-updating
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 mt-2 space-y-1 pr-1">
            {uniqueEvents.map((evt) => (
              <div
                key={evt.id}
                onClick={() => setActiveJsonEvent(evt)}
                className={`p-2 rounded-lg cursor-pointer transition-colors text-xs ${
                  activeJsonEvent?.id === evt.id
                    ? 'bg-slate-800/90 border border-cyan-800'
                    : 'hover:bg-slate-950/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-cyan-400 bg-cyan-950/80 px-1.5 py-0.2 rounded border border-cyan-800 text-[10px]">
                    {evt.camera_code}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(evt.detected_at).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono text-white font-semibold">{evt.vehicle_number}</span>
                  <span className="text-emerald-400 font-mono text-[11px]">
                    {Math.round(evt.confidence * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* JSON Payload Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-[520px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Inference Payload Inspector
            </h3>
            <span className="text-[10px] text-cyan-400 font-mono">
              {activeJsonEvent ? activeJsonEvent.id : 'No Selection'}
            </span>
          </div>

          <div className="flex-1 bg-slate-950 rounded-xl p-3 mt-3 border border-slate-800/80 overflow-y-auto font-mono text-[11px] text-slate-300">
            {activeJsonEvent ? (
              <pre className="text-cyan-300 whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(activeJsonEvent, null, 2)}
              </pre>
            ) : (
              <div className="text-slate-500 text-center py-20">
                Click any event in the ingestion log to inspect the edge payload.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
