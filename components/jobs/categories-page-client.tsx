'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { categoriesApi, type Category } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { Search } from 'lucide-react';
import Link from 'next/link';

export function CategoriesPageClient() {
  const { loading: authLoading } = useRequireAuth('job-seeker');
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    categoriesApi.getAll().then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalJobs = categories.reduce((s, c) => s + c.count, 0);

  if (authLoading) return <p className="p-8 text-muted-foreground">Loading...</p>;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Explore Job Categories</h1>
        <p className="text-muted-foreground">Browse gigs by category</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search categories..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{categories.length}</div>
            <p className="text-sm text-muted-foreground mt-2">Total Categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{totalJobs.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-2">Listed Jobs</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filtered.map((category) => (
          <Card
            key={category.id}
            className="hover:shadow-md transition-all hover:border-primary cursor-pointer"
            onClick={() => router.push(`/job-seeker/browse-jobs?category=${category.slug}`)}
          >
            <CardContent className="p-4 text-center space-y-2">
              <div className="text-3xl">{category.icon}</div>
              <h4 className="font-medium text-sm">{category.name}</h4>
              <p className="text-xs text-muted-foreground">{category.count} jobs</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground">No categories match your search.</p>
      )}

      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="pt-6 text-center space-y-4">
          <CardTitle>Ready to Find Your Perfect Gig?</CardTitle>
          <CardDescription>Browse job listings and start applying.</CardDescription>
          <Link href="/job-seeker/browse-jobs">
            <Button>Browse Available Jobs</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
