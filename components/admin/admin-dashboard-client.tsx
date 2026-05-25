'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { adminApi } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { formatRupee } from '@/lib/currency';
import { Users, Briefcase, IndianRupee, TrendingUp } from 'lucide-react';

export function AdminDashboardClient() {
  const { loading: authLoading } = useRequireAuth('admin');
  const [stats, setStats] = useState<Record<string, number | string>>({});

  useEffect(() => {
    adminApi.getStats().then(({ data }) => setStats(data.stats)).catch(() => {});
  }, []);

  if (authLoading) return <p className="p-8 text-muted-foreground">Loading admin dashboard...</p>;

  const jobSeekerPct = Number(stats.totalUsers) > 0
    ? Math.round((Number(stats.jobSeekers) / Number(stats.totalUsers)) * 100)
    : 0;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and management</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" /> Total Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{Number(stats.totalUsers || 0).toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Briefcase className="h-4 w-4" /> Active Jobs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.activeJobs ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <IndianRupee className="h-4 w-4" /> Est. Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRupee(Number(stats.totalRevenue || 0))}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Avg Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.avgRating ?? '—'}⭐</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>User Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm">Job Seekers</span>
                <span className="text-sm font-bold">{stats.jobSeekers ?? 0} ({jobSeekerPct}%)</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${jobSeekerPct}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm">Job Givers</span>
                <span className="text-sm font-bold">{stats.jobGivers ?? 0}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${100 - jobSeekerPct}%` }} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Jobs</p>
              <p className="text-2xl font-bold">{stats.totalJobs ?? 0}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed Applications</p>
              <p className="text-2xl font-bold">{stats.completedJobs ?? 0}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/job-seeker/browse-jobs">
              <Button variant="outline" className="w-full" size="sm">Browse Jobs (Public)</Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" className="w-full" size="sm">Auth Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
