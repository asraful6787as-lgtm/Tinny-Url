import axios from 'axios';
import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL as string;

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function shortenUrl(params: {
  originalUrl: string;
  customAlias?: string;
  expiresAt?: string;
}) {
  const headers = await getAuthHeader();
  const res = await axios.post(`${API_URL}/api/shorten`, params, { headers });
  return res.data as { id: string; shortUrl: string; shortCode: string; originalUrl: string };
}

export async function fetchUserUrls() {
  const headers = await getAuthHeader();
  const res = await axios.get(`${API_URL}/api/urls`, { headers });
  return res.data as UrlItem[];
}

export async function deleteUrl(id: string) {
  const headers = await getAuthHeader();
  await axios.delete(`${API_URL}/api/urls/${id}`, { headers });
}

export async function fetchAnalytics(id: string) {
  const headers = await getAuthHeader();
  const res = await axios.get(`${API_URL}/api/analytics/${id}`, { headers });
  return res.data as AnalyticsData;
}

export async function fetchStats() {
  const res = await axios.get(`${API_URL}/api/stats`);
  return res.data as { total_urls: number; total_clicks: number };
}

export interface UrlItem {
  id: string;
  original_url: string;
  short_code: string;
  custom_alias: string | null;
  created_at: string;
  expires_at: string | null;
  is_active: boolean;
  click_count: number;
}

export interface AnalyticsData {
  url: {
    id: string;
    short_code: string;
    custom_alias: string | null;
    original_url: string;
    created_at: string;
  };
  totalClicks: number;
  dailyClicks: { day: string; click_count: number }[];
}
