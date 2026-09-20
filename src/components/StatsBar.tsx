import React from 'react';
import {
  Cctv,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BellRing,
  Activity,
  FilterX,
  Radio,
} from 'lucide-react';
import { SystemStats } from '../types.ts';

interface StatsBarProps {
  stats: SystemStats | null;
  onFilterStatus?: (status: string) => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats, onFilterStatus }) => {
  if (!stats) {
    return (
      <div className="bg-slate-900 border-b border-slate-800 p-4 animate-pulse">
        <div className="h-6 bg-slate-800 rounded w-1/3"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/80 border-b border-slate-800/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Total Cameras */}
          <div className="bg-slate-850/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between hover:border-slate-700 transition-all">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">CCTV Cameras</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-bold text-white tracking-tight">{stats.total_cameras}</span>
                <span className="text-[10px] text-slate-400">Total</span>
              </div>
            </div>
            <div className="p-2 bg-slate-800 rounded-lg text-cyan-400">
              <Cctv className="w-4 h-4" />
            </div>
          </div>

          {/* Camera Health Split */}
          <div
            onClick={() => onFilterStatus && onFilterStatus('health')}
            className="bg-slate-850/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-slate-700 transition-all"
          >
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Camera Health</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="flex items-center text-xs font-semibold text-emerald-400 gap-1" title="Online">
                  <CheckCircle2 className="w-3 h-3" /> {stats.online_cameras}
                </span>
                <span className="flex items-center text-xs font-semibold text-amber-400 gap-1" title="Degraded">
                  <AlertTriangle className="w-3 h-3" /> {stats.degraded_cameras}
                </span>
                <span className="flex items-center text-xs font-semibold text-rose-400 gap-1" title="Offline">
                  <XCircle className="w-3 h-3" /> {stats.offline_cameras}
                </span>
              </div>
            </div>
            <div className="p-2 bg-slate-800 rounded-lg text-emerald-400">
              <Radio className="w-4 h-4" />
            </div>
          </div>

          {/* Active Alerts */}
          <div className="bg-gradient-to-br from-red-950/40 to-slate-900 border border-red-900/50 rounded-xl p-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">Active Alerts</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-bold text-red-300 tracking-tight">{stats.active_alerts}</span>
                <span className="text-[10px] text-red-400/80 font-medium">Unresolved</span>
              </div>
            </div>
            <div className="p-2 bg-red-950/80 rounded-lg text-red-400 border border-red-800/60">
              <BellRing className="w-4 h-4 animate-bounce" />
            </div>
          </div>

          {/* AI Detections */}
          <div className="bg-slate-850/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between hover:border-slate-700 transition-all">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">AI Detections</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-bold text-white tracking-tight">{stats.total_events}</span>
                <span className="text-[10px] text-cyan-400">({stats.events_last_hour}/hr)</span>
              </div>
            </div>
            <div className="p-2 bg-slate-800 rounded-lg text-blue-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          {/* Duplicate Suppression */}
          <div className="bg-slate-850/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between hover:border-slate-700 transition-all">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Suppressed Dupes</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-bold text-emerald-400 tracking-tight">
                  {stats.duplicates_suppressed}
                </span>
                <span className="text-[10px] text-slate-400">60s Window</span>
              </div>
            </div>
            <div className="p-2 bg-slate-800 rounded-lg text-emerald-400" title="ANPR duplicate alert suppression filter">
              <FilterX className="w-4 h-4" />
            </div>
          </div>

          {/* Ingestion Rate */}
          <div className="bg-slate-850/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between hover:border-slate-700 transition-all">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Ingestion Stream</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-bold text-cyan-400 tracking-tight">
                  ~{stats.ingestion_rate_per_min}
                </span>
                <span className="text-[10px] text-slate-400">events/min</span>
              </div>
            </div>
            <div className="p-2 bg-slate-800 rounded-lg text-cyan-400">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
