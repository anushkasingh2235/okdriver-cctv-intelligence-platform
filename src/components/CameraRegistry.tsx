import React, { useState } from 'react';
import {
  Cctv,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Edit2,
  Power,
  History,
  FileJson,
  MapPin,
  Clock,
  Shield,
  X,
  Radio,
  Check,
} from 'lucide-react';
import { Camera, CameraStatus, CameraType, CameraProtocol, AuditLog, UserRole } from '../types.ts';

interface CameraRegistryProps {
  cameras: Camera[];
  role: UserRole;
  onAddCamera: (cameraData: Partial<Camera>) => Promise<boolean>;
  onUpdateCamera: (id: string, updates: Partial<Camera>) => Promise<boolean>;
  onViewAudit: (id: string) => Promise<AuditLog[]>;
  onSelectCamera?: (camera: Camera) => void;
}

export const CameraRegistry: React.FC<CameraRegistryProps> = ({
  cameras,
  role,
  onAddCamera,
  onUpdateCamera,
  onViewAudit,
  onSelectCamera,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [onboardingMode, setOnboardingMode] = useState<'manual' | 'json'>('manual');
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Edit / Audit States
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[] | null>(null);
  const [auditCameraCode, setAuditCameraCode] = useState<string>('');

  // Form State for Manual Onboarding
  const [formData, setFormData] = useState({
    camera_code: '',
    name: '',
    department: 'Ahmedabad Traffic Police',
    latitude: '23.0300',
    longitude: '72.5086',
    camera_type: 'ANPR' as CameraType,
    protocol: 'SIMULATED' as CameraProtocol,
    stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-traffic-at-night-in-a-city-4144-large.mp4',
    status: 'online' as CameraStatus,
    zone: 'SG Highway Corridor',
    fps: 30,
    resolution: '1920x1080',
  });

  const zones = Array.from(new Set(cameras.map((c) => c.zone)));

  const filtered = cameras.filter((c) => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (zoneFilter !== 'all' && c.zone !== zoneFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        c.camera_code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.zone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.camera_code || !formData.name) return;

    const success = await onAddCamera({
      camera_code: formData.camera_code.toUpperCase(),
      name: formData.name,
      department: formData.department,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      camera_type: formData.camera_type,
      protocol: formData.protocol,
      stream_url: formData.stream_url,
      status: formData.status,
      zone: formData.zone,
      fps: formData.fps,
      resolution: formData.resolution,
    });

    if (success) {
      setIsAddModalOpen(false);
      // Reset form
      setFormData({
        camera_code: '',
        name: '',
        department: 'Ahmedabad Traffic Police',
        latitude: '23.0300',
        longitude: '72.5086',
        camera_type: 'ANPR',
        protocol: 'SIMULATED',
        stream_url: 'https://assets.mixkit.co/videos/preview/mixkit-traffic-at-night-in-a-city-4144-large.mp4',
        status: 'online',
        zone: 'SG Highway Corridor',
        fps: 30,
        resolution: '1920x1080',
      });
    }
  };

  const handleJsonSubmit = async () => {
    setJsonError(null);
    try {
      const parsed = JSON.parse(jsonInput);
      if (!parsed.camera_code || !parsed.name || parsed.latitude === undefined || parsed.longitude === undefined) {
        setJsonError('camera_code, name, latitude, longitude are required in JSON payload');
        return;
      }
      const success = await onAddCamera(parsed);
      if (success) {
        setIsAddModalOpen(false);
        setJsonInput('');
      }
    } catch (e: any) {
      setJsonError('Invalid JSON format: ' + e.message);
    }
  };

  const handleToggleStatus = async (cam: Camera) => {
    const nextStatus: CameraStatus = cam.status === 'online' ? 'offline' : 'online';
    await onUpdateCamera(cam.id, { status: nextStatus });
  };

  const handleOpenAudit = async (cam: Camera) => {
    setAuditCameraCode(cam.camera_code);
    const logs = await onViewAudit(cam.id);
    setAuditLogs(logs);
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Cctv className="w-4 h-4 text-cyan-400" />
            CCTV Camera Registry & Onboarding Management
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Heterogeneous source ingestion: ONVIF, RTSP, SIMULATED, and vendor SDK stream endpoints
          </p>
        </div>

        {role === 'admin' ? (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-cyan-900/40"
          >
            <Plus className="w-4 h-4" />
            Onboard New Camera
          </button>
        ) : (
          <span className="text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            Admin access required to onboard/modify cameras
          </span>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by code (e.g. C001), name, department, or zone..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="all">All Statuses ({cameras.length})</option>
            <option value="online">Online</option>
            <option value="degraded">Degraded</option>
            <option value="offline">Offline</option>
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-cyan-500"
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

      {/* Registry Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Camera Code</th>
                <th className="py-3 px-4">Name & Department</th>
                <th className="py-3 px-4">Location / GPS</th>
                <th className="py-3 px-4">Type & Protocol</th>
                <th className="py-3 px-4">Zone</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Heartbeat</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((cam) => (
                <tr key={cam.id} className="hover:bg-slate-850/60 transition-colors">
                  {/* Camera Code */}
                  <td className="py-3 px-4 whitespace-nowrap font-mono font-bold text-cyan-400">
                    {cam.camera_code}
                  </td>

                  {/* Name & Department */}
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{cam.name}</div>
                    <div className="text-[11px] text-slate-400">{cam.department}</div>
                  </td>

                  {/* Location / GPS */}
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span>{cam.latitude.toFixed(4)}, {cam.longitude.toFixed(4)}</span>
                    </div>
                  </td>

                  {/* Type & Protocol */}
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700 mr-1.5">
                      {cam.camera_type}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {cam.protocol}
                    </span>
                  </td>

                  {/* Zone */}
                  <td className="py-3 px-4 text-slate-300">
                    {cam.zone}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    {cam.status === 'online' ? (
                      <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        ONLINE
                      </span>
                    ) : cam.status === 'degraded' ? (
                      <span className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        DEGRADED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-rose-400 font-bold text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                        OFFLINE
                      </span>
                    )}
                  </td>

                  {/* Heartbeat */}
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(cam.last_heartbeat).toLocaleTimeString()}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {onSelectCamera && (
                        <button
                          onClick={() => onSelectCamera(cam)}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-cyan-400 transition-colors"
                          title="Inspect Feed & Map"
                        >
                          <Radio className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenAudit(cam)}
                        className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-cyan-400 transition-colors"
                        title="View Camera Audit History"
                      >
                        <History className="w-3.5 h-3.5" />
                      </button>

                      {role === 'admin' && (
                        <>
                          <button
                            onClick={() => setEditingCamera(cam)}
                            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-blue-400 transition-colors"
                            title="Edit Camera Metadata"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(cam)}
                            className={`p-1.5 hover:bg-slate-800 rounded transition-colors ${
                              cam.status === 'online'
                                ? 'text-slate-400 hover:text-rose-400'
                                : 'text-slate-400 hover:text-emerald-400'
                            }`}
                            title={cam.status === 'online' ? 'Disable Camera' : 'Enable Camera'}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Onboarding Modal (Manual & API-based) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-xl w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Cctv className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Onboard New Camera Source
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setOnboardingMode('manual')}
                className={`flex-1 py-1.5 rounded-md font-semibold transition-all ${
                  onboardingMode === 'manual'
                    ? 'bg-slate-800 text-cyan-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Manual Form Onboarding
              </button>
              <button
                type="button"
                onClick={() => {
                  setOnboardingMode('json');
                  setJsonInput(
                    JSON.stringify(
                      {
                        camera_code: 'C009',
                        name: 'Ahmedabad Paldi Cross Road',
                        department: 'Ahmedabad Traffic Police',
                        latitude: 23.0135,
                        longitude: 72.5627,
                        camera_type: 'ANPR',
                        protocol: 'RTSP',
                        stream_url: 'rtsp://10.240.12.19:554/live/ch1',
                        status: 'online',
                        zone: 'Central Riverfront Corridor',
                        fps: 30,
                        resolution: '1920x1080',
                      },
                      null,
                      2
                    )
                  );
                }}
                className={`flex-1 py-1.5 rounded-md font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  onboardingMode === 'json'
                    ? 'bg-slate-800 text-cyan-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileJson className="w-3.5 h-3.5" />
                API Payload (JSON Onboarding)
              </button>
            </div>

            {onboardingMode === 'manual' ? (
              <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Camera Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.camera_code}
                      onChange={(e) => setFormData({ ...formData, camera_code: e.target.value })}
                      placeholder="e.g. C009"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Camera Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Paldi Cross Road"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Zone
                    </label>
                    <input
                      type="text"
                      value={formData.zone}
                      onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Latitude (Gujarat) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Longitude (Gujarat) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Camera Type
                    </label>
                    <select
                      value={formData.camera_type}
                      onChange={(e) => setFormData({ ...formData, camera_type: e.target.value as CameraType })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-cyan-500"
                    >
                      <option value="ANPR">ANPR (Automatic License Plate Recognition)</option>
                      <option value="PTZ">PTZ (Pan-Tilt-Zoom Speed Dome)</option>
                      <option value="fixed">Fixed Surveillance</option>
                      <option value="speed_dome">High-Speed Corridor Dome</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      Protocol
                    </label>
                    <select
                      value={formData.protocol}
                      onChange={(e) => setFormData({ ...formData, protocol: e.target.value as CameraProtocol })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-cyan-500"
                    >
                      <option value="SIMULATED">SIMULATED (Looped Sample CCTV)</option>
                      <option value="RTSP">RTSP (Real Time Streaming Protocol)</option>
                      <option value="ONVIF">ONVIF (Profile S/T)</option>
                      <option value="HLS">HLS (HTTP Live Streaming)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                    Stream Endpoint URL (Masked in public API)
                  </label>
                  <input
                    type="text"
                    value={formData.stream_url}
                    onChange={(e) => setFormData({ ...formData, stream_url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-[11px] outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                  >
                    Confirm Onboarding
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-slate-400 text-[11px]">
                  Supports standard REST API onboarding payload conforming to Section 1 & 3 specification:
                </p>
                <textarea
                  rows={9}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 font-mono text-xs text-cyan-300 outline-none focus:border-cyan-500"
                />
                {jsonError && (
                  <div className="text-rose-400 text-xs bg-rose-950/50 p-2 rounded border border-rose-900">
                    {jsonError}
                  </div>
                )}
                <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleJsonSubmit}
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                  >
                    Post API Ingestion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Camera Modal */}
      {editingCamera && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Edit Camera {editingCamera.camera_code}
              </h3>
              <button onClick={() => setEditingCamera(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Camera Name</label>
                <input
                  type="text"
                  value={editingCamera.name}
                  onChange={(e) => setEditingCamera({ ...editingCamera, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Zone</label>
                <input
                  type="text"
                  value={editingCamera.zone}
                  onChange={(e) => setEditingCamera({ ...editingCamera, zone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Status</label>
                <select
                  value={editingCamera.status}
                  onChange={(e) =>
                    setEditingCamera({ ...editingCamera, status: e.target.value as CameraStatus })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                >
                  <option value="online">Online</option>
                  <option value="degraded">Degraded</option>
                  <option value="offline">Offline</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCamera(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onUpdateCamera(editingCamera.id, {
                      name: editingCamera.name,
                      zone: editingCamera.zone,
                      status: editingCamera.status,
                    });
                    setEditingCamera(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white font-bold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audit History Modal */}
      {auditLogs && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Audit History: {auditCameraCode}
                </h3>
              </div>
              <button onClick={() => setAuditLogs(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 text-xs">
              {auditLogs.length === 0 ? (
                <div className="text-slate-500 text-center py-6">No audit records found.</div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="flex items-center justify-between font-mono text-[11px] text-cyan-400">
                      <span className="font-bold">{log.action}</span>
                      <span className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="text-slate-400 mt-1 text-[11px]">
                      Triggered by: <span className="text-slate-200">{log.user_email}</span>
                    </div>
                    {log.details && (
                      <pre className="mt-1 p-1.5 bg-slate-900 rounded font-mono text-[10px] text-slate-300 overflow-x-auto">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
