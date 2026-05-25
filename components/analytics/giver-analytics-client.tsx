'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsApi, type GiverAnalytics } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { formatRupee } from '@/lib/currency';
import { TrendingUp, Users, IndianRupee, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export function GiverAnalyticsClient() {
  const { loading: authLoading } = useRequireAuth('job-giver');
  const [analytics, setAnalytics] = useState<GiverAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .jobGiver()
      .then(({ data }) => setAnalytics(data.analytics))
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (authLoading || loading) {
    return <p className="p-8 text-muted-foreground">Loading analytics...</p>;
  }

  if (!analytics) {
    return <p className="p-8 text-muted-foreground">No analytics data available.</p>;
  }

  const maxApplicants = Math.max(
    1,
    ...analytics.jobPerformance.map((j) => j.applicants)
  );

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Live stats from your posted gigs and applications</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <IndianRupee className="h-4 w-4" /> Total Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRupee(analytics.totalSpent)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.completedApplications} completed hire
              {analytics.completedApplications === 1 ? '' : 's'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" /> Total Applicants
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.totalApplications}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.newApplications} pending review
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4" /> Active Jobs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.activeJobs}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.jobsPosted} posted · {analytics.completedJobs} completed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Accepted Hires
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.acceptedApplications}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Job Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {analytics.jobPerformance.length === 0 ? (
              <p className="text-sm text-muted-foreground">No jobs posted yet.</p>
            ) : (
              analytics.jobPerformance.map((job) => (
                <div key={job.id}>
                  <div className="flex justify-between gap-2 mb-2">
                    <span className="text-sm font-medium line-clamp-1">{job.title}</span>
                    <span className="text-sm font-bold shrink-0">{job.applicants} applicants</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {formatRupee(job.budget)} · {job.status}
                  </p>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (job.applicants / maxApplicants) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Spending Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <span className="text-sm font-medium">Total Budget Allocated</span>
              <p className="text-2xl font-bold">{formatRupee(analytics.totalBudget)}</p>
            </div>
            <div>
              <span className="text-sm font-medium">Average Job Budget</span>
              <p className="text-2xl font-bold">{formatRupee(analytics.avgBudget)}</p>
            </div>
            <div>
              <span className="text-sm font-medium">Cost Per Applicant</span>
              <p className="text-2xl font-bold">{formatRupee(analytics.costPerApplicant)}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
