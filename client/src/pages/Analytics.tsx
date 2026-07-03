import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, ExternalLink } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { Navbar } from '../components/Navbar';
import { fetchAnalytics, AnalyticsData } from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL as string;

function formatDay(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-elevated border border-border rounded-lg px-3 py-2 text-xs">
        <p className="text-text-muted mb-1">{label}</p>
        <p className="text-text-primary font-semibold">{payload[0].value} clicks</p>
      </div>
    );
  }
  return null;
};

export function Analytics() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchAnalytics(id)
      .then(setData)
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, [id]);

  const code = data?.url.custom_alias || data?.url.short_code;
  const shortUrl = code ? `${API_BASE}/${code}` : '';

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 pt-20 pb-12">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-text-muted hover:text-text-primary
            text-sm transition-colors mb-6"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-error">{error}</div>
        ) : data ? (
          <>
            {/* URL Info */}
            <div className="p-4 rounded-xl bg-surface border border-border mb-6">
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-primary text-sm hover:underline flex items-center gap-1.5 mb-1"
              >
                {shortUrl} <ExternalLink size={12} />
              </a>
              <p className="text-text-muted text-xs truncate" title={data.url.original_url}>
                {data.url.original_url}
              </p>
            </div>

            {/* Total Clicks */}
            <div className="text-center mb-8">
              <div className="text-7xl font-bold text-primary mb-1">
                {data.totalClicks.toLocaleString()}
              </div>
              <div className="text-text-muted text-sm">Total Clicks</div>
            </div>

            {/* Chart */}
            <div className="p-5 rounded-xl bg-surface border border-border">
              <h2 className="font-semibold text-text-primary mb-4 text-sm">
                Last 30 Days
              </h2>
              {data.dailyClicks.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-text-muted text-sm">
                  No click data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.dailyClicks} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickFormatter={formatDay}
                      tick={{ fill: '#52525B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#52525B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
                    <Bar dataKey="click_count" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
