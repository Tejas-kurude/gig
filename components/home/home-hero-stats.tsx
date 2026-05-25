'use client';

import { useEffect, useState } from 'react';
import { publicApi } from '@/lib/api';

export function HomeHeroStats() {
  const [stats, setStats] = useState({ activeGigs: 0, localWorkers: 0, totalUsers: 0 });

  useEffect(() => {
    publicApi.getStats().then(({ data }) => setStats(data.stats)).catch(() => {});
  }, []);

  return (
    <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mt-12">
      <div>
        <div className="text-3xl font-bold">{stats.activeGigs}+</div>
        <p className="text-sm text-muted-foreground">Active Gigs</p>
      </div>
      <div>
        <div className="text-3xl font-bold">{stats.localWorkers}+</div>
        <p className="text-sm text-muted-foreground">Local Workers</p>
      </div>
      <div>
        <div className="text-3xl font-bold">{stats.totalUsers}+</div>
        <p className="text-sm text-muted-foreground">Community Members</p>
      </div>
    </div>
  );
}
