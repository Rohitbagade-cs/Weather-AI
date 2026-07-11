'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile, TravelAdvisorLog } from '@/lib/storage';
import { api } from '@/lib/api';
import { useLanguage } from '@/components/language-provider';
import {
  Compass,
  AlertTriangle,
  MapPin,
  Clock,
  Car,
  ChevronRight,
  ShieldCheck,
  History,
  Trash2
} from 'lucide-react';

export default function TravelAdvisorPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [travelHistory, setTravelHistory] = useState<TravelAdvisorLog[]>([]);

  // Form states
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [travelTime, setTravelTime] = useState('02:00 PM');
  const [vehicle, setVehicle] = useState('car');

  // Result state
  const [result, setResult] = useState<{
    riskLevel: 'Go' | 'Delay' | 'Avoid';
    reasoning: string;
    alternateRoutes: string[];
    alternateTimings: string;
  } | null>(null);

  useEffect(() => {
    const activeProfile = storage.getProfile();
    setProfile(activeProfile);
    if (activeProfile) {
      setVehicle(activeProfile.vehicleType || 'car');
    }
    loadHistory();
  }, []);

  const loadHistory = () => {
    setTravelHistory(storage.getTravelHistory());
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !destination) return;

    setLoading(true);
    setResult(null);

    try {
      const advice = await api.getTravelAdvice(source, destination, travelTime, vehicle, profile);
      setResult(advice);

      // Save to history log
      storage.addTravelLog({
        source,
        destination,
        travelTime,
        vehicle,
        riskLevel: advice.riskLevel,
        advice: advice.reasoning,
        routeDetails: advice.alternateRoutes.join(', ')
      });
      
      loadHistory();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = (id: string) => {
    storage.deleteTravelLog(id);
    loadHistory();
  };

  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 text-center max-w-xl mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-blue-400 mx-auto animate-bounce" />
        <h2 className="text-xl font-bold text-slate-200">Safety Profile Required</h2>
        <p className="text-sm text-slate-400">
          Set up your location and primary vehicle type in your profile to run accurate flood risk travel planning.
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
          <Compass className="w-8 h-8 text-blue-500" />
          AI Travel Advisor
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Calculate commuter warnings, waterlogging hot spots, and traffic levels along your routes during precipitation cycles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Search Panel */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md h-fit space-y-4">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5">
            Plan Journey
          </h3>

          <form onSubmit={handleSearch} className="space-y-3.5">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Source Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Bandra West"
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Destination</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-blue-400" />
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Bandra Kurla Complex (BKC)"
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Travel Time</label>
                <div className="relative">
                  <Clock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={travelTime}
                    onChange={(e) => setTravelTime(e.target.value)}
                    placeholder="e.g. 05:00 PM"
                    className="w-full pl-8 pr-2 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Vehicle</label>
                <div className="relative">
                  <Car className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <select
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    className="w-full pl-8 pr-2 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
                  >
                    <option value="car">Car / Cab</option>
                    <option value="bike">Bike</option>
                    <option value="public">Transit</option>
                    <option value="walking">Walking</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/20 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Analyzing routes...' : 'Analyze Travel Risk'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Result panel */}
        <div className="md:col-span-2 space-y-4">
          {result ? (
            <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md space-y-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold">
                  AI Assessment
                </h3>
                {/* Risk Level Badge */}
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                  result.riskLevel === 'Avoid' ? 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse' :
                  result.riskLevel === 'Delay' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                  'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                }`}>
                  Status: {result.riskLevel}
                </span>
              </div>

              {/* Warnings details */}
              <div className="space-y-4 text-slate-300 text-xs">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-400">Hazard Overview:</h4>
                  <p className="leading-relaxed font-semibold">{result.reasoning}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <h4 className="font-bold text-slate-400">Alternate Safe Pathways:</h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-400 font-semibold">
                    {result.alternateRoutes.map((route, idx) => (
                      <li key={idx}>{route}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-blue-950/10 border border-blue-500/10 text-blue-300 font-bold flex items-start gap-2 mt-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold uppercase tracking-wider text-[9px] text-blue-400">AI Suggested Schedule</h5>
                    <p className="mt-0.5 leading-relaxed">{result.alternateTimings}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-2xl border border-dashed border-white/10 bg-slate-900/10 text-center text-slate-500 text-xs font-semibold flex flex-col items-center justify-center h-full min-h-[250px] gap-2">
              <Compass className="w-10 h-10 text-slate-600 animate-spin" style={{ animationDuration: '6s' }} />
              <p>Enter your locations to compute storm risk indices and map traffic blockages.</p>
            </div>
          )}
        </div>
      </div>

      {/* Travel log history */}
      {travelHistory.length > 0 && (
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5 mb-4 flex items-center gap-1.5">
            <History className="w-4 h-4 text-blue-500" />
            Previous Travel Queries
          </h3>
          <div className="flex flex-col gap-3">
            {travelHistory.map((log) => (
              <div key={log.id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 relative group flex flex-col sm:flex-row justify-between sm:items-center gap-3">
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
                    Time: {log.travelTime} • Vehicle: {log.vehicle} • {new Date(log.timestamp).toLocaleDateString()}
                  </p>
                  <p className="text-xs mt-1 text-slate-400 font-semibold leading-relaxed">
                    {log.advice}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteLog(log.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-white/5 rounded-lg shrink-0 transition-all cursor-pointer self-end sm:self-center"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
