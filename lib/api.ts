import axios, { type AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const message = error.response?.data?.message || error.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

export interface AuthUser {
  id: string;
  fullName: string;
  name: string;
  email: string;
  role: 'job-seeker' | 'job-giver' | 'admin' | null;
  avatar?: string;
  title?: string;
  bio?: string;
  skills?: string[];
  phone?: string;
  websiteUrl?: string;
  description?: string;
  rating?: number;
  reviews?: number;
  completedJobs?: number;
  earnings?: number;
  jobsPosted?: number;
  activeJobs?: number;
  totalSpent?: number;
  profileViews?: number;
  createdAt?: string;
}

export interface Job {
  id: string;
  title: string;
  category: string;
  description: string;
  budget: number;
  duration: string;
  distance?: number | null;
  distanceKm?: number;
  postedBy: string;
  postedDate: string;
  applicants: number;
  status: string;
  location: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  urgency: string;
  endDate?: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  appliedDate: string;
  status: string;
  budget: number;
  proposalText?: string;
  freelancerName?: string;
  rating?: number;
  reviews?: number;
  applicantId?: string;
  giverRating?: number | null;
  completedAt?: string | null;
}

export interface Conversation {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  date: string;
  unread: boolean;
  participantId?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  slug: string;
}

export const authApi = {
  register: (data: { fullName: string; email: string; password: string }) =>
    api.post<{ token: string; user: AuthUser }>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ token: string; user: AuthUser }>('/auth/login', data),
  setRole: (role: 'job-seeker' | 'job-giver') =>
    api.put<{ token: string; user: AuthUser }>('/auth/role', { role }),
  getMe: () => api.get<{ user: AuthUser }>('/auth/me'),
};

export const jobsApi = {
  getAll: (params?: {
    search?: string;
    category?: string;
    status?: string;
    lat?: number;
    lng?: number;
  }) =>
    api.get<{ jobs: Job[] }>('/jobs', { params }),
  getById: (id: string) => api.get<{ job: Job }>(`/jobs/${id}`),
  create: (data: Record<string, unknown>) => api.post<{ job: Job }>('/jobs', data),
  update: (id: string, data: Record<string, unknown>) => api.put<{ job: Job }>(`/jobs/${id}`, data),
  delete: (id: string) => api.delete(`/jobs/${id}`),
  getMyJobs: () => api.get<{ jobs: Job[] }>('/jobs/my-jobs'),
  save: (id: string) => api.post<{ saved: boolean }>(`/jobs/${id}/save`),
  getLocations: () =>
    api.get<{
      locations: { name: string; lat: number; lng: number; jobs: number }[];
      markers: JobMapMarker[];
      center?: { lat: number; lng: number; zoom?: number };
    }>('/jobs/locations'),
  getMapMarkers: (params?: { lat?: number; lng?: number }) =>
    api.get<{
      markers: JobMapMarker[];
      locations: { name: string; lat: number; lng: number; jobs: number }[];
      center: { lat: number; lng: number; zoom?: number };
      country: string;
    }>('/jobs/map-markers', { params }),
  getIndiaCities: () =>
    api.get<{
      cities: { name: string; state: string; lat: number; lng: number }[];
      center: { lat: number; lng: number; zoom?: number };
    }>('/jobs/india-cities'),
};

export interface JobMapMarker {
  id: string;
  jobId?: string;
  title: string;
  location: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  budget?: number;
  category?: string;
  urgency?: string;
  postedBy?: string;
  duration?: string;
}

export const publicApi = {
  getStats: () =>
    api.get<{ stats: { activeGigs: number; localWorkers: number; totalUsers: number } }>('/public/stats'),
};

export const applicationsApi = {
  apply: (jobId: string, data?: { proposalText?: string; budget?: number }) =>
    api.post(`/applications/jobs/${jobId}`, data || {}),
  getMy: () => api.get<{ applications: Application[] }>('/applications/my'),
  getReceived: () => api.get<{ applications: Application[] }>('/applications/received'),
  updateStatus: (id: string, status: string) =>
    api.patch(`/applications/${id}/status`, { status }),
  complete: (id: string, rating: number) =>
    api.post<{ application: Application }>(`/applications/${id}/complete`, { rating }),
};

