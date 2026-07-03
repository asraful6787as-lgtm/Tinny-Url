import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Link2, BarChart2, CheckCircle, Clipboard, Trash2,
  ExternalLink, Loader2
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ToastContainer } from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../hooks/useAuth';
import { fetchUserUrls, deleteUrl, UrlItem } from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL as string;

function StatusBadge({ item }: { item: UrlItem }) {
  if (!item.is_active) return <span className="px-2 py-0.5 rounded-full text-xs bg-error/10 text-error">Inactive</span>;
  if (item.expires_at && new Date(item.expires_at) < new Date())
    return <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-500/10 text-yellow-400">Expired</span>;
  return <span className="px-2 py-0.5 rounded-full text-xs bg-success/10 text-success">Active</span>;
}

export function Dashboard() {
  const [urls, setUrls] = useState<UrlItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toasts, addToast, removeToast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserUrls()
      .then(setUrls)
      .catch(() => addToast('Failed to load URLs', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = async (item: UrlItem) => {
    const code = item.custom_alias || item.short_code;
    const shortUrl = `${API_BASE}/${code}`;
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(item.id);
    addToast('Copied!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteUrl(id);
      setUrls((prev) => prev.filter((u) => u.id !== id));
      addToast('Link deleted', 'success');
    } catch {
      addToast('Failed to delete', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = urls.filter(
    (u) => u.is_active && (!u.expires_at || new Date(u.expires_at) > new Date())
  ).length;
  const totalClicks = urls.reduce((sum, u) => sum + Number(u.click_count || 0), 0);

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 pt-20 pb-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-text-primary">My Links</h1>
          <button
            onClick={() => navigate('/')}
            className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white
              text-sm font-semibold transition-all duration-150"
          >
            + Shorten New
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { icon: Link2, label: 'Total Links', value: urls.length },
            { icon: BarChart2, label: 'Total Clicks', value: totalClicks },
            { icon: CheckCircle, label: 'Active Links', value: activeCount, green: true },
          ].map(({ icon: Icon, label, value, green }) => (
            <div key={label} className="p-4 rounded-xl bg-surface border border-border">
              <Icon size={18} className={green ? 'text-success mb-2' : 'text-primary mb-2'} />
              <div className="text-xl font-bold text-text-primary">{value.toLocaleString()}</div>
              <div className="text-text-muted text-xs mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* URLs List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        ) : urls.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Link2 size={40} className="text-text-muted mb-4" />
            <p className="text-text-secondary font-medium mb-1">No links yet</p>
            <p className="text-text-muted text-sm mb-4">Shorten your first URL to get started</p>
            <button
              onClick={() => navigate('/')}
              className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white
                text-sm font-semibold transition-all duration-150"
            >
              Shorten a URL
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {urls.map((item) => {
              const code = item.custom_alias || item.short_code;
              const shortUrl = `${API_BASE}/${code}`;
              return (
                <div key={item.id} className="p-4 rounded-xl bg-surface border border-border">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-primary text-sm hover:underline flex items-center gap-1"
                      >
                        {shortUrl} <ExternalLink size={11} />
                      </a>
                      <p
                        className="text-text-muted text-xs mt-1 truncate"
                        title={item.original_url}
                      >
                        {item.original_url}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <StatusBadge item={item} />
                      <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-mono">
                        {Number(item.click_count || 0).toLocaleString()} clicks
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                    <span className="text-text-muted text-xs">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleCopy(item)}
                        title="Copy link"
                        className={`p-1.5 rounded-lg border transition-all duration-150
                          ${copiedId === item.id
                            ? 'border-success/40 text-success bg-success/10'
                            : 'border-border text-text-muted hover:text-text-primary hover:bg-elevated'
                          }`}
                      >
                        {copiedId === item.id ? <CheckCircle size={14} /> : <Clipboard size={14} />}
                      </button>
                      <button
                        onClick={() => navigate(`/dashboard/analytics/${item.id}`)}
                        title="Analytics"
                        className="p-1.5 rounded-lg border border-border text-text-muted
                          hover:text-text-primary hover:bg-elevated transition-all duration-150"
                      >
                        <BarChart2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        title="Delete"
                        disabled={deletingId === item.id}
                        className="p-1.5 rounded-lg border border-border text-text-muted
                          hover:text-error hover:border-error/40 hover:bg-error/10
                          disabled:opacity-50 transition-all duration-150"
                      >
                        {deletingId === item.id
                          ? <Loader2 size={14} className="animate-spin" />
                          : <Trash2 size={14} />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
