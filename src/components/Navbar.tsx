import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Logo to="/" />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link
            to="/explore"
            className="hover:text-[#4255FF] transition-colors whitespace-nowrap shrink-0"
          >
            Explore
          </Link>
          <a
            href="/#features"
            className="hover:text-[#4255FF] transition-colors whitespace-nowrap shrink-0"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            className="hover:text-[#4255FF] transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          {user ? (
            <Link
              to="/dashboard"
              className="hover:text-[#4255FF] transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="hover:text-[#4255FF] transition-colors whitespace-nowrap shrink-0"
            >
              Log In
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={user ? '/dashboard' : '/signup'}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            {user ? 'Open Dashboard' : 'Get Started'}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-[#282E3E] hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 flex flex-col gap-3">
          <Link
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className="py-2 text-sm font-medium text-[#282E3E] hover:text-[#4255FF]"
          >
            Explore
          </Link>
          <a
            href="/#features"
            onClick={() => setMobileOpen(false)}
            className="py-2 text-sm font-medium text-[#282E3E] hover:text-[#4255FF]"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="py-2 text-sm font-medium text-[#282E3E] hover:text-[#4255FF]"
          >
            How It Works
          </a>
          {user ? (
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-4 text-center text-sm font-semibold text-white bg-[#4255FF] rounded-xl"
            >
              Open Dashboard
            </Link>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-4 text-center text-sm font-semibold text-[#282E3E] bg-slate-100 rounded-xl"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-4 text-center text-sm font-semibold text-white bg-[#4255FF] rounded-xl"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
