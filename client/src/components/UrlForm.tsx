import React, { useState, useRef, useEffect } from 'react';
import { Loader2, ArrowRight } from 'lucide-react';
import { shortenUrl } from '../lib/api';

interface UrlFormProps {
  onSuccess: (result: { shortUrl: string; shortCode: string; id: string }) => void;
  onError: (msg: string) => void;
}

export function UrlForm({ onSuccess, onError }: UrlFormProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [inputError, setInputError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setInputError('Please enter a URL');
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setInputError('URL must start with http:// or https://');
      return;
    }
    setInputError('');
    setLoading(true);
    try {
      const result = await shortenUrl({ originalUrl: trimmed });
      onSuccess(result);
      setUrl('');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Something went wrong. Please try again.';
      onError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="url"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setInputError(''); }}
          onKeyDown={handleKeyDown}
          placeholder="Paste your long URL here..."
          className="flex-1 h-12 px-4 rounded-lg bg-elevated border border-border
            text-text-primary placeholder:text-text-muted text-sm
            focus:outline-none focus:border-primary transition-all duration-150"
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="h-12 px-5 rounded-lg bg-primary hover:bg-primary-hover
            text-white font-semibold text-sm flex items-center gap-2
            disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap"
        >
          {loading
            ? <><Loader2 size={16} className="animate-spin" /> Shortening...</>
            : <><ArrowRight size={16} /> Shorten It</>
          }
        </button>
      </div>
      {inputError && (
        <p className="mt-2 text-error text-xs">{inputError}</p>
      )}
    </div>
  );
}
