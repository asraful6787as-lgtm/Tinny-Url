import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

export function Auth() {
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async () => {
    setError('');
    setSuccessMsg('');
    if (!email || !password) { setError('Please fill in all fields'); return; }
    if (tab === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      if (tab === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/dashboard');
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSuccessMsg('Account created! Please check your email to confirm, then sign in.');
        setTab('signin');
      }
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <span className="font-mono font-bold text-2xl text-primary">TinnyURL</span>
        </div>

        {/* Card */}
        <div className="bg-surface border border-border rounded-2xl p-6">
          {/* Tabs */}
          <div className="flex rounded-lg bg-elevated p-1 mb-6">
            {(['signin', 'signup'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); setSuccessMsg(''); }}
                className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all duration-150
                  ${tab === t
                    ? 'bg-surface text-text-primary shadow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                  }`}
              >
                {t === 'signin' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="h-11 px-3 rounded-lg bg-elevated border border-border
                text-text-primary placeholder:text-text-muted text-sm
                focus:outline-none focus:border-primary transition-all duration-150"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="h-11 px-3 rounded-lg bg-elevated border border-border
                text-text-primary placeholder:text-text-muted text-sm
                focus:outline-none focus:border-primary transition-all duration-150"
            />
            {tab === 'signup' && (
              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                className="h-11 px-3 rounded-lg bg-elevated border border-border
                  text-text-primary placeholder:text-text-muted text-sm
                  focus:outline-none focus:border-primary transition-all duration-150"
              />
            )}

            {error && <p className="text-error text-xs">{error}</p>}
            {successMsg && <p className="text-success text-xs">{successMsg}</p>}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="h-11 rounded-lg bg-primary hover:bg-primary-hover text-white
                font-semibold text-sm flex items-center justify-center gap-2
                disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 mt-1"
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Please wait...</>
                : tab === 'signin' ? 'Sign In' : 'Create Account'
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
