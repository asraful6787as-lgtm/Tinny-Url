import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LogOut, LayoutDashboard, LogIn } from 'lucide-react';

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 border-b border-border bg-bg/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-mono font-bold text-xl text-primary tracking-tight">
          TinnyURL
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border
                  text-sm text-text-secondary hover:bg-elevated hover:text-text-primary transition-all duration-150"
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border
                  text-sm text-text-secondary hover:bg-elevated hover:text-text-primary transition-all duration-150"
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border
                text-sm text-text-secondary hover:bg-elevated hover:text-text-primary transition-all duration-150"
            >
              <LogIn size={15} />
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