export const messagesApi = {
  getConversations: () => api.get<{ conversations: Conversation[] }>('/messages/conversations'),
  getMessages: (conversationId: string) => api.get(`/messages/${conversationId}`),
  send: (data: { conversationId?: string; recipientId?: string; content: string; subject?: string }) =>
    api.post('/messages', data),
};

export interface ProfileStats {
  completedJobs: number;
  totalEarnings?: number;
  profileViews: number;
  rating: number;
  reviewsCount: number;
  applicationsTotal?: number;
  applicationsAccepted?: number;
  successRate?: number;
}

export interface CompletedGigSummary {
  id: string;
  jobTitle: string;
  category?: string;
  location?: string;
  budget: number;
  rating: number | null;
  completedAt?: string;
}

export interface RatingSummary {
  jobTitle: string;
  rating: number;
  completedAt?: string;
}

export interface PublicSeekerProfile {
  user: AuthUser;
  stats: ProfileStats;
  recentGigs: CompletedGigSummary[];
  ratings: RatingSummary[];
}

export interface JobPerformanceItem {
  id: string;
  title: string;
  applicants: number;
  budget: number;
  status: string;
}

export interface GiverAnalytics {
  jobsPosted: number;
  activeJobs: number;
  completedJobs: number;
  totalSpent: number;
  totalBudget: number;
  avgBudget: number;
  costPerApplicant: number;
  totalApplications: number;
  newApplications: number;
  acceptedApplications: number;
  completedApplications: number;
  jobPerformance: JobPerformanceItem[];
}

export interface SeekerAnalytics {
  totalEarnings: number;
  jobsCompleted: number;
  profileViews: number;
  messagesSent: number;
  avgRating: number;
  reviewsCount: number;
  applicationsTotal: number;
  applicationsAccepted: number;
  applicationsCompleted: number;
  applicationsPending: number;
  applicationsRejected: number;
  successRate: number;
}

export const usersApi = {
  getProfile: () =>
    api.get<{ user: AuthUser; stats?: ProfileStats }>('/users/profile'),
  updateProfile: (data: Partial<AuthUser>) => api.put<{ user: AuthUser }>('/users/profile', data),
  getById: (id: string) =>
    api.get<{ success: boolean } & PublicSeekerProfile>(`/users/${id}`),
};

export const categoriesApi = {
  getAll: () => api.get<{ categories: Category[] }>('/categories'),
};

export const analyticsApi = {
  jobSeeker: () => api.get<{ analytics: SeekerAnalytics }>('/analytics/job-seeker'),
  jobGiver: () => api.get<{ analytics: GiverAnalytics }>('/analytics/job-giver'),
};

export const adminApi = {
  getStats: () => api.get<{ stats: Record<string, number | string> }>('/admin/stats'),
};

export interface DashboardStats {
  totalEarnings?: number;
  completedJobs?: number;
  profileViews?: number;
  rating?: number;
  reviewsCount?: number;
  totalMessages?: number;
  unreadMessages?: number;
  applicationsTotal?: number;
  totalSpent?: number;
  activeJobs?: number;
  jobsPosted?: number;
  totalApplications?: number;
  newApplications?: number;
}

export const dashboardApi = {
  jobSeeker: () =>
    api.get<{
      user: AuthUser;
      stats: DashboardStats;
      recentApplications: Application[];
      recentMessages: Conversation[];
      nearbyJobs: Job[];
      categories: Category[];
    }>('/dashboard/job-seeker'),
  jobGiver: () =>
    api.get<{
      user: AuthUser;
      stats: DashboardStats;
      activeJobs: Job[];
      categories: Category[];
    }>('/dashboard/job-giver'),
};
