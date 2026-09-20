import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Camera, Alert, DetectionEvent } from '../types.ts';
import { MapPin, Navigation, Compass, Layers } from 'lucide-react';

interface CameraMapProps {
  cameras: Camera[];
  activeAlerts: Alert[];
  routeEvents?: DetectionEvent[];
  selectedVehicle?: string | null;
  onCameraClick?: (camera: Camera) => void;
}

export const CameraMap: React.FC<CameraMapProps> = ({
  cameras,
  activeAlerts,
  routeEvents = [],
  selectedVehicle,
  onCameraClick,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Center on Gujarat (Ahmedabad / Gandhinagar corridor)
      const map = L.map(mapContainerRef.current, {
        center: [23.05, 72.55],
        zoom: 11,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // CartoDB Dark Matter tiles (premium operational security theme)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Camera Markers & Alert Halos
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    cameras.forEach((cam) => {
      const hasActiveAlert = activeAlerts.some((a) => (a.camera_id === cam.id || a.camera_code === cam.camera_code) && a.status === 'new');

      const color =
        cam.status === 'online'
          ? '#10b981' // emerald
          : cam.status === 'degraded'
          ? '#f59e0b' // amber
          : '#f43f5e'; // rose

      const iconHtml = `
        <div style="position: relative; display: flex; align-items: center; justify-content: center;">
          ${
            hasActiveAlert
              ? `<div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(239, 68, 68, 0.4); border: 2px solid #ef4444; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>`
              : ''
          }
          <div style="
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #0f172a;
            border: 2.5px solid ${hasActiveAlert ? '#ef4444' : color};
            box-shadow: 0 0 10px ${hasActiveAlert ? 'rgba(239, 68, 68, 0.8)' : color};
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 9px;
            font-weight: 800;
            color: ${hasActiveAlert ? '#f87171' : color};
            font-family: monospace;
          ">
            ${cam.camera_code.replace('C00', '').replace('C0', '')}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-camera-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([cam.latitude, cam.longitude], { icon: customIcon });

      const popupContent = `
        <div style="color: #f1f5f9; background: #0f172a; padding: 10px; border-radius: 8px; font-family: sans-serif; min-width: 200px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-weight: 700; color: #38bdf8; font-family: monospace;">${cam.camera_code}</span>
            <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: ${
              cam.status === 'online' ? '#064e3b; color: #34d399;' : cam.status === 'degraded' ? '#78350f; color: #fbbf24;' : '#881337; color: #f87171;'
            }">
              ${cam.status}
            </span>
          </div>
          <div style="font-size: 12px; font-weight: 600; margin-bottom: 4px;">${cam.name}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 4px;">${cam.department}</div>
          <div style="font-size: 10px; color: #64748b; margin-bottom: 6px;">Zone: ${cam.zone}</div>
          <div style="font-size: 10px; font-family: monospace; color: #38bdf8;">GPS: ${cam.latitude.toFixed(4)}, ${cam.longitude.toFixed(4)}</div>
          ${
            hasActiveAlert
              ? `<div style="margin-top: 8px; padding: 4px 8px; background: #7f1d1d; border: 1px solid #ef4444; border-radius: 4px; color: #fecaca; font-size: 10px; font-weight: bold;">CRITICAL WATCHLIST HIT ACTIVE</div>`
              : ''
          }
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'dark-leaflet-popup',
      });

      marker.on('click', () => {
        if (onCameraClick) onCameraClick(cam);
      });

      layer.addLayer(marker);
    });
  }, [cameras, activeAlerts, onCameraClick]);

  // Update Vehicle Route Reconstruction
  useEffect(() => {
    const map = mapInstanceRef.current;
    const routeLayer = routeLayerRef.current;
    if (!map || !routeLayer) return;

    routeLayer.clearLayers();

    if (!routeEvents || routeEvents.length === 0) return;

    // Filter events that have known camera locations
    const points: [number, number][] = [];
    const orderedWaypoints: { cam: Camera; event: DetectionEvent; seq: number }[] = [];

    routeEvents.forEach((evt, idx) => {
      const cam = cameras.find((c) => c.id === evt.camera_id || c.camera_code === evt.camera_code);
      if (cam) {
        points.push([cam.latitude, cam.longitude]);
        orderedWaypoints.push({ cam, event: evt, seq: idx + 1 });
      }
    });

    if (points.length === 0) return;

    // Draw chronological polyline connecting camera nodes
    const polyline = L.polyline(points, {
      color: '#06b6d4', // cyan-500
      weight: 4,
      opacity: 0.9,
      dashArray: '8, 8',
      lineCap: 'round',
    });

    routeLayer.addLayer(polyline);

    // Add numbered route step markers
    orderedWaypoints.forEach(({ cam, event, seq }) => {
      const seqIconHtml = `
        <div style="
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: #0891b2;
          border: 2px solid #ffffff;
          box-shadow: 0 0 12px rgba(6, 182, 212, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 900;
          color: #ffffff;
          font-family: sans-serif;
        ">
          ${seq}
        </div>
      `;

      const seqIcon = L.divIcon({
        html: seqIconHtml,
        className: 'route-step-marker',
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      const waypointMarker = L.marker([cam.latitude, cam.longitude], { icon: seqIcon });

      const waypointPopup = `
        <div style="color: #f1f5f9; background: #082f49; padding: 10px; border-radius: 8px; font-family: sans-serif; min-width: 220px; border: 1px solid #0284c7;">
          <div style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase;">
            Waypoint #${seq} • ${event.vehicle_number}
          </div>
          <div style="font-size: 12px; font-weight: bold; margin-top: 4px;">${cam.name} (${cam.camera_code})</div>
          <div style="font-size: 11px; color: #bae6fd; margin-top: 2px;">
            Time: ${new Date(event.detected_at).toLocaleTimeString()}
          </div>
          <div style="font-size: 10px; color: #7dd3fc; margin-top: 4px;">
            Confidence: ${Math.round(event.confidence * 100)}% | Speed: ${(event.raw_payload as any)?.speed_kmh || 55} km/h
          </div>
        </div>
      `;

      waypointMarker.bindPopup(waypointPopup).addTo(routeLayer);
    });

    // Fit map bounds to show full route
    if (points.length > 1) {
      map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    } else if (points.length === 1) {
      map.setView(points[0], 13);
    }
  }, [routeEvents, cameras]);

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[420px]" />

      {/* Floating GIS Info Box */}
      <div className="absolute top-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-2.5 shadow-lg text-xs text-slate-200 pointer-events-auto">
        <div className="flex items-center gap-2 mb-1">
          <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
          <span className="font-bold tracking-tight text-white">Gujarat Police GIS Grid</span>
        </div>
        <div className="text-[10px] text-slate-400">
          Ahmedabad • Gandhinagar • Surat • Vadodara
        </div>
        {selectedVehicle && routeEvents.length > 0 && (
          <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-cyan-300 flex items-center gap-1.5 font-mono">
            <Navigation className="w-3 h-3 text-cyan-400" />
            Route Trail: {selectedVehicle} ({routeEvents.length} waypoints)
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-lg px-3 py-2 shadow-lg text-[10px] flex items-center gap-3 text-slate-300 pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span>Online</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span>Degraded</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span>Offline</span>
        </div>
        <div className="flex items-center gap-1.5 border-l border-slate-700 pl-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
          <span className="text-red-400 font-semibold">Active Alert</span>
        </div>
      </div>
    </div>
  );
};
