import React from 'react';
import {
  Cctv,
  Activity,
  MapPin,
  ListFilter,
  ShieldAlert,
  Cpu,
  FileCode,
  Layers,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Zap,
} from 'lucide-react';
import { UserRole } from '../types.ts';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
  simulatorActive: boolean;
  onToggleSimulator: () => void;
  onTriggerInstantAlert: () => void;
  role: UserRole;
  setRole: (r: UserRole) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  activeAlertCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isConnected,
  simulatorActive,
  onToggleSimulator,
  onTriggerInstantAlert,
  role,
  setRole,
  soundEnabled,
  setSoundEnabled,
  activeAlertCount,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Unified Monitoring', icon: Cctv },
    { id: 'movement', label: 'GIS & Movement Tracing', icon: MapPin },
    { id: 'registry', label: 'Camera Registry', icon: ListFilter },
    { id: 'watchlist', label: 'Watchlist & Rules', icon: ShieldAlert, badge: activeAlertCount },
    { id: 'simulator', label: 'AI Simulator & Pipeline', icon: Cpu },
    { id: 'api_docs', label: 'API & Swagger', icon: FileCode },
    { id: 'architecture', label: 'Architecture & Scalability', icon: Layers },
  ];

  return (
    <header className="bg-slate-900/95 border-b border-slate-800/80 sticky top-0 z-40 backdrop-blur-md">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 shadow-lg shadow-cyan-900/30 text-white font-black text-xl tracking-tighter">
            ok
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full ring-2 ring-slate-900 animate-pulse"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                okDriver CCTV Intelligence Platform
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-800/60">
                  Gujarat Police Hackathon 2026
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400">
              Heterogeneous VMS • Real-Time ANPR • Watchlist Correlation • GIS Tracking
            </p>
          </div>
        </div>

        {/* Live Controls */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* WebSocket Status */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors ${
              isConnected
                ? 'bg-emerald-950/50 border-emerald-800/60 text-emerald-400'
                : 'bg-amber-950/50 border-amber-800/60 text-amber-400'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-emerald-400 animate-ping' : 'bg-amber-400 animate-pulse'
              }`}
            ></span>
            <span className="font-medium">{isConnected ? 'WS Live' : 'Reconnecting...'}</span>
          </div>

          {/* Simulator Toggle */}
          <button
            onClick={onToggleSimulator}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-medium transition-all ${
              simulatorActive
                ? 'bg-cyan-950/70 border-cyan-700 text-cyan-300 hover:bg-cyan-900/80'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
            }`}
            title="Toggle background AI event simulator"
          >
            {simulatorActive ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-slate-400" />}
            AI Sim: {simulatorActive ? 'Active (10s)' : 'Paused'}
          </button>

          {/* Instant Alert Trigger (Quick Demo action) */}
          <button
            onClick={onTriggerInstantAlert}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-200 font-medium transition-all shadow-sm shadow-red-950/50 active:scale-95"
            title="Immediately trigger a watchlist match to demonstrate live alerting"
          >
            <Zap className="w-3.5 h-3.5 text-red-400 fill-current" />
            Fire Demo Alert
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white transition-colors"
            title={soundEnabled ? 'Alert chime enabled' : 'Alert chime muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Role Switcher */}
          <div className="flex items-center bg-slate-800/90 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setRole('admin')}
              className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Admin
            </button>
            <button
              onClick={() => setRole('operator')}
              className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                role === 'operator'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Operator
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4 overflow-x-auto scrollbar-none">
        <nav className="flex space-x-1 py-1.5" aria-label="Tabs">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-red-600 text-white animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
