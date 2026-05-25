'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { dashboardApi, applicationsApi, jobsApi, type Application, type Job, type Category } from '@/lib/api';
import { getToken, setAuth } from '@/lib/auth-storage';
import { formatRupee } from '@/lib/currency';
import { sortJobsByDistance, formatDistanceKm } from '@/lib/geo';
import { useGeolocation } from '@/hooks/use-geolocation';
import { MapPin, IndianRupee, Clock } from 'lucide-react';
import { toast } from 'sonner';

function formatRating(rating: number, reviewsCount: number) {
  if (reviewsCount === 0) return 'No rating yet';
  return `${rating}⭐`;
}

function JobRow({
  job,
  onApply,
  muted,
}: {
  job: Job & { distanceKm?: number };
  onApply: (id: string) => void;
  muted?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between pb-3 border-b border-border last:border-0 last:pb-0 ${muted ? 'opacity-80' : ''}`}
    >
      <div className="flex-1">
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <p className="font-medium text-sm">{job.title}</p>
            <p className="text-xs text-muted-foreground">{job.postedBy}</p>
          </div>
          {job.urgency === 'Urgent' && (
            <span className="text-xs bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100 px-2 py-1 rounded">
              Urgent
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {job.location}
          </span>
          <span className="flex items-center gap-1">
            <IndianRupee className="h-3 w-3" />
            {formatRupee(job.budget)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {job.duration}
          </span>
          {job.distanceKm != null && Number.isFinite(job.distanceKm) && job.distanceKm >= 0 && (
            <span className="text-green-700 dark:text-green-400 font-medium">
              {formatDistanceKm(job.distanceKm)}
            </span>
          )}
        </div>
      </div>
      <Button size="sm" variant="outline" className="ml-2 shrink-0" onClick={() => onApply(job.id)}>
        Apply
      </Button>
    </div>
  );
}

export function JobSeekerDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState({
    totalEarnings: 0,
    completedJobs: 0,
    profileViews: 0,
    rating: 0,
    reviewsCount: 0,
    totalMessages: 0,
    unreadMessages: 0,
  });
  const [applications, setApplications] = useState<Application[]>([]);
  const [messages, setMessages] = useState<{ id: string; sender: string; subject: string; preview: string; unread: boolean }[]>([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const { location } = useGeolocation();

  const sortedJobs = useMemo(
    () => sortJobsByDistance(allJobs, location),
    [allJobs, location]
  );

  useEffect(() => {
    if (!getToken()) {
      router.replace('/auth/login');
      return;
    }

    const jobParams =
      location != null ? { lat: location.lat, lng: location.lng, status: 'Open' as const } : { status: 'Open' as const };

    Promise.all([dashboardApi.jobSeeker(), jobsApi.getAll(jobParams)])
      .then(([dashRes, jobsRes]) => {
        const data = dashRes.data;
        setUserName(data.user.fullName || data.user.name || 'there');
        setAuth(localStorage.getItem('token')!, data.user);
        setStats({
          totalEarnings: data.stats.totalEarnings ?? 0,
          completedJobs: data.stats.completedJobs ?? 0,
          profileViews: data.stats.profileViews ?? 0,
          rating: data.stats.rating ?? 0,
          reviewsCount: data.stats.reviewsCount ?? 0,
          totalMessages: data.stats.totalMessages ?? 0,
          unreadMessages: data.stats.unreadMessages ?? 0,
        });
        setApplications(data.recentApplications);
        setMessages(data.recentMessages);
        setCategories(data.categories);
        setAllJobs(jobsRes.data.jobs);
      })
      .catch((err) => {
        toast.error(err.message);
        if (err.message.includes('authorized') || err.message.includes('token')) {
          router.replace('/auth/login');
        }
      })
      .finally(() => setLoading(false));
  }, [router, location]);

  const handleApply = async (jobId: string) => {
    try {
      await applicationsApi.apply(jobId);
      toast.success('Application submitted!');
      const { data } = await dashboardApi.jobSeeker();
      setApplications(data.recentApplications);
      setStats((s) => ({ ...s, applicationsTotal: data.stats.applicationsTotal }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to apply');
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-8">
        <p className="text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Welcome Back, {userName}!</h1>
        <p className="text-muted-foreground">Here&apos;s your gig overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRupee(stats.totalEarnings)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              From {stats.completedJobs} completed {stats.completedJobs === 1 ? 'job' : 'jobs'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRating(stats.rating, stats.reviewsCount)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.reviewsCount} {stats.reviewsCount === 1 ? 'review' : 'reviews'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Profile Views</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.profileViews}</div>
            <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Messages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalMessages}</div>
            <p className="text-xs text-muted-foreground mt-1">Unread: {stats.unreadMessages}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>Your recent job applications</CardDescription>
              </div>
              <Link href="/job-seeker/applications">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {applications.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                You haven&apos;t applied to any gigs yet. Browse jobs to get started!
              </p>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="flex items-start justify-between pb-4 border-b border-border last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{app.jobTitle}</p>
                    <p className="text-xs text-muted-foreground">{app.companyName}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          app.status === 'Accepted'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : app.status === 'Pending'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}
                      >
                        {app.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatRupee(app.budget)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Messages</CardTitle>
                <CardDescription>Latest messages from clients</CardDescription>
              </div>
              <Link href="/job-seeker/messages">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {messages.length === 0 ? (
              <p className="text-sm text-muted-foreground">No messages yet.</p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="pb-4 border-b border-border last:border-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{msg.sender}</p>
                      <p className="text-xs text-muted-foreground">{msg.subject}</p>
                      <p className="text-xs mt-2 line-clamp-1">{msg.preview}</p>
                    </div>
                    {msg.unread && <div className="w-2 h-2 bg-primary rounded-full ml-2 mt-1" />}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Available Gigs</CardTitle>
              <CardDescription>
                {location ? 'Sorted by distance from you' : 'Enable location to sort by distance'}
              </CardDescription>
            </div>
            <Link href="/job-seeker/browse-jobs">
              <Button variant="outline" size="sm">See All</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {sortedJobs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open gigs right now.</p>
          ) : (
            sortedJobs.slice(0, 6).map((job) => (
              <JobRow key={job.id} job={job} onApply={handleApply} />
            ))
          )}
        </CardContent>
      </Card>

      {categories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Browse by Category</CardTitle>
            <CardDescription>Find gigs in your area of interest</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2">
              {categories.map((category) => (
                <Link key={category.id} href="/job-seeker/browse-jobs">
                  <Card className="hover:shadow-md transition-all hover:border-primary cursor-pointer">
                    <CardContent className="p-3 text-center space-y-1">
                      <div className="text-2xl">{category.icon}</div>
                      <p className="font-medium text-xs line-clamp-2">{category.name}</p>
                      <p className="text-xs text-muted-foreground">{category.count}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Get Started</CardTitle>
          <CardDescription>Recommended next steps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/job-seeker/browse-jobs" className="block">
              <Button className="w-full" variant="outline">Browse Available Gigs</Button>
            </Link>
            <Link href="/job-seeker/profile" className="block">
              <Button className="w-full" variant="outline">Complete Your Profile</Button>
            </Link>
            <Link href="/job-seeker/map-view" className="block">
              <Button className="w-full" variant="outline">View Jobs on Map</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
