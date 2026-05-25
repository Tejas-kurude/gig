'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { usersApi, analyticsApi, type GiverAnalytics } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { setAuth, getToken } from '@/lib/auth-storage';
import { formatRupee } from '@/lib/currency';
import { toast } from 'sonner';

export function GiverProfileClient() {
  const { user: authUser, loading: authLoading } = useRequireAuth('job-giver');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: '', description: '', websiteUrl: '', phone: '' });
  const [stats, setStats] = useState<Pick<
    GiverAnalytics,
    'jobsPosted' | 'activeJobs' | 'totalSpent' | 'completedJobs' | 'totalApplications'
  > | null>(null);

  const loadStats = () => {
    analyticsApi
      .jobGiver()
      .then(({ data }) => {
        const a = data.analytics;
        setStats({
          jobsPosted: a.jobsPosted,
          activeJobs: a.activeJobs,
          totalSpent: a.totalSpent,
          completedJobs: a.completedJobs,
          totalApplications: a.totalApplications,
        });
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!authUser) return;
    setForm({
      fullName: authUser.fullName || '',
      description: authUser.description || authUser.bio || '',
      websiteUrl: authUser.websiteUrl || '',
      phone: authUser.phone || '',
    });
    loadStats();
  }, [authUser]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await usersApi.updateProfile({
        fullName: form.fullName,
        description: form.description,
        websiteUrl: form.websiteUrl,
        phone: form.phone,
      });
      const token = getToken();
      if (token) setAuth(token, data.user);
      toast.success('Profile saved!');
      loadStats();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !authUser) {
    return <p className="p-8 text-muted-foreground">Loading profile...</p>;
  }

  const joined = authUser.createdAt
    ? new Date(authUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Recently';

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Company Profile</h1>
        <p className="text-muted-foreground">Manage your company information</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-lg bg-primary flex items-center justify-center text-4xl">
              {authUser.avatar || '🏢'}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{form.fullName}</h2>
              <p className="text-muted-foreground">{form.description || 'Add a company description'}</p>
              <p className="text-sm text-muted-foreground mt-2">Member since {joined}</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Company Name</label>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input value={authUser.email} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Website</label>
              <Input value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone</label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Verification Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <p className="text-sm font-medium">Email Verified</p>
              <span>✓</span>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => toast.info('Phone verification coming soon')}
            >
              Verify Phone
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company Description</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={6}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe your company..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Statistics</CardTitle>
          <CardDescription>Live data from your posted gigs and hires</CardDescription>
        </CardHeader>
        <CardContent>
          {stats ? (
            <div className="grid gap-4 md:grid-cols-5">
              <div>
                <p className="text-sm text-muted-foreground">Jobs Posted</p>
                <p className="text-2xl font-bold mt-2">{stats.jobsPosted}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Jobs</p>
                <p className="text-2xl font-bold mt-2">{stats.activeJobs}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold mt-2">{stats.completedJobs}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold mt-2">{formatRupee(stats.totalSpent)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Applicants</p>
                <p className="text-2xl font-bold mt-2">{stats.totalApplications}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Loading statistics...</p>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button size="lg" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
