'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile } from '@/lib/storage';
import { api } from '@/lib/api';
import { AIResponseJSON, ChecklistItem } from '@/lib/mock-data';
import { useLanguage } from '@/components/language-provider';
import {
  Calendar,
  CloudLightning,
  CheckCircle,
  Copy,
  Printer,
  ListTodo,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function PreparednessPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [data, setData] = useState<AIResponseJSON | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'before' | 'during' | 'after'>('all');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const activeProfile = storage.getProfile();
      setProfile(activeProfile);
      
      const city = activeProfile?.city || 'Mumbai';
      const result = await api.getWeatherAndRisk({ city }, activeProfile);
      setData(result);

      const saved = storage.getPreparedness();
      setCheckedItems(saved.completedItems || []);
      setLoading(false);
    }
    loadData();
  }, []);

  const handleToggle = (id: string) => {
    let updated: string[];
    if (checkedItems.includes(id)) {
      updated = checkedItems.filter(item => item !== id);
    } else {
      updated = [...checkedItems, id];
    }
    setCheckedItems(updated);
    storage.savePreparedness({ completedItems: updated });

    // Check if a category is fully complete to launch confetti
    const totalCount = 
      (data?.preparednessPlan.beforeRain.length || 0) + 
      (data?.preparednessPlan.duringRain.length || 0) + 
      (data?.preparednessPlan.afterRain.length || 0);

    if (updated.length === totalCount && totalCount > 0) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 }
      });
    }
  };

  const getProgressPct = () => {
    if (!data) return 0;
    const total = 
      (data.preparednessPlan.beforeRain.length || 0) +
      (data.preparednessPlan.duringRain.length || 0) +
      (data.preparednessPlan.afterRain.length || 0);
    return total > 0 ? Math.round((checkedItems.length / total) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-white/5 rounded-lg w-1/4" />
        <div className="h-40 bg-white/5 rounded-xl" />
        <div className="space-y-4">
          <div className="h-12 bg-white/5 rounded-lg" />
          <div className="h-12 bg-white/5 rounded-lg" />
          <div className="h-12 bg-white/5 rounded-lg" />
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
          Setup your profile details first so the AI can generate custom emergency task checklists tailored to your residency and vehicle choices.
        </p>
        <a href="/dashboard/profile" className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 font-bold hover:bg-blue-500">
          Setup Profile
        </a>
      </div>
    );
  }

  const { beforeRain, duringRain, afterRain } = data!.preparednessPlan;
  const progressPct = getProgressPct();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
            <ListTodo className="w-8 h-8 text-blue-500" />
            Personal Preparedness Checklist
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Check off actions to keep your family and property safe during heavy rains in {profile.city}.
          </p>
        </div>
        
        {/* Progress Display */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-500 uppercase font-bold">Progress</span>
            <p className="text-lg font-black text-blue-400">{progressPct}% Complete</p>
          </div>
          <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="flex gap-2 bg-slate-900/30 p-1.5 border border-white/5 rounded-xl w-fit">
        {[
          { id: 'all', label: 'All Tasks' },
          { id: 'before', label: 'Before Rain' },
          { id: 'during', label: 'During Rain' },
          { id: 'after', label: 'After Rain' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Checklist Sections */}
      <div className="space-y-6">
        {/* Before Rains */}
        {(filter === 'all' || filter === 'before') && (
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-4">
            <h3 className="text-base font-extrabold text-blue-400 flex items-center gap-2 border-b border-white/5 pb-2.5">
              <Calendar className="w-5 h-5" />
              Before the Heavy Rains Arrive
            </h3>
            <div className="flex flex-col gap-3">
              {beforeRain.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleToggle(item.id)}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                    checkedItems.includes(item.id)
                      ? 'bg-blue-950/10 border-blue-500/20 text-slate-500 line-through'
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checkedItems.includes(item.id)}
                    onChange={() => {}} // toggled by outer div
                    className="w-5 h-5 accent-blue-500 cursor-pointer mt-0.5"
                  />
                  <div>
                    <p className="text-xs font-semibold leading-normal">{item.text}</p>
                    <span className={`inline-block text-[9px] uppercase tracking-wider font-extrabold mt-1 px-1.5 py-0.5 rounded ${
                      item.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      item.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {item.priority} Priority
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* During Rains */}
        {(filter === 'all' || filter === 'during') && (
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-4">
            <h3 className="text-base font-extrabold text-amber-400 flex items-center gap-2 border-b border-white/5 pb-2.5">
              <CloudLightning className="w-5 h-5 animate-pulse" />
              During the Precipitation
            </h3>
            <div className="flex flex-col gap-3">
              {duringRain.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleToggle(item.id)}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                    checkedItems.includes(item.id)
                      ? 'bg-amber-950/10 border-amber-500/20 text-slate-500 line-through'
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checkedItems.includes(item.id)}
                    onChange={() => {}}
                    className="w-5 h-5 accent-amber-500 cursor-pointer mt-0.5"
                  />
                  <div>
                    <p className="text-xs font-semibold leading-normal">{item.text}</p>
                    <span className={`inline-block text-[9px] uppercase tracking-wider font-extrabold mt-1 px-1.5 py-0.5 rounded ${
                      item.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      item.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {item.priority} Priority
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* After Rains */}
        {(filter === 'all' || filter === 'after') && (
          <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-4">
            <h3 className="text-base font-extrabold text-emerald-400 flex items-center gap-2 border-b border-white/5 pb-2.5">
              <CheckCircle className="w-5 h-5" />
              After the Storm Clears
            </h3>
            <div className="flex flex-col gap-3">
              {afterRain.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleToggle(item.id)}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                    checkedItems.includes(item.id)
                      ? 'bg-emerald-950/10 border-emerald-500/20 text-slate-500 line-through'
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checkedItems.includes(item.id)}
                    onChange={() => {}}
                    className="w-5 h-5 accent-emerald-500 cursor-pointer mt-0.5"
                  />
                  <div>
                    <p className="text-xs font-semibold leading-normal">{item.text}</p>
                    <span className={`inline-block text-[9px] uppercase tracking-wider font-extrabold mt-1 px-1.5 py-0.5 rounded ${
                      item.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      item.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {item.priority} Priority
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
