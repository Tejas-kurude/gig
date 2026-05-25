'use client';

import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { jobsApi, applicationsApi, categoriesApi, type Job, type Category } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { useGeolocation } from '@/hooks/use-geolocation';
import { sortJobsByDistance } from '@/lib/geo';
import { JobCard } from '@/components/jobs/job-card';
import { MapPin, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export function BrowseJobsClient() {
  const { loading: authLoading } = useRequireAuth('job-seeker');
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category');
  const { location, status: geoStatus, error: geoError, requestLocation } = useGeolocation();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory);
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const buildFetchParams = (extra?: { search?: string; category?: string }) => {
    const params: { search?: string; category?: string; lat?: number; lng?: number } = {
      ...extra,
    };
    if (initialCategory && !params.category) params.category = initialCategory;
    if (location) {
      params.lat = location.lat;
      params.lng = location.lng;
    }
    return Object.keys(params).length > 0 ? params : undefined;
  };

  const fetchJobs = async (params?: {
    search?: string;
    category?: string;
    lat?: number;
    lng?: number;
  }) => {
    if (!hasLoadedOnce) setLoading(true);
    try {
      const requestParams = params ?? buildFetchParams();
      const { data } = await jobsApi.getAll(requestParams);
      setJobs(data.jobs);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load jobs');
    } finally {
      setLoading(false);
      setHasLoadedOnce(true);
    }
  };

  useEffect(() => {
    categoriesApi.getAll().then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchJobs(buildFetchParams());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch when category or seeker location changes
  }, [initialCategory, location?.lat, location?.lng]);

  const sortedJobs = useMemo(
    () => sortJobsByDistance(jobs, location),
    [jobs, location]
  );

  const handleSearch = () => {
    fetchJobs({
      search: search || undefined,
      category: selectedCategory || undefined,
      lat: location?.lat,
      lng: location?.lng,
    });
  };

  const handleApply = async (jobId: string) => {
    try {
      await applicationsApi.apply(jobId);
      toast.success('Application submitted!');
      fetchJobs({
        search: search || undefined,
        category: selectedCategory || undefined,
        lat: location?.lat,
        lng: location?.lng,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to apply');
    }
  };

  if (authLoading || (loading && !hasLoadedOnce)) {
    return <p className="p-4 md:p-8 text-muted-foreground">Loading jobs...</p>;
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Browse Gigs</h1>
        <p className="text-muted-foreground">
          {location
            ? 'Gigs sorted by distance from you (nearest first)'
            : 'Enable location to sort gigs by distance from you'}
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
              Your location: <span className="font-medium">{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</span>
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

      <div className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Search jobs by title or keyword..."
            className="flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch}>Search</Button>
        </div>

        <div className="space-y-3">
          <div className="text-sm font-medium text-muted-foreground">Filter by category:</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {categories.slice(0, 8).map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.slug ? 'default' : 'outline'}
                size="sm"
                className="whitespace-nowrap justify-center"
                onClick={() => {
                  const next = selectedCategory === cat.slug ? null : cat.slug;
                  setSelectedCategory(next);
                  fetchJobs({
                    search: search || undefined,
                    category: next || undefined,
                    lat: location?.lat,
                    lng: location?.lng,
                  });
                }}
              >
                <span className="mr-1">{cat.icon}</span>
                <span className="hidden sm:inline">{cat.name}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>

      {sortedJobs.length === 0 ? (
        <p className="text-muted-foreground">No jobs found. Try adjusting your filters.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onApply={handleApply}
              onSave={(id) => jobsApi.save(id).then(() => toast.success('Job saved!'))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
