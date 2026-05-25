'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsApi, type SeekerAnalytics } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { formatRupee } from '@/lib/currency';
import { TrendingUp, Eye, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

export function SeekerAnalyticsClient() {
  const { loading: authLoading } = useRequireAuth('job-seeker');
  const [analytics, setAnalytics] = useState<SeekerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .jobSeeker()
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

  const total = analytics.applicationsTotal || 1;
  const metrics = [
    { label: 'Applied', value: analytics.applicationsTotal, color: 'bg-blue-500' },
    { label: 'Accepted', value: analytics.applicationsAccepted, color: 'bg-green-500' },
    { label: 'Completed', value: analytics.applicationsCompleted, color: 'bg-emerald-500' },
    { label: 'Rejected', value: analytics.applicationsRejected, color: 'bg-red-500' },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Live stats from your applications and completed gigs</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Total Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRupee(analytics.totalEarnings)}</div>
            <p className="text-xs text-muted-foreground mt-1">From completed gigs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Jobs Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.jobsCompleted}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Eye className="h-4 w-4" /> Profile Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.profileViews}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Messages Sent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.messagesSent}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Application Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {metrics.map((metric) => (
              <div key={metric.label}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">{metric.label}</span>
                  <span className="text-sm font-bold">{metric.value}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`${metric.color} h-2 rounded-full transition-all`}
                    style={{ width: `${Math.min(100, (metric.value / total) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <span className="text-sm font-medium">Average Rating</span>
              <p className="text-2xl font-bold">
                {analytics.reviewsCount > 0
                  ? `${analytics.avgRating}⭐ (${analytics.reviewsCount} reviews)`
                  : 'No rating yet'}
              </p>
            </div>
            <div>
              <span className="text-sm font-medium">Success Rate</span>
              <p className="text-2xl font-bold">{analytics.successRate}%</p>
              <p className="text-xs text-muted-foreground">Accepted or completed applications</p>
            </div>
            <div>
              <span className="text-sm font-medium">Pending Applications</span>
              <p className="text-2xl font-bold">{analytics.applicationsPending}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
