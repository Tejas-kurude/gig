'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, getStoredUser } from '@/lib/auth-storage';
import { authApi } from '@/lib/api';
import { setAuth } from '@/lib/auth-storage';
import type { AuthUser } from '@/lib/api';

export function useRequireAuth(requiredRole?: 'job-seeker' | 'job-giver' | 'admin' | undefined) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    authApi
      .getMe()
      .then(({ data }) => {
        setAuth(token, data.user);
        setUser(data.user);

        if (!data.user.role) {
          router.replace('/auth/role-selection');
          return;
        }

        if (requiredRole && data.user.role !== requiredRole && data.user.role !== 'admin') {
          router.replace(
            data.user.role === 'job-giver'
              ? '/job-giver/dashboard'
              : data.user.role === 'admin'
                ? '/admin/dashboard'
                : '/job-seeker/dashboard'
          );
        }
      })
      .catch(() => {
        router.replace('/auth/login');
      })
      .finally(() => setLoading(false));
  }, [router, requiredRole]);

  return { user, loading };
}

export function useStoredUser() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  return user;
}
