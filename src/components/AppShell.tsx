import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  Compass,
  User,
  LogOut,
  Search,
  Menu,
  X,
  Download,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface AppShellProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-sets', label: 'My Study Sets', icon: FolderOpen },
  { to: '/create', label: 'Create Set', icon: PlusCircle },
  { to: '/explore', label: 'Explore Sets', icon: Compass },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function AppShell({ children }: AppShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/explore?search=${encodeURIComponent(trimmed)}` : '/explore');
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#282E3E] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="h-16 px-6 flex items-center border-b border-slate-100">
          <Logo to={user ? '/dashboard' : '/'} />
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (!user && ['/dashboard', '/my-sets', '/create', '/profile'].includes(item.to)) {
              return null;
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#4255FF]/10 text-[#4255FF] font-semibold'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#282E3E]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {!user && (
            <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
              <Link
                to="/login"
                className="flex items-center justify-center w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-[#282E3E] bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="flex items-center justify-center w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] transition-colors"
              >
                Sign Up Free
              </Link>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <a
            href={api.downloadZipUrl}
            download="studymate.zip"
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#4255FF] bg-[#4255FF]/8 hover:bg-[#4255FF]/15 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download VS Code (.zip)</span>
          </a>

          {user && (
            <div className="flex items-center justify-between gap-2 pt-2 px-2">
              <Link to="/profile" className="min-w-0 flex-1 group">
                <p className="text-sm font-semibold text-[#282E3E] truncate group-hover:text-[#4255FF]">
                  {user.username}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log Out"
                aria-label="Log Out"
                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
              <Logo to={user ? '/dashboard' : '/'} />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                if (!user && ['/dashboard', '/my-sets', '/create', '/profile'].includes(item.to)) {
                  return null;
                }
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#4255FF]/10 text-[#4255FF] font-semibold'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              {!user && (
                <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                  <Link
                    to="/login"
                    onClick={() => setSidebarOpen(false)}
                    className="block w-full py-2.5 text-center rounded-xl text-sm font-semibold text-[#282E3E] bg-slate-100"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setSidebarOpen(false)}
                    className="block w-full py-2.5 text-center rounded-xl text-sm font-semibold text-white bg-[#4255FF]"
                  >
                    Sign Up Free
                  </Link>
                </div>
              )}
            </nav>

            <div className="p-4 border-t border-slate-100 space-y-2">
              <a
                href={api.downloadZipUrl}
                download="studymate.zip"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#4255FF] bg-[#4255FF]/10"
              >
                <Download className="w-4 h-4" />
                <span>Download VS Code (.zip)</span>
              </a>
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#282E3E] hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search study sets, subjects, or terms..."
                aria-label="Search study sets"
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#F6F7FB] border border-slate-200 rounded-xl text-[#282E3E] placeholder:text-slate-400 focus:outline-none focus:border-[#4255FF] focus:bg-white transition-colors"
              />
            </form>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Create Set</span>
              </Link>
            ) : (
              <Link
                to="/signup"
                className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                Get Started
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
