'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { jobsApi } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { toast } from 'sonner';

const CATEGORY_MAP: Record<string, { label: string; slug: string }> = {
  transport: { label: 'Transport', slug: 'transport' },
  teaching: { label: 'Teaching', slug: 'teaching' },
  homeservices: { label: 'Home Services', slug: 'homeservices' },
  repair: { label: 'Repair & Maintenance', slug: 'repair' },
  events: { label: 'Events & Helpers', slug: 'events' },
  fitness: { label: 'Fitness & Care', slug: 'fitness' },
  technical: { label: 'Technical & Freelance', slug: 'technical' },
  others: { label: 'Others', slug: 'others' },
};

const URGENCY_MAP: Record<string, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function PostJobForm() {
  const router = useRouter();
  const { loading: authLoading } = useRequireAuth('job-giver');
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState<{ name: string; state: string }[]>([]);
  const [form, setForm] = useState({
    title: '',
    categoryKey: '',
    description: '',
    budget: '',
    duration: '',
    urgencyKey: 'medium',
    city: '',
    area: '',
    contactPhone: '',
    contactEmail: '',
  });

  useEffect(() => {
    jobsApi.getIndiaCities().then(({ data }) => setCities(data.cities)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent, asDraft = false) => {
    e.preventDefault();
    if (!form.title || !form.categoryKey || !form.description || !form.budget || !form.duration || !form.city) {
      toast.error('Please fill in all required fields including city');
      return;
    }

    const cat = CATEGORY_MAP[form.categoryKey];
    const locationLabel = form.area ? `${form.area}, ${form.city}` : form.city;

    setLoading(true);
    try {
      await jobsApi.create({
        title: form.title,
        category: cat.label,
        categorySlug: cat.slug,
        description: form.description,
        budget: Number(form.budget),
        duration: form.duration,
        urgency: URGENCY_MAP[form.urgencyKey] || 'Medium',
        city: form.city,
        area: form.area,
        location: locationLabel,
        contactPhone: form.contactPhone,
        contactEmail: form.contactEmail,
        status: asDraft ? 'Draft' : 'Open',
      });
      toast.success(asDraft ? 'Draft saved!' : 'Gig posted successfully!');
      router.push('/job-giver/my-jobs');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <p className="p-8 text-muted-foreground">Loading...</p>;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Post a New Gig</h1>
        <p className="text-muted-foreground">Post any type of short-term work and find local people to help you</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gig Details</CardTitle>
          <CardDescription>Describe the work you need done</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={(e) => handleSubmit(e, false)}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Gig Title</label>
              <Input
                placeholder="e.g., Home Cleaning, Piano Lessons"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={form.categoryKey} onValueChange={(v) => setForm({ ...form, categoryKey: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_MAP).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Describe the work in detail..."
                rows={6}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Budget / Payment</label>
                <Input
                  type="number"
                  placeholder="e.g., 2500"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration</label>
                <Select value={form.duration} onValueChange={(v) => setForm({ ...form, duration: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 hour">1 hour</SelectItem>
                    <SelectItem value="Half day (4 hours)">Half day (4 hours)</SelectItem>
                    <SelectItem value="Full day (8 hours)">Full day (8 hours)</SelectItem>
                    <SelectItem value="1-2 days">1-2 days</SelectItem>
                    <SelectItem value="3-5 days">3-5 days</SelectItem>
                    <SelectItem value="1-2 weeks">1-2 weeks</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Urgency Level</label>
              <Select value={form.urgencyKey} onValueChange={(v) => setForm({ ...form, urgencyKey: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="How urgent is this gig?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="urgent">Urgent (ASAP)</SelectItem>
                  <SelectItem value="high">High (within 24 hours)</SelectItem>
                  <SelectItem value="medium">Medium (flexible)</SelectItem>
                  <SelectItem value="low">Low (no time pressure)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">City *</label>
                <Select value={form.city} onValueChange={(v) => setForm({ ...form, city: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Indian city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}, {c.state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Gig will appear on the India map at this city</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Area / Locality</label>
                <Input
                  placeholder="e.g., Koramangala, Sector 62"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Email (optional)</label>
                <Input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? 'Posting...' : 'Post Gig'}
              </Button>
              <Button type="button" variant="outline" className="flex-1" disabled={loading} onClick={(e) => handleSubmit(e, true)}>
                Save as Draft
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
