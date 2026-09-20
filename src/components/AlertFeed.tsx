import React, { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  Clock,
  MapPin,
  Car,
  User,
  Search,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Alert, AlertStatus, WatchlistReason } from '../types.ts';

interface AlertFeedProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
  onResolve: (alertId: string) => void;
  onLocateCamera?: (cameraId: string) => void;
  onTrackVehicle?: (vehicleNumber: string) => void;
}

export const AlertFeed: React.FC<AlertFeedProps> = ({
  alerts,
  onAcknowledge,
  onResolve,
  onLocateCamera,
  onTrackVehicle,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredAlerts = alerts.filter((a) => {
    if (filterStatus !== 'all' && a.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        a.matched_identifier.toLowerCase().includes(q) ||
        a.camera_code.toLowerCase().includes(q) ||
        a.camera_name.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const uniqueAlerts = React.useMemo(() => {
    const map = new Map<string, Alert>();
    filteredAlerts.forEach((a) => {
      if (!map.has(a.id)) {
        map.set(a.id, a);
      }
    });
    return Array.from(map.values());
  }, [filteredAlerts]);

  const getReasonBadge = (reason: WatchlistReason) => {
    switch (reason) {
      case 'stolen':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800 uppercase tracking-wider">
            STOLEN VEHICLE
          </span>
        );
      case 'wanted':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-800 uppercase tracking-wider">
            WANTED / APPREHEND
          </span>
        );
      case 'blacklisted':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800 uppercase tracking-wider">
            BLACKLISTED
          </span>
        );
      case 'missing':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-800 uppercase tracking-wider">
            MISSING / AMBER
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase tracking-wider">
            {reason}
          </span>
        );
    }
  };

  const getStatusBadge = (status: AlertStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-red-400 bg-red-950/80 px-2 py-0.5 rounded-full border border-red-800 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
            NEW
          </span>
        );
      case 'acknowledged':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            ACKNOWLEDGED
          </span>
        );
      case 'resolved':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800">
            <CheckCircle2 className="w-3 h-3" />
            RESOLVED
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full max-h-[640px]">
      {/* Feed Header */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BellRing className="w-4 h-4 text-red-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Real-Time Alert Feed ({alerts.filter((a) => a.status === 'new').length} Active)
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 text-xs">
          {['all', 'new', 'acknowledged', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-0.5 rounded-md capitalize text-[11px] font-semibold transition-all ${
                filterStatus === st
                  ? 'bg-slate-800 text-cyan-400 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Search Filter */}
      <div className="p-2 border-b border-slate-800/80 bg-slate-900">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter alerts by plate, camera code, or reason..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Alert List Scrollable */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-2">
        {uniqueAlerts.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
            No alerts matching current filter criteria.
          </div>
        ) : (
          uniqueAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded-lg border transition-all ${
                alert.status === 'new'
                  ? 'bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-900 border-red-900/60 shadow-sm'
                  : alert.status === 'acknowledged'
                  ? 'bg-slate-900/90 border-amber-900/40'
                  : 'bg-slate-950/60 border-slate-800/80 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {getReasonBadge(alert.reason)}
                  {getStatusBadge(alert.status)}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {new Date(alert.created_at).toLocaleTimeString()}
                </div>
              </div>

              {/* Vehicle & Plate Target */}
              <div className="mt-2 flex items-baseline justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-extrabold text-white tracking-wider bg-slate-950 px-2 py-0.5 rounded border border-slate-700">
                    {alert.matched_identifier}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Match Confidence: <span className="text-emerald-400 font-bold">{Math.round(alert.confidence * 100)}%</span>
                  </span>
                </div>
              </div>

              {/* Camera & Location Info */}
              <div className="mt-2 text-xs text-slate-300 flex items-center justify-between">
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="font-mono text-cyan-300 font-bold">{alert.camera_code}</span>
                  <span className="text-slate-400 truncate">— {alert.camera_name}</span>
                </div>
              </div>

              {/* Notes / Details */}
              {alert.notes && (
                <div className="mt-1.5 text-[11px] text-slate-400 bg-slate-950/70 p-1.5 rounded border border-slate-800/60 font-mono">
                  {alert.notes}
                </div>
              )}

              {/* Actions */}
              <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {onTrackVehicle && (
                    <button
                      onClick={() => onTrackVehicle(alert.matched_identifier)}
                      className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
                    >
                      <Car className="w-3 h-3" />
                      Trace Route
                    </button>
                  )}
                  {onLocateCamera && (
                    <button
                      onClick={() => onLocateCamera(alert.camera_id)}
                      className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
                    >
                      <MapPin className="w-3 h-3" />
                      Locate Map
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {alert.status === 'new' && (
                    <button
                      onClick={() => onAcknowledge(alert.id)}
                      className="px-2.5 py-1 rounded bg-amber-950 hover:bg-amber-900 border border-amber-800 text-amber-300 text-[11px] font-semibold flex items-center gap-1 transition-all"
                    >
                      <Check className="w-3 h-3" />
                      Acknowledge
                    </button>
                  )}
                  {alert.status !== 'resolved' && (
                    <button
                      onClick={() => onResolve(alert.id)}
                      className="px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-[11px] font-semibold flex items-center gap-1 transition-all"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
