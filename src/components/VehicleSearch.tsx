import React, { useState, useEffect } from 'react';
import {
  Search,
  Navigation,
  Clock,
  MapPin,
  Car,
  Calendar,
  Zap,
  Activity,
  ArrowRight,
  ShieldAlert,
  Info,
} from 'lucide-react';
import { DetectionEvent, Camera } from '../types.ts';

interface VehicleSearchProps {
  onSearch: (vehicleNumber: string) => void;
  selectedVehicle: string | null;
  routeEvents: DetectionEvent[];
  cameras: Camera[];
  onTriggerEventForVehicle?: (vehicleNumber: string) => void;
  onSelectCamera?: (camera: Camera) => void;
}

export const VehicleSearch: React.FC<VehicleSearchProps> = ({
  onSearch,
  selectedVehicle,
  routeEvents,
  cameras,
  onTriggerEventForVehicle,
  onSelectCamera,
}) => {
  const [inputVal, setInputVal] = useState<string>(selectedVehicle || 'GJ01XX0001');

  const uniqueRouteEvents = React.useMemo(() => {
    const map = new Map<string, DetectionEvent>();
    routeEvents.forEach((e) => {
      if (!map.has(e.id)) {
        map.set(e.id, e);
      }
    });
    return Array.from(map.values());
  }, [routeEvents]);

  useEffect(() => {
    if (selectedVehicle) {
      setInputVal(selectedVehicle);
    }
  }, [selectedVehicle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      onSearch(inputVal.trim().toUpperCase());
    }
  };

  const handleQuickSelect = (plate: string) => {
    setInputVal(plate);
    onSearch(plate);
  };

  // Compute total travel stats
  const totalDetections = routeEvents.length;
  let estimatedDurationMins = 0;
  if (totalDetections > 1) {
    const first = new Date(routeEvents[0].detected_at).getTime();
    const last = new Date(routeEvents[routeEvents.length - 1].detected_at).getTime();
    estimatedDurationMins = Math.max(1, Math.round((last - first) / 60000));
  }

  return (
    <div className="space-y-4">
      {/* Search Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
              <Car className="w-4 h-4 text-cyan-400" />
              GIS Vehicle Movement History & Tracking
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Query cross-camera ANPR chronological sightings and reconstruct vehicle travel path
            </p>
          </div>

          {/* Quick Demo Plate Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-slate-400 font-medium mr-1">Demo Targets:</span>
            {[
              { plate: 'GJ01XX0001', label: 'Stolen Scorpio (4 hits)' },
              { plate: 'GJ05AB1234', label: 'Blacklisted Ace' },
              { plate: 'GJ27CD5678', label: 'Wanted Creta' },
            ].map(({ plate, label }) => (
              <button
                key={plate}
                onClick={() => handleQuickSelect(plate)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  inputVal === plate
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                }`}
              >
                {plate}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input Form */}
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value.toUpperCase())}
              placeholder="Enter Gujarat Vehicle Registration (e.g., GJ01XX0001, GJ05AB1234)..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white font-mono font-semibold placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-cyan-900/30"
          >
            <Navigation className="w-4 h-4" />
            Trace Path
          </button>
          {onTriggerEventForVehicle && (
            <button
              type="button"
              onClick={() => onTriggerEventForVehicle(inputVal)}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-400 text-xs font-semibold flex items-center gap-1.5 transition-all"
              title="Post a new synthetic detection event for this plate to extend the movement path"
            >
              <Zap className="w-3.5 h-3.5" />
              Simulate Next Sighting
            </button>
          )}
        </form>

        {/* Route Summary Box */}
        {selectedVehicle && (
          <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-cyan-400 font-bold text-sm bg-cyan-950/70 px-2.5 py-0.5 rounded border border-cyan-800">
                {selectedVehicle}
              </span>
              <span>
                Sightings: <strong className="text-white">{totalDetections}</strong> camera checkpoints
              </span>
              {totalDetections > 1 && (
                <span>
                  Span: <strong className="text-emerald-400">~{estimatedDurationMins} minutes</strong>
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              Blue dashed polyline on the GIS map connects checkpoints in chronological order
            </div>
          </div>
        )}
      </div>

      {/* Chronological Timeline */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" />
          Chronological Sighting Sequence ({routeEvents.length} recorded checkpoints)
        </h3>

        {uniqueRouteEvents.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-lg">
            <Car className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
            No historical detections found for plate &quot;{selectedVehicle || inputVal}&quot;.
            <p className="text-[11px] text-slate-400 mt-1">
              Click &quot;Simulate Next Sighting&quot; above or pick a demo target like GJ01XX0001 to view movement.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-cyan-500 before:via-blue-500 before:to-emerald-500">
            {uniqueRouteEvents.map((evt, idx) => {
              const cam = cameras.find((c) => c.id === evt.camera_id || c.camera_code === evt.camera_code);
              const speed = (evt.raw_payload as any)?.speed_kmh || 55;
              const lane = (evt.raw_payload as any)?.lane || 2;

              return (
                <div key={evt.id} className="relative group">
                  {/* Waypoint Number Pin */}
                  <div className="absolute -left-6 top-1.5 w-6 h-6 rounded-full bg-slate-900 border-2 border-cyan-400 text-cyan-300 font-bold text-xs flex items-center justify-center shadow-md">
                    {idx + 1}
                  </div>

                  {/* Checkpoint Card */}
                  <div className="ml-3 bg-slate-950/80 border border-slate-800 group-hover:border-cyan-800/80 rounded-xl p-3.5 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800/60">
                          {evt.camera_code}
                        </span>
                        <h4 className="text-sm font-semibold text-white">
                          {evt.camera_name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span className="text-cyan-300 font-medium">
                          {new Date(evt.detected_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                        <span className="text-slate-500">|</span>
                        <span>{new Date(evt.detected_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Metadata specs */}
                    <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block uppercase">Confidence</span>
                        <span className="font-bold text-emerald-400 font-mono">
                          {Math.round(evt.confidence * 100)}% Match
                        </span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block uppercase">Speed Est.</span>
                        <span className="font-bold text-white font-mono">{speed} km/h</span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block uppercase">Lane</span>
                        <span className="font-bold text-slate-200 font-mono">Lane #{lane}</span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block uppercase">Vehicle Class</span>
                        <span className="font-bold text-slate-200 font-mono">{evt.vehicle_type || 'SUV'}</span>
                      </div>
                    </div>

                    {/* Location coordinates */}
                    {cam && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
                        <div className="flex items-center gap-1 font-mono text-[11px]">
                          <MapPin className="w-3 h-3 text-cyan-400" />
                          <span>GPS: {cam.latitude.toFixed(4)} N, {cam.longitude.toFixed(4)} E</span>
                          <span className="text-slate-500">({cam.zone})</span>
                        </div>

                        {onSelectCamera && (
                          <button
                            onClick={() => onSelectCamera(cam)}
                            className="text-cyan-400 hover:text-cyan-300 text-[11px] font-semibold flex items-center gap-1"
                          >
                            Inspect Feed <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
