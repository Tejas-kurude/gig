'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { jobsApi, applicationsApi, type JobMapMarker } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { useGeolocation } from '@/hooks/use-geolocation';
import { sortMarkersByDistance, formatDistanceKm } from '@/lib/geo';
import { MapPin, IndianRupee, RefreshCw, Navigation } from 'lucide-react';
import { toast } from 'sonner';

const MapComponent = dynamic(
  () => import('@/components/dashboard/map-component'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[480px] bg-muted flex items-center justify-center rounded-lg">
        Loading India map...
      </div>
    ),
  }
);

export function MapViewClient() {
  const { loading: authLoading } = useRequireAuth('job-seeker');
  const router = useRouter();
  const { location, status: geoStatus, error: geoError, requestLocation } = useGeolocation();
  const [markers, setMarkers] = useState<JobMapMarker[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [center, setCenter] = useState({ lat: 20.5937, lng: 78.9629, zoom: 5 });
  const [loading, setLoading] = useState(true);

  const loadMarkers = useCallback(() => {
    setLoading(true);
    const params =
      location != null ? { lat: location.lat, lng: location.lng } : undefined;

    jobsApi
      .getMapMarkers(params)
      .then(({ data }) => {
        setMarkers(data.markers);
        if (data.center) {
          setCenter({ lat: data.center.lat, lng: data.center.lng, zoom: data.center.zoom ?? 5 });
        }
      })
      .catch(() => toast.error('Failed to load job locations'))
      .finally(() => setLoading(false));
  }, [location]);

  useEffect(() => {
    if (!authLoading) {
      loadMarkers();
    }
  }, [loadMarkers, authLoading]);

  const sortedMarkers = useMemo(
    () => sortMarkersByDistance(markers, location),
    [markers, location]
  );

  const selected = markers.find((m) => m.id === selectedId);

  const handleApply = async (jobId: string) => {
    try {
      await applicationsApi.apply(jobId);
      toast.success('Application submitted!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to apply');
    }
  };

  const renderMarkerList = (list: JobMapMarker[], emptyMessage: string) => {
    if (list.length === 0) {
      return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
    }
    return list.map((job) => (
      <button
        key={job.id}
        type="button"
        onClick={() => setSelectedId(job.id)}
        className={`w-full p-3 rounded-lg text-left border transition-colors ${
          selectedId === job.id ? 'border-primary bg-primary/10' : 'border-border hover:bg-secondary'
        }`}
      >
        <p className="font-medium text-sm line-clamp-1">{job.title}</p>
        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
          <MapPin className="h-3 w-3 shrink-0" />
          {job.location}
        </p>
        {job.distanceKm != null && Number.isFinite(job.distanceKm) && job.distanceKm >= 0 && (
          <p className="text-xs text-primary flex items-center gap-1 mt-1">
            <Navigation className="h-3 w-3" />
            {formatDistanceKm(job.distanceKm)}
          </p>
        )}
        <p className="text-xs font-semibold text-green-700 dark:text-green-400 mt-1">
          ₹{job.budget}
        </p>
      </button>
    ));
  };

  if (authLoading || loading) {
    return <p className="p-8 text-muted-foreground">Loading gigs across India...</p>;
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Gigs on the Map</h1>
        <p className="text-muted-foreground">
          Pins show where job givers posted gigs ({markers.length} open).
          {location ? ' Sorted by distance from you.' : ' Enable location to sort by distance.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg border border-border bg-secondary/30">
        <MapPin className="h-5 w-5 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          {geoStatus === 'loading' && (
            <p className="text-sm text-muted-foreground">Detecting your location...</p>
          )}
          {geoStatus === 'granted' && location && (
            <p className="text-sm">
              Your location:{' '}
              <span className="font-medium">
                {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </span>
            </p>
          )}
          {(geoStatus === 'denied' || geoStatus === 'unavailable') && (
            <p className="text-sm text-amber-700 dark:text-amber-400">{geoError}</p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={requestLocation}>
          <RefreshCw className="h-4 w-4 mr-1" />
          Refresh location
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Job Map</CardTitle>
              <CardDescription>Blue dot is you. Tap a pin for gig details.</CardDescription>
            </CardHeader>
            <CardContent>
              <MapComponent
                markers={markers}
                center={center}
                userLocation={location}
                selectedMarkerId={selectedId}
                onMarkerClick={(m) => setSelectedId(m.id)}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Gigs ({sortedMarkers.length})</CardTitle>
              <CardDescription>
                {location ? 'Nearest first' : 'Enable location to sort by distance'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[420px] overflow-y-auto">
              {renderMarkerList(sortedMarkers, 'No open gigs on the map.')}
            </CardContent>
          </Card>
        </div>
      </div>

      {selected && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <CardTitle>{selected.title}</CardTitle>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <MapPin className="h-4 w-4" />
                  {selected.location}
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.distanceKm != null &&
                  Number.isFinite(selected.distanceKm) &&
                  selected.distanceKm >= 0 && (
                    <Badge variant="outline" className="text-primary">
                      {formatDistanceKm(selected.distanceKm)}
                    </Badge>
                  )}
                <Badge variant={selected.urgency === 'Urgent' ? 'destructive' : 'secondary'}>
                  {selected.urgency}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-6 text-sm">
              <span className="flex items-center gap-1 font-semibold">
                <IndianRupee className="h-4 w-4" />
                {selected.budget}
              </span>
              <span>{selected.category}</span>
              <span>By {selected.postedBy}</span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleApply(selected.jobId || selected.id)}>
                Apply Now
              </Button>
              <Button size="sm" variant="outline" onClick={() => router.push('/job-seeker/browse-jobs')}>
                Browse All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
