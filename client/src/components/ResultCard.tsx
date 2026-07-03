import React, { useState } from 'react';
import { Clipboard, CheckCircle, QrCode, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QRModal } from './QRModal';
import { useAuth } from '../hooks/useAuth';

interface ResultCardProps {
  shortUrl: string;
  originalUrl: string;
  onCopySuccess: () => void;
}

export function ResultCard({ shortUrl, originalUrl, onCopySuccess }: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const { user } = useAuth();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    onCopySuccess();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="w-full max-w-2xl mx-auto mt-4 p-5 rounded-xl bg-surface border border-border
        animate-in slide-in-from-top-2 duration-300">

        {/* Short URL */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-primary text-base hover:underline truncate flex items-center gap-1.5"
          >
            {shortUrl}
            <ExternalLink size={13} />
          </a>
        </div>

        <p className="text-text-muted text-xs truncate mb-4">{originalUrl}</p>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium
              transition-all duration-150
              ${copied
                ? 'border-success/40 text-success bg-success/10'
                : 'border-border text-text-secondary hover:bg-elevated hover:text-text-primary'
              }`}
          >
            {copied
              ? <><CheckCircle size={15} /> Copied!</>
              : <><Clipboard size={15} /> Copy Link</>
            }
          </button>

          <button
            onClick={() => setShowQR(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border
              text-sm font-medium text-text-secondary hover:bg-elevated hover:text-text-primary
              transition-all duration-150"
          >
            <QrCode size={15} /> QR Code
          </button>
        </div>

        {/* CTA for non-logged-in users */}
        {!user && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-text-muted text-xs">
              <Link to="/auth" className="text-primary hover:underline">Sign in</Link>
              {' '}to track analytics & manage your links →
            </p>
          </div>
        )}
      </div>

      {showQR && (
        <QRModal url={shortUrl} onClose={() => setShowQR(false)} />
      )}
    </>
  );
}
