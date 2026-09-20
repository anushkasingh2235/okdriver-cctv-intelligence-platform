export type CameraStatus = 'online' | 'offline' | 'degraded';
export type CameraType = 'fixed' | 'PTZ' | 'ANPR' | 'speed_dome';
export type CameraProtocol = 'RTSP' | 'ONVIF' | 'SIMULATED' | 'HLS';

export interface Camera {
  id: string;
  camera_code: string;
  name: string;
  department: string;
  latitude: number;
  longitude: number;
  camera_type: CameraType;
  protocol: CameraProtocol;
  stream_url: string;
  status: CameraStatus;
  last_heartbeat: string;
  zone: string;
  fps: number;
  resolution: string;
  created_at: string;
  updated_at: string;
}

export type EventType = 'anpr' | 'vehicle_detection' | 'person_detection' | 'speed_violation';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectionEvent {
  id: string;
  camera_id: string;
  camera_code: string;
  camera_name: string;
  event_type: EventType;
  vehicle_number?: string;
  vehicle_type?: string;
  confidence: number;
  bounding_box: BoundingBox;
  raw_payload?: Record<string, unknown>;
  detected_at: string;
  created_at: string;
}

export type WatchlistEntityType = 'vehicle' | 'person';
export type WatchlistReason = 'stolen' | 'blacklisted' | 'wanted' | 'missing' | 'suspicious';

export interface WatchlistItem {
  id: string;
  entity_type: WatchlistEntityType;
  identifier: string;
  reason: WatchlistReason;
  metadata?: {
    owner_name?: string;
    fir_number?: string;
    vehicle_model?: string;
    color?: string;
    police_station?: string;
    notes?: string;
  };
  active: boolean;
  created_at: string;
}

export type AlertStatus = 'new' | 'acknowledged' | 'resolved';

export interface Alert {
  id: string;
  event_id: string;
  watchlist_id: string;
  camera_id: string;
  camera_code: string;
  camera_name: string;
  matched_identifier: string;
  reason: WatchlistReason;
  confidence: number;
  status: AlertStatus;
  acknowledged_by?: string | null;
  created_at: string;
  resolved_at?: string | null;
  notes?: string;
}

export type UserRole = 'admin' | 'operator';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: Record<string, unknown>;
  timestamp: string;
}

export interface SystemStats {
  total_cameras: number;
  online_cameras: number;
  offline_cameras: number;
  degraded_cameras: number;
  active_alerts: number;
  total_events: number;
  events_last_hour: number;
  duplicates_suppressed: number;
  ingestion_rate_per_min: number;
  simulator_active: boolean;
  simulator_interval_sec: number;
}
