'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { usersApi, type ProfileStats } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { setAuth, getToken } from '@/lib/auth-storage';
import { formatRupee } from '@/lib/currency';
import { toast } from 'sonner';

export function SeekerProfileClient() {
  const { user: authUser, loading: authLoading } = useRequireAuth('job-seeker');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    title: '',
    bio: '',
    phone: '',
    skills: [] as string[],
  });
  const [newSkill, setNewSkill] = useState('');
  const [stats, setStats] = useState<ProfileStats>({
    completedJobs: 0,
    totalEarnings: 0,
    profileViews: 0,
    rating: 0,
    reviewsCount: 0,
    applicationsTotal: 0,
    applicationsAccepted: 0,
    successRate: 0,
  });

  const loadProfile = () => {
    usersApi
      .getProfile()
      .then(({ data }) => {
        const user = data.user;
        setForm({
          fullName: user.fullName || '',
          title: user.title || '',
          bio: user.bio || '',
          phone: user.phone || '',
          skills: user.skills || [],
        });
        if (data.stats) {
          setStats(data.stats);
        } else {
          setStats({
            completedJobs: user.completedJobs ?? 0,
            totalEarnings: user.earnings ?? 0,
            profileViews: user.profileViews ?? 0,
            rating: user.rating ?? 0,
            reviewsCount: user.reviews ?? user.reviewsCount ?? 0,
            applicationsTotal: 0,
            applicationsAccepted: 0,
            successRate: 0,
          });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!authUser) return;
    loadProfile();
  }, [authUser]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await usersApi.updateProfile(form);
      const token = getToken();
      if (token) setAuth(token, data.user);
      toast.success('Profile saved!');
      loadProfile();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    setForm((f) => ({ ...f, skills: [...f.skills, newSkill.trim()] }));
    setNewSkill('');
  };

  const removeSkill = (index: number) => {
    setForm((f) => ({ ...f, skills: f.skills.filter((_, i) => i !== index) }));
  };

  if (authLoading || !authUser) {
    return <p className="p-8 text-muted-foreground">Loading profile...</p>;
  }

  const ratingLabel =
    stats.reviewsCount > 0
      ? `${stats.rating.toFixed(1)}⭐ (${stats.reviewsCount} reviews)`
      : 'No rating yet';

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Your Profile</h1>
        <p className="text-muted-foreground">Manage your profile — stats update from your real gig activity</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-4xl">
                {authUser.avatar || '👤'}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{form.fullName}</h2>
                <p className="text-muted-foreground">{form.title || 'Add a professional title'}</p>
                <div className="flex flex-wrap items-center gap-4 mt-2">
                  <span className="text-sm font-medium">{ratingLabel}</span>
                  <span className="text-sm text-muted-foreground">
                    {stats.completedJobs} jobs completed
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {stats.profileViews} profile views
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="border-t border-border pt-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Bio</label>
            <Textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell clients about yourself..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Professional Title</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Full Stack Developer"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
            <CardDescription>Skills that appear on your profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill, i) => (
                <div key={i} className="flex items-center gap-2 bg-secondary px-3 py-1 rounded-full">
                  <span className="text-sm">{skill}</span>
                  <button type="button" onClick={() => removeSkill(i)} className="hover:opacity-70">
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add a new skill..."
                className="flex-1"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              />
              <Button variant="outline" type="button" onClick={addSkill}>
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input value={authUser.email} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number</label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Statistics</CardTitle>
          <CardDescription>Calculated from your applications and completed gigs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Earnings</p>
              <p className="text-2xl font-bold">{formatRupee(stats.totalEarnings ?? 0)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Jobs Completed</p>
              <p className="text-2xl font-bold">{stats.completedJobs}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Profile Views</p>
              <p className="text-2xl font-bold">{stats.profileViews}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Average Rating</p>
              <p className="text-2xl font-bold">
                {stats.reviewsCount > 0 ? `${stats.rating.toFixed(1)}⭐` : '—'}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Applications</p>
              <p className="text-2xl font-bold">{stats.applicationsTotal ?? 0}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Success Rate</p>
              <p className="text-2xl font-bold">{stats.successRate ?? 0}%</p>
            </div>
          </div>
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
