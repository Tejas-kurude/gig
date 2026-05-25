'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, IndianRupee, Clock, Navigation } from 'lucide-react';
import { formatRupee } from '@/lib/currency';
import { formatDistanceKm } from '@/lib/geo';
import type { Job } from '@/lib/api';

interface JobCardProps {
  job: Job & { distanceKm?: number };
  onApply: (jobId: string) => void;
  onSave?: (jobId: string) => void;
}

export function JobCard({ job, onApply, onSave }: JobCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow flex flex-col">
      <CardHeader className="pb-3">
        <div className="space-y-2">
          <CardTitle className="text-lg leading-tight">{job.title}</CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 px-2 py-1 rounded">
              {job.category}
            </span>
            {job.urgency === 'Urgent' && (
              <span className="text-xs bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100 px-2 py-1 rounded">
                Urgent
              </span>
            )}
            {job.distanceKm != null && Number.isFinite(job.distanceKm) && job.distanceKm >= 0 && (
              <span className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 px-2 py-1 rounded flex items-center gap-1">
                <Navigation className="h-3 w-3" />
                {formatDistanceKm(job.distanceKm)}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Posted by {job.postedBy}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 flex-1">
        <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <IndianRupee className="h-4 w-4 text-green-600" />
            <span className="font-semibold">{formatRupee(job.budget)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4" />
            <span>{job.duration}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-red-600" />
            <span>{job.location}</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
          <span>⭐ {job.rating} rating</span>
          <span>{job.postedDate}</span>
        </div>
        <div className="flex gap-2">
          <Button className="flex-1" size="sm" onClick={() => onApply(job.id)}>
            Apply
          </Button>
          {onSave && (
            <Button variant="outline" size="sm" onClick={() => onSave(job.id)}>
              Save
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
