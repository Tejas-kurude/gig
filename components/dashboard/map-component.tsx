'use client';

import { useEffect, useRef } from 'react';
import L, { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface JobMapMarker {
  id: string;
  jobId?: string;
  title: string;
  location: string;
  lat: number;
  lng: number;
  budget?: number;
  category?: string;
  urgency?: string;
  postedBy?: string;
  duration?: string;
}

interface MapComponentProps {
  markers: JobMapMarker[];
  center?: { lat: number; lng: number; zoom?: number };
  userLocation?: { lat: number; lng: number } | null;
  onMarkerClick?: (marker: JobMapMarker) => void;
  selectedMarkerId?: string | null;
}

const INDIA_DEFAULT = { lat: 20.5937, lng: 78.9629, zoom: 5 };

function urgencyColor(urgency?: string) {
  switch (urgency) {
    case 'Urgent':
      return '#dc2626';
    case 'High':
      return '#ea580c';
    case 'Low':
      return '#16a34a';
    default:
      return '#2563eb';
  }
}

function createJobIcon(urgency?: string) {
  const color = urgencyColor(urgency);
  return L.divIcon({
    className: 'gig-marker',
    html: `<div style="
      background-color: ${color};
      color: white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 3px 8px rgba(0,0,0,0.35);
      border: 2px solid white;
    "><span style="transform: rotate(45deg); font-size: 16px;">📍</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function MapComponent({
  markers,
  center = INDIA_DEFAULT,
  userLocation = null,
  onMarkerClick,
  selectedMarkerId,
}: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainer.current, {
        scrollWheelZoom: true,
      }).setView([center.lat, center.lng], center.zoom ?? INDIA_DEFAULT.zoom);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap | GigConnect India',
        maxZoom: 18,
      }).addTo(mapRef.current);

      layerGroupRef.current = L.layerGroup().addTo(mapRef.current);
    }

    const map = mapRef.current;
    const layerGroup = layerGroupRef.current!;

    layerGroup.clearLayers();

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      userMarkerRef.current = L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 10,
        color: '#1d4ed8',
        fillColor: '#3b82f6',
        fillOpacity: 0.9,
        weight: 3,
      })
        .addTo(map)
        .bindPopup('You are here');
    }

    markers.forEach((marker) => {
      const icon = createJobIcon(marker.urgency);
      const distLabel =
        marker.distanceKm != null && Number.isFinite(marker.distanceKm) && marker.distanceKm >= 0
          ? `<p style="margin: 0 0 4px; font-size: 11px; color: #2563eb;">${marker.distanceKm < 1 ? `${Math.round(marker.distanceKm * 1000)} m away` : `${marker.distanceKm.toFixed(1)} km away`}</p>`
          : '';
      const leafletMarker = L.marker([marker.lat, marker.lng] as LatLngExpression, { icon })
        .addTo(layerGroup)
        .bindPopup(`
          <div style="min-width: 200px; font-family: system-ui, sans-serif;">
            <h3 style="margin: 0 0 6px; font-size: 15px; font-weight: 700;">${escapeHtml(marker.title)}</h3>
            <p style="margin: 0 0 4px; font-size: 12px; color: #444;">📍 ${escapeHtml(marker.location)}</p>
            ${distLabel}
            <p style="margin: 0 0 4px; font-size: 12px;"><strong>₹${marker.budget ?? 0}</strong> · ${escapeHtml(marker.duration || 'Flexible')}</p>
            <p style="margin: 0 0 4px; font-size: 11px; color: #666;">${escapeHtml(marker.category || '')} · ${escapeHtml(marker.urgency || 'Medium')}</p>
            <p style="margin: 0; font-size: 11px; color: #888;">Posted by ${escapeHtml(marker.postedBy || 'Employer')}</p>
          </div>
        `);

      leafletMarker.on('click', () => {
        onMarkerClick?.(marker);
      });

      if (selectedMarkerId === marker.id) {
        leafletMarker.openPopup();
      }
    });

    const points: [number, number][] = markers.map((m) => [m.lat, m.lng]);
    if (userLocation) {
      points.push([userLocation.lat, userLocation.lng]);
    }

    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, {
        padding: [48, 48],
        maxZoom: userLocation ? 14 : 12,
      });
    } else if (userLocation) {
      map.setView([userLocation.lat, userLocation.lng], 13);
    } else {
      map.setView([center.lat, center.lng], center.zoom ?? INDIA_DEFAULT.zoom);
    }

    return () => {
      // Map instance persists; layers cleared on next run
    };
  }, [markers, center, userLocation, onMarkerClick, selectedMarkerId]);

  useEffect(() => {
    return () => {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={mapContainer}
      className="w-full rounded-lg overflow-hidden border border-border z-0"
      style={{ height: '480px', minHeight: '400px' }}
    />
  );
}
