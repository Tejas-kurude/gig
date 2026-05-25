export interface Coordinates {
  lat: number;
  lng: number;
}

/** Haversine distance in kilometres between two coordinates */
export function getDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function formatDistanceKm(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

function parseCoord(value: unknown): number | null {
  if (value == null || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function getJobCoordinates(job: {
  latitude?: unknown;
  longitude?: unknown;
}): Coordinates | null {
  const lat = parseCoord(job.latitude);
  const lng = parseCoord(job.longitude);
  if (lat == null || lng == null) return null;
  return { lat, lng };
}

function jobDistanceKm<T extends { latitude?: unknown; longitude?: unknown }>(
  job: T,
  userLocation: Coordinates
): number {
  const coords = getJobCoordinates(job);
  return coords ? getDistanceKm(userLocation, coords) : Number.POSITIVE_INFINITY;
}

/** Attach distance and sort nearest-first (no radius buckets). */
export function sortJobsByDistance<
  T extends { latitude?: unknown; longitude?: unknown },
>(jobs: T[], userLocation: Coordinates | null): (T & { distanceKm: number })[] {
  if (!userLocation) {
    return jobs.map((j) => ({ ...j, distanceKm: -1 }));
  }

  return jobs
    .map((job) => ({
      ...job,
      distanceKm: jobDistanceKm(job, userLocation),
    }))
    .sort((a, b) => {
      const aFinite = Number.isFinite(a.distanceKm);
      const bFinite = Number.isFinite(b.distanceKm);
      if (aFinite && bFinite) return a.distanceKm - b.distanceKm;
      if (aFinite) return -1;
      if (bFinite) return 1;
      return 0;
    });
}

export function sortMarkersByDistance<T extends { lat: number; lng: number }>(
  markers: T[],
  userLocation: Coordinates | null
): (T & { distanceKm: number })[] {
  if (!userLocation) {
    return markers.map((m) => ({ ...m, distanceKm: -1 }));
  }

  return markers
    .map((marker) => ({
      ...marker,
      distanceKm: getDistanceKm(userLocation, { lat: marker.lat, lng: marker.lng }),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
