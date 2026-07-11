'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile, TravelAdvisorLog } from '@/lib/storage';
import { useLanguage } from '@/components/language-provider';
import {
  History,
  Search,
  Trash2,
  Copy,
  AlertTriangle,
  RotateCcw,
  Compass,
  FileText
} from 'lucide-react';

export default function HistoryPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [travelLogs, setTravelLogs] = useState<TravelAdvisorLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setProfile(storage.getProfile());
    loadHistory();
  }, []);

  const loadHistory = () => {
    setTravelLogs(storage.getTravelHistory());
  };

  const handleDelete = (id: string) => {
    storage.deleteTravelLog(id);
    loadHistory();
  };

  const handleResetAll = () => {
    if (confirm('Are you sure you want to clear all MonsoonShield safety configurations? This will delete your profile, checklists, and travel history.')) {
      storage.clearAll();
      localStorage.removeItem('ms_home_inspection_state');
      localStorage.removeItem('ms_family_planner_state');
      setProfile(null);
      setTravelLogs([]);
      alert('Application storage reset successfully.');
      window.location.href = '/';
    }
  };

  const getFilteredLogs = () => {
    return travelLogs.filter(log => {
      const search = searchQuery.toLowerCase();
      return (
        log.source.toLowerCase().includes(search) ||
        log.destination.toLowerCase().includes(search) ||
        log.advice.toLowerCase().includes(search)
      );
    });
  };

  const filteredLogs = getFilteredLogs();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
            <History className="w-8 h-8 text-blue-500" />
            User History & Saved Reports
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Search, export, duplicate, or delete previous travel warning logs, emergency checklists, and reports.
          </p>
        </div>

        <button
          onClick={handleResetAll}
          className="px-4 py-2.5 rounded-lg border border-red-500/25 bg-red-950/15 hover:bg-red-950/40 text-rose-400 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Application Data</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by source, destination, or advice keywords..."
          className="w-full pl-10 pr-4 py-3 bg-slate-900/40 border border-white/10 rounded-xl text-xs text-white focus:border-blue-500 outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Profile Summary Card */}
        {profile ? (
          <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-3.5">
            <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2 border-b border-white/5 pb-2.5">
              <FileText className="w-4.5 h-4.5 text-blue-400" />
              Active Profile Report Configuration
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-slate-400">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">NAME</span>
                <span className="text-slate-200 font-bold">{profile.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">TARGET CITY</span>
                <span className="text-slate-200 font-bold">{profile.city}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">FAMILY SIZE</span>
                <span className="text-slate-200 font-bold">{profile.familySize} Members</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">VEHICLE TYPE</span>
                <span className="text-slate-200 font-bold uppercase">{profile.vehicleType}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-white/5 bg-slate-900/20 text-xs text-slate-500 font-semibold text-center">
            No profile configurations found.
          </div>
        )}

        {/* Travel logs search results */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-teal-400" />
            Travel Advisory Records ({filteredLogs.length})
          </h3>

          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 relative group flex flex-col sm:flex-row justify-between sm:items-center gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-200">{log.source}</span>
                  <span className="text-slate-500">→</span>
                  <span className="font-extrabold text-slate-200">{log.destination}</span>
                  <span className={`ml-2 px-2 py-0.5 rounded text-[9px] uppercase font-extrabold border ${
                    log.riskLevel === 'Avoid' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                    log.riskLevel === 'Delay' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {log.riskLevel}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-semibold">
                  Time: {log.travelTime} • Transport: {log.vehicle} • Query: {new Date(log.timestamp).toLocaleString()}
                </p>
                <p className="text-xs mt-1.5 text-slate-400 leading-relaxed font-semibold">
                  {log.advice}
                </p>
              </div>
              
              <button
                onClick={() => handleDelete(log.id)}
                className="p-2 text-slate-500 hover:text-rose-400 hover:bg-white/5 rounded-lg shrink-0 transition-all cursor-pointer self-end sm:self-center"
                title="Remove entry"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </div>
          ))}

          {filteredLogs.length === 0 && (
            <div className="p-12 border border-dashed border-white/10 rounded-2xl text-center text-slate-500 text-xs font-semibold">
              No matching travel warning logs found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
