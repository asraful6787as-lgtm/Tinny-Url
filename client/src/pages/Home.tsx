import React, { useState, useEffect } from 'react';
import { Zap, BarChart2, Link2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { UrlForm } from '../components/UrlForm';
import { ResultCard } from '../components/ResultCard';
import { ToastContainer } from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { fetchStats } from '../lib/api';

export function Home() {
  const [result, setResult] = useState<{ shortUrl: string; originalUrl: string; id: string } | null>(null);
  const [stats, setStats] = useState<{ total_urls: number; total_clicks: number } | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    fetchStats().then(setStats).catch(() => {});
  }, []);

  const handleSuccess = (data: { shortUrl: string; shortCode: string; id: string; originalUrl?: string }, url?: string) => {
    setResult({ shortUrl: data.shortUrl, originalUrl: url || '', id: data.id });
    addToast('Short URL created!', 'success');
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      {/* Hero */}
      <section
        className="min-h-screen flex flex-col items-center justify-center px-4 pt-14"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.08) 0%, transparent 70%)',
        }}
      >
        <div className="text-center mb-10">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-text-primary mb-4 leading-tight">
            Shorten. Share. Track.
          </h1>
          <p className="text-text-secondary text-lg max-w-lg mx-auto">
            Transform long URLs into clean, trackable short links in seconds.
          </p>
        </div>

        <UrlForm
          onSuccess={(data) => handleSuccess(data)}
          onError={(msg) => addToast(msg, 'error')}
        />

        {result && (
          <ResultCard
            shortUrl={result.shortUrl}
            originalUrl={result.originalUrl}
            onCopySuccess={() => addToast('Copied to clipboard!', 'success')}
          />
        )}

        {/* Stats */}
        {stats && (
          <div className="flex items-center gap-6 mt-12 text-sm text-text-muted">
            <span>
              <span className="text-text-primary font-semibold">
                {stats.total_urls.toLocaleString()}
              </span>{' '}
              URLs Shortened
            </span>
            <span className="text-border">|</span>
            <span>
              <span className="text-text-primary font-semibold">
                {stats.total_clicks.toLocaleString()}
              </span>{' '}
              Clicks Tracked
            </span>
          </div>
        )}
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Zap, title: 'Instant', desc: 'Shorten any URL in milliseconds, no account needed' },
            { icon: BarChart2, title: 'Trackable', desc: 'See every click with detailed day-by-day analytics' },
            { icon: Link2, title: 'Custom Links', desc: 'Create memorable aliases for your brand' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-6 rounded-xl bg-surface border border-border">
              <Icon size={22} className="text-primary mb-3" />
              <h3 className="font-semibold text-text-primary mb-1">{title}</h3>
              <p className="text-text-muted text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-text-muted text-sm border-t border-border">
        © 2025 TinnyURL — Built with ❤️
      </footer>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
