import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  FolderOpen,
  Layers,
  Loader2,
  LogOut,
  Save,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { UserStats } from '../types';

export default function ProfilePage() {
  const { user, logout, updateUserLocal } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [stats, setStats] = useState<UserStats>({
    totalStudySets: 0,
    totalFlashcards: 0,
    setsStudied: 0,
    averageScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      try {
        const data = await api.users.getProfile();
        if (!active) return;
        setUsername(data.user.username);
        setEmail(data.user.email);
        setBio(data.user.bio || '');
        setStats(data.stats);
      } catch (err) {
        if (!active) return;
        showToast(err instanceof Error ? err.message : 'Unable to load profile', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 2) {
      showToast('Username must be at least 2 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const data = await api.users.updateProfile({
        username: username.trim(),
        email: email.trim(),
        bio: bio.trim(),
      });
      updateUserLocal(data.user);
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out cleanly.');
    navigate('/');
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">Profile</h1>
            <p className="mt-1 text-sm text-slate-600">
              View your learning statistics and manage your StudyMate account details.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
            <span>Loading profile...</span>
          </div>
        ) : (
          <>
            {/* Learning Statistics */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Study Sets Created</span>
                  <FolderOpen className="w-4 h-4 text-[#4255FF]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#282E3E] tabular-nums">
                  {stats.totalStudySets}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Flashcards</span>
                  <Layers className="w-4 h-4 text-[#5865F2]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#282E3E] tabular-nums">
                  {stats.totalFlashcards}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Sets Studied</span>
                  <UserIcon className="w-4 h-4 text-[#23B26D]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#282E3E] tabular-nums">
                  {stats.setsStudied}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Average Score</span>
                  <TrendingUp className="w-4 h-4 text-[#23B26D]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#23B26D] tabular-nums">
                  {stats.averageScore}%
                </p>
              </div>
            </section>

            {/* Edit Profile Form */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8">
              <h2 className="text-lg font-display font-bold text-[#282E3E]">Account Settings</h2>
              <form onSubmit={handleSave} className="mt-5 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="profile-username"
                      className="block text-sm font-medium text-[#282E3E] mb-1.5"
                    >
                      Username
                    </label>
                    <input
                      id="profile-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-sm font-medium text-[#282E3E] mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-bio" className="block text-sm font-medium text-[#282E3E] mb-1.5">
                    Study Bio
                  </label>
                  <textarea
                    id="profile-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your major or current exam goals..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] disabled:opacity-60 rounded-xl transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </section>

            {/* VS Code Download Card */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-display font-bold text-[#282E3E]">
                  VS Code Full-Stack Source Code (.zip)
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Download the complete MongoDB + Mongoose + Express + React Router + Vite project
                  bundle structured for Visual Studio Code.
                </p>
              </div>
              <a
                href={api.downloadZipUrl}
                download="studymate.zip"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#23B26D] hover:bg-[#1E9B5E] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download studymate.zip</span>
              </a>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
