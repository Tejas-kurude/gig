'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { dashboardApi, type Job, type Category } from '@/lib/api';
import { getToken, setAuth } from '@/lib/auth-storage';
import { formatRupee } from '@/lib/currency';
import { toast } from 'sonner';

function formatRating(rating: number, reviewsCount: number) {
  if (reviewsCount === 0) return 'No rating yet';
  return `${rating}⭐`;
}

export function JobGiverDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState({
    totalSpent: 0,
    activeJobs: 0,
    jobsPosted: 0,
    rating: 0,
    reviewsCount: 0,
    newApplications: 0,
  });
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/auth/login');
      return;
    }

    dashboardApi
      .jobGiver()
      .then(({ data }) => {
        setUserName(data.user.fullName || data.user.name || 'there');
        setAuth(localStorage.getItem('token')!, data.user);
        setStats({
          totalSpent: data.stats.totalSpent ?? 0,
          activeJobs: data.stats.activeJobs ?? 0,
          jobsPosted: data.stats.jobsPosted ?? 0,
          rating: data.stats.rating ?? 0,
          reviewsCount: data.stats.reviewsCount ?? 0,
          newApplications: data.stats.newApplications ?? 0,
        });
        setActiveJobs(data.activeJobs);
        setCategories(data.categories);
      })
      .catch((err) => {
        toast.error(err.message);
        if (err.message.includes('authorized') || err.message.includes('token')) {
          router.replace('/auth/login');
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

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
        <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
        <p className="text-muted-foreground">Manage your posted jobs and find the perfect freelancers</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRupee(stats.totalSpent)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              On {stats.jobsPosted} posted {stats.jobsPosted === 1 ? 'job' : 'jobs'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.activeJobs}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently open</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatRating(stats.rating, stats.reviewsCount)}</div>
            <p className="text-xs text-muted-foreground mt-1">From freelancers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">New Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.newApplications}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Your Jobs</h2>
          <Link href="/job-giver/post-job">
            <Button>Post New Job</Button>
          </Link>
        </div>

        {activeJobs.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">You haven&apos;t posted any jobs yet.</p>
              <Link href="/job-giver/post-job">
                <Button>Post Your First Gig</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {activeJobs.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <CardDescription>{job.category}</CardDescription>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        job.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Budget:</span>
                      <span className="font-semibold">{formatRupee(job.budget)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Applicants:</span>
                      <span className="font-semibold">{job.applicants}</span>
                    </div>
                  </div>
                  <Link href="/job-giver/applications">
                    <Button variant="outline" className="w-full" size="sm">
                      View Applicants
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {categories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Popular Job Categories</CardTitle>
            <CardDescription>Post jobs in these high-demand categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {categories.map((category) => (
                <Link key={category.id} href="/job-giver/post-job">
                  <Card className="hover:shadow-md transition-all hover:border-primary cursor-pointer">
                    <CardContent className="p-4 text-center space-y-2">
                      <div className="text-3xl">{category.icon}</div>
                      <p className="font-medium text-xs line-clamp-2">{category.name}</p>
                      <p className="text-xs text-muted-foreground">{category.count} jobs</p>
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
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/job-giver/post-job" className="block">
              <Button className="w-full" variant="outline">Post a New Job</Button>
            </Link>
            <Link href="/job-giver/applications" className="block">
              <Button className="w-full" variant="outline">View Applications</Button>
            </Link>
            <Link href="/job-giver/messages" className="block">
              <Button className="w-full" variant="outline">Check Messages</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
