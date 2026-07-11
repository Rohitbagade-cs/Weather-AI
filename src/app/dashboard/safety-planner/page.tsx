'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile } from '@/lib/storage';
import { api } from '@/lib/api';
import { AIResponseJSON, ChecklistItem } from '@/lib/mock-data';
import { useLanguage } from '@/components/language-provider';
import {
  Home,
  ShieldAlert,
  Users,
  CheckCircle2,
  ListPlus,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function SafetyPlannerPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [data, setData] = useState<AIResponseJSON | null>(null);
  const [loading, setLoading] = useState(true);

  // Separate checkbox states for Home Audit and Family safety
  const [homeChecked, setHomeChecked] = useState<string[]>([]);
  const [familyChecked, setFamilyChecked] = useState<number[]>([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const activeProfile = storage.getProfile();
      setProfile(activeProfile);

      const city = activeProfile?.city || 'Mumbai';
      const result = await api.getWeatherAndRisk({ city }, activeProfile);
      setData(result);

      // Load home checklist state from local storage (we can use simple key mapping)
      const savedHome = localStorage.getItem('ms_home_inspection_state');
      if (savedHome) {
        setHomeChecked(JSON.parse(savedHome));
      }
      
      const savedFamily = localStorage.getItem('ms_family_planner_state');
      if (savedFamily) {
        setFamilyChecked(JSON.parse(savedFamily));
      }

      setLoading(false);
    }
    loadData();
  }, []);

  const handleHomeToggle = (id: string) => {
    let updated: string[];
    if (homeChecked.includes(id)) {
      updated = homeChecked.filter(x => x !== id);
    } else {
      updated = [...homeChecked, id];
    }
    setHomeChecked(updated);
    localStorage.setItem('ms_home_inspection_state', JSON.stringify(updated));

    if (data && updated.length === data.homeInspection.length) {
      confetti({
        particleCount: 50,
        spread: 40,
        colors: ['#22c55e', '#3b82f6']
      });
    }
  };

  const handleFamilyToggle = (idx: number) => {
    let updated: number[];
    if (familyChecked.includes(idx)) {
      updated = familyChecked.filter(x => x !== idx);
    } else {
      updated = [...familyChecked, idx];
    }
    setFamilyChecked(updated);
    localStorage.setItem('ms_family_planner_state', JSON.stringify(updated));
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-white/5 rounded-lg w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-white/5 rounded-2xl" />
          <div className="h-80 bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 text-center max-w-xl mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-blue-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-200">Safety Profile Required</h2>
        <p className="text-sm text-slate-400">
          Create your safety profile first so we can diagnose your residence parameters (apartment/house) and medical profiles to write appropriate checklists.
        </p>
        <a href="/dashboard/profile" className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 font-bold hover:bg-blue-500">
          Setup Profile
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
          <Home className="w-8 h-8 text-blue-500" />
          Safety Planner & Inspection
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Perform a home structural hazard inspection and verify specialized safety steps for dependents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Home Safety Audit */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-extrabold text-blue-400 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <Home className="w-5 h-5" />
            Home Inspection Audit
          </h3>

          <div className="flex flex-col gap-3">
            {data!.homeInspection.map((item) => (
              <div
                key={item.id}
                onClick={() => handleHomeToggle(item.id)}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  homeChecked.includes(item.id)
                    ? 'bg-blue-950/10 border-blue-500/20 text-slate-500 line-through'
                    : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <input
                  type="checkbox"
                  checked={homeChecked.includes(item.id)}
                  onChange={() => {}}
                  className="w-4.5 h-4.5 accent-blue-500 cursor-pointer mt-0.5"
                />
                <span className="text-xs font-semibold leading-relaxed">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Family Safety Advice */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-extrabold text-teal-400 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <Users className="w-5 h-5" />
            Family Safety Strategy
          </h3>

          <div className="flex flex-col gap-3">
            {data!.familySafety.map((advice, idx) => (
              <div
                key={idx}
                onClick={() => handleFamilyToggle(idx)}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  familyChecked.includes(idx)
                    ? 'bg-teal-950/10 border-teal-500/20 text-slate-500 line-through'
                    : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <input
                  type="checkbox"
                  checked={familyChecked.includes(idx)}
                  onChange={() => {}}
                  className="w-4.5 h-4.5 accent-teal-500 cursor-pointer mt-0.5"
                />
                <span className="text-xs font-semibold leading-relaxed">{advice}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
