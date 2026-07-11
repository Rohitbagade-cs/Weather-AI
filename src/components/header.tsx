'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from './theme-provider';
import { useLanguage } from './language-provider';
import { Shield, Sun, Moon, Globe, Bell, AlertTriangle, User } from 'lucide-react';
import { storage, UserProfile } from '@/lib/storage';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    // Load profile
    const p = storage.getProfile();
    setProfile(p);
    
    // Set standard simulated notification alerts if city is configured
    if (p) {
      const city = p.city || 'Mumbai';
      const hours = new Date().getHours();
      const timeAlert = hours < 12 ? 'Morning warning: Expect moderate showers by afternoon.' : 'Evening alert: Commuter waterlogging reported in low-lying roads.';
      setNotifications([
        `Severe weather advisory active for ${city}.`,
        timeAlert,
        'Check emergency power bank levels.'
      ]);
    } else {
      setNotifications([
        'Complete your safety profile setup to unlock AI risk assessment.',
        'View the SOS panel for local emergency hotlines.'
      ]);
    }
  }, []);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as any);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-900/60 backdrop-blur-md text-white px-4 md:px-8 py-3 flex items-center justify-between transition-all duration-300">
      {/* Branding Logo */}
      <a href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
        <Shield className="w-8 h-8 text-blue-400 fill-blue-400/20 animate-pulse" />
        <div>
          <h1 className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
            MonsoonShield
          </h1>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest hidden sm:block">
            {t('tagline')}
          </span>
        </div>
      </a>

      {/* Action Bars */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Current City Label */}
        {profile?.city && (
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-300">Active: </span>
            <span className="font-bold text-teal-400">{profile.city}</span>
          </div>
        )}

        {/* Language Selector */}
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-sm text-slate-300">
          <Globe className="w-4 h-4 text-slate-400" />
          <select
            value={language}
            onChange={handleLanguageChange}
            className="bg-transparent border-none outline-none font-medium cursor-pointer pr-1"
          >
            <option value="en" className="bg-slate-900 text-white">English</option>
            <option value="hi" className="bg-slate-900 text-white">हिन्दी (Hindi)</option>
            <option value="mr" className="bg-slate-900 text-white">मराठी (Marathi)</option>
            <option value="ta" className="bg-slate-900 text-white">தமிழ் (Tamil)</option>
            <option value="te" className="bg-slate-900 text-white">తెలుగు (Telugu)</option>
            <option value="kn" className="bg-slate-900 text-white">ಕನ್ನಡ (Kannada)</option>
            <option value="gu" className="bg-slate-900 text-white">ગુજરાતી (Gujarati)</option>
            <option value="bn" className="bg-slate-900 text-white">বাংলা (Bengali)</option>
          </select>
        </div>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          title="Toggle Light/Dark Mode"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer relative"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            )}
          </button>
          
          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-white/10 bg-slate-950/95 shadow-xl backdrop-blur-lg p-3 text-slate-200 z-50">
              <h3 className="font-bold border-b border-white/10 pb-2 flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-blue-400" />
                Active Alerts
              </h3>
              <div className="flex flex-col gap-2.5 mt-2.5 max-h-60 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notif, idx) => (
                    <div key={idx} className="flex gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all text-xs">
                      <AlertTriangle className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{notif}</span>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 p-2 text-center">No active alerts.</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SOS Highlight Badge */}
        <a
          href="/dashboard/sos"
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-950/40 text-red-400 hover:bg-red-950/80 hover:border-red-500 font-extrabold text-xs tracking-wider transition-all animate-pulse"
        >
          <AlertTriangle className="w-4 h-4" />
          <span>{t('emergencySOS')}</span>
        </a>

        {/* Profile Avatar */}
        <a
          href="/dashboard/profile"
          className="w-9 h-9 rounded-full bg-blue-600/30 border border-blue-500/30 flex items-center justify-center text-blue-300 font-bold hover:bg-blue-600/50 transition-all"
          title="My Profile"
        >
          <User className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
}
