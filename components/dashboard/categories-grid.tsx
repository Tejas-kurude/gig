'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  group: string;
}

interface CategoriesGridProps {
  categories: Category[];
  onCategorySelect?: (category: Category) => void;
}

export function CategoriesGrid({ categories, onCategorySelect }: CategoriesGridProps) {
  // Group categories by their group name
  const groupedCategories = categories.reduce((acc, cat) => {
    if (!acc[cat.group]) {
      acc[cat.group] = [];
    }
    acc[cat.group].push(cat);
    return acc;
  }, {} as Record<string, Category[]>);

  const groupOrder = [
    'Transport & Driving',
    'Teaching & Tutoring',
    'Home Services',
    'Repair & Maintenance',
    'Delivery & Logistics',
    'Event & Temporary Work',
    'Technology & Freelance',
    'Health & Fitness',
    'Pet Care',
    'Shopping & Assistance',
    'Creative Services',
    'Emergency Help',
    'Others',
  ];

  return (
    <div className="space-y-8">
      {groupOrder.map((group) => {
        const groupCats = groupedCategories[group];
        if (!groupCats || groupCats.length === 0) return null;

        return (
          <div key={group} className="space-y-4">
            <h3 className="text-xl font-semibold text-foreground">{group}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {groupCats.map((category) => (
                <Card
                  key={category.id}
                  className="hover:shadow-md transition-all hover:border-primary cursor-pointer overflow-hidden"
                  onClick={() => onCategorySelect?.(category)}
                >
                  <CardContent className="p-4 text-center space-y-2">
                    <div className="text-3xl">{category.icon}</div>
                    <div className="space-y-1">
                      <h4 className="font-medium text-sm line-clamp-2">{category.name}</h4>
                      <p className="text-xs text-muted-foreground">{category.count} jobs</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
