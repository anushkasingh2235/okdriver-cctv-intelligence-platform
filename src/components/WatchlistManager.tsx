import React, { useState } from 'react';
import {
  ShieldAlert,
  Plus,
  Car,
  User,
  CheckCircle2,
  XCircle,
  Trash2,
  Zap,
  Clock,
  Search,
  Filter,
  AlertTriangle,
  X,
} from 'lucide-react';
import { WatchlistItem, WatchlistReason, WatchlistEntityType, UserRole } from '../types.ts';

interface WatchlistManagerProps {
  watchlist: WatchlistItem[];
  role: UserRole;
  onAddWatchlist: (item: Partial<WatchlistItem>) => Promise<boolean>;
  onToggleActive: (id: string, active: boolean) => Promise<boolean>;
  onDeleteWatchlist: (id: string) => Promise<boolean>;
  onTestMatch: (identifier: string) => void;
}

export const WatchlistManager: React.FC<WatchlistManagerProps> = ({
  watchlist,
  role,
  onAddWatchlist,
  onToggleActive,
  onDeleteWatchlist,
  onTestMatch,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterReason, setFilterReason] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [entityType, setEntityType] = useState<WatchlistEntityType>('vehicle');
  const [identifier, setIdentifier] = useState('');
  const [reason, setReason] = useState<WatchlistReason>('stolen');
  const [ownerName, setOwnerName] = useState('');
  const [firNumber, setFirNumber] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [policeStation, setPoliceStation] = useState('Ahmedabad Crime Branch');
  const [notes, setNotes] = useState('');

  const filtered = watchlist.filter((item) => {
    if (filterReason !== 'all' && item.reason !== filterReason) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.identifier.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q) ||
        item.metadata?.owner_name?.toLowerCase().includes(q) ||
        item.metadata?.fir_number?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier) return;

    const success = await onAddWatchlist({
      entity_type: entityType,
      identifier: identifier.toUpperCase().trim(),
      reason,
      metadata: {
        owner_name: ownerName,
        fir_number: firNumber,
        vehicle_model: vehicleModel,
        police_station: policeStation,
        notes,
      },
      active: true,
    });

    if (success) {
      setIsAddModalOpen(false);
      setIdentifier('');
      setOwnerName('');
      setFirNumber('');
      setVehicleModel('');
      setNotes('');
    }
  };

  const getReasonBadge = (r: WatchlistReason) => {
    switch (r) {
      case 'stolen':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
            STOLEN
          </span>
        );
      case 'wanted':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-800">
            WANTED
          </span>
        );
      case 'blacklisted':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
            BLACKLISTED
          </span>
        );
      case 'missing':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-800">
            MISSING
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
            {r}
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
            Watchlist Database & Real-Time Alert Correlator
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronized with Crime and Criminal Tracking Network (CCTNS) / State Police Registry
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-cyan-900/40"
        >
          <Plus className="w-4 h-4" />
          Add Target Entry
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by license plate, person ID, FIR number, or suspect name..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={filterReason}
            onChange={(e) => setFilterReason(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="all">All Categories ({watchlist.length})</option>
            <option value="stolen">Stolen Vehicles</option>
            <option value="wanted">Wanted / Fugitives</option>
            <option value="blacklisted">Blacklisted / Toll Evasion</option>
            <option value="missing">Missing / Amber</option>
          </select>
        </div>
      </div>

      {/* Watchlist Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className={`bg-slate-900 border rounded-xl p-4 transition-all flex flex-col justify-between ${
              item.active
                ? 'border-slate-800 hover:border-slate-700'
                : 'border-slate-800/50 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-slate-800 rounded-lg text-slate-300">
                    {item.entity_type === 'vehicle' ? (
                      <Car className="w-4 h-4 text-cyan-400" />
                    ) : (
                      <User className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                  {getReasonBadge(item.reason)}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onToggleActive(item.id, !item.active)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                      item.active
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {item.active ? 'ACTIVE' : 'MUTED'}
                  </button>
                  {role === 'admin' && (
                    <button
                      onClick={() => onDeleteWatchlist(item.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Identifier */}
              <div className="mt-3">
                <span className="font-mono text-lg font-black text-white tracking-wider bg-slate-950 px-2.5 py-1 rounded border border-slate-800 inline-block">
                  {item.identifier}
                </span>
                {item.metadata?.vehicle_model && (
                  <span className="ml-2 text-xs text-slate-300 font-medium">
                    {item.metadata.vehicle_model}
                  </span>
                )}
              </div>

              {/* Metadata Details */}
              <div className="mt-3 space-y-1 text-xs text-slate-400">
                {item.metadata?.fir_number && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Case / FIR:</span>
                    <span className="font-mono text-slate-300 font-semibold">{item.metadata.fir_number}</span>
                  </div>
                )}
                {item.metadata?.owner_name && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Target Name:</span>
                    <span className="text-slate-200">{item.metadata.owner_name}</span>
                  </div>
                )}
                {item.metadata?.police_station && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Jurisdiction:</span>
                    <span className="text-slate-300 truncate">{item.metadata.police_station}</span>
                  </div>
                )}
                {item.metadata?.notes && (
                  <p className="mt-2 text-[11px] text-slate-400 bg-slate-950/60 p-2 rounded border border-slate-800/80">
                    {item.metadata.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Test Simulation Button */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-mono">
                Added {new Date(item.created_at).toLocaleDateString()}
              </span>
              <button
                onClick={() => onTestMatch(item.identifier)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-700 text-cyan-400 text-[11px] font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                title="Immediately trigger a detection event for this target to test real-time alerting"
              >
                <Zap className="w-3 h-3 text-cyan-400" />
                Simulate Match Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Target Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Add Surveillance Watchlist Target
                </h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Entity Type</label>
                  <select
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value as WatchlistEntityType)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-cyan-500"
                  >
                    <option value="vehicle">Vehicle (License Plate)</option>
                    <option value="person">Person (Suspect / Wanted)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Alert Category</label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value as WatchlistReason)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-cyan-500"
                  >
                    <option value="stolen">Stolen Vehicle</option>
                    <option value="wanted">Wanted Suspect / Fugitive</option>
                    <option value="blacklisted">Blacklisted / Evasion</option>
                    <option value="missing">Missing Person / Amber</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Identifier (Plate Number or Person ID) *
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
                  placeholder="e.g. GJ01XX9988 or P-8821"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Vehicle Model / Description</label>
                  <input
                    type="text"
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. Mahindra Scorpio Black"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Target / Owner Name</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Unknown Driver / Suspect"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">FIR / Crime Case #</label>
                  <input
                    type="text"
                    value={firNumber}
                    onChange={(e) => setFirNumber(e.target.value)}
                    placeholder="e.g. FIR-2026/0912"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Police Station</label>
                  <input
                    type="text"
                    value={policeStation}
                    onChange={(e) => setPoliceStation(e.target.value)}
                    placeholder="e.g. Vastrapur PS"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Operational Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Intercept immediately at toll barrier. Driver flagged as flight risk."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                >
                  Save to Watchlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
