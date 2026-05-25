'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { jobsApi, type Job } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { formatRupee } from '@/lib/currency';
import { toast } from 'sonner';

export function MyJobsClient() {
  const { loading: authLoading } = useRequireAuth('job-giver');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    jobsApi
      .getMyJobs()
      .then(({ data }) => setJobs(data.jobs))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleClose = async (id: string) => {
    try {
      await jobsApi.update(id, { status: 'Closed' });
      toast.success('Job closed');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to close job');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this job permanently?')) return;
    try {
      await jobsApi.delete(id);
      toast.success('Job deleted');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  if (authLoading || loading) return <p className="p-8 text-muted-foreground">Loading jobs...</p>;

  const activeJobs = jobs.filter((j) => j.status === 'Open' || j.status === 'In Progress');
  const closedJobs = jobs.filter((j) => j.status === 'Closed' || j.status === 'Completed');

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">My Jobs</h1>
          <p className="text-muted-foreground">Manage all your posted jobs</p>
        </div>
        <Link href="/job-giver/post-job">
          <Button>Post New Job</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium">Active Jobs</p>
            <div className="text-3xl font-bold">{activeJobs.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium">Total Applicants</p>
            <div className="text-3xl font-bold">{jobs.reduce((s, j) => s + (j.applicants || 0), 0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium">Closed / Completed</p>
            <div className="text-3xl font-bold">{closedJobs.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Active Jobs ({activeJobs.length})</h2>
        {activeJobs.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No active jobs.{' '}
              <Link href="/job-giver/post-job" className="text-primary hover:underline">
                Post your first gig
              </Link>
            </CardContent>
          </Card>
        ) : (
          activeJobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{job.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{job.description}</p>
                    <div className="flex flex-wrap gap-4 mt-4 text-sm">
                      <span><strong>Budget:</strong> {formatRupee(job.budget)}</span>
                      <span><strong>Applicants:</strong> {job.applicants}</span>
                      <span><strong>Status:</strong> {job.status}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Link href="/job-giver/applications">
                      <Button variant="outline" size="sm" className="w-full">View Applicants</Button>
                    </Link>
                    <Button variant="outline" size="sm" onClick={() => handleClose(job.id)}>
                      Close Job
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(job.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}

        {closedJobs.length > 0 && (
          <>
            <h2 className="text-xl font-semibold">Closed Jobs ({closedJobs.length})</h2>
            {closedJobs.map((job) => (
              <Card key={job.id} className="opacity-75">
                <CardContent className="pt-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <p className="text-sm text-muted-foreground">{job.status}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(job.id)}>
                    Delete
                  </Button>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
