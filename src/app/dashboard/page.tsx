'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { storage, UserProfile } from '@/lib/storage';
import { api } from '@/lib/api';
import { AIResponseJSON } from '@/lib/mock-data';
import { useLanguage } from '@/components/language-provider';
import {
  Thermometer,
  CloudRain,
  Wind,
  Droplets,
  Zap,
  Eye,
  Sun,
  ShieldCheck,
  AlertTriangle,
  Download,
  Copy,
  Printer,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { WeatherBg } from '@/components/weather-bg';

export default function DashboardPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [data, setData] = useState<AIResponseJSON | null>(null);
  const [loading, setLoading] = useState(true);
  const [prepProgress, setPrepProgress] = useState({ score: 0, total: 10, completed: 0 });

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      const activeProfile = storage.getProfile();
      setProfile(activeProfile);

      // Fetch AI report based on profile city
      const city = activeProfile?.city || 'Mumbai';
      const result = await api.getWeatherAndRisk({ city }, activeProfile);
      setData(result);

      // Compute Preparedness Score
      const planState = storage.getPreparedness();
      const kitState = storage.getEmergencyKit();
      
      const totalChecks = 
        (result.preparednessPlan.beforeRain.length || 5) + 
        (result.preparednessPlan.duringRain.length || 4) +
        (result.emergencyKit.length || 8) + 
        (result.homeInspection.length || 5);
        
      const completedChecks = 
        planState.completedItems.length + 
        kitState.purchasedItems.length;

      const pct = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;
      setPrepProgress({
        score: pct,
        total: totalChecks,
        completed: completedChecks
      });
      setLoading(false);
    }
    loadDashboardData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyChecklist = () => {
    if (!data) return;
    const txt = `
MONSOONSHIELD AI - PREPAREDNESS SUMMARY FOR ${profile?.city || 'CITIZEN'}
Risk Level: ${data.riskAssessment.riskLevel} (Score: ${data.riskAssessment.riskScore}/100)
Weather: ${data.weather.temp}°C, ${data.weather.condition}

CRITICAL TASKS:
${data.preparednessPlan.beforeRain.slice(0, 3).map(item => `[ ] Before Rain: ${item.text}`).join('\n')}
${data.preparednessPlan.duringRain.slice(0, 3).map(item => `[ ] During Rain: ${item.text}`).join('\n')}

EMERGENCY KIT ESSENTIALS:
${data.emergencyKit.slice(0, 4).map(item => `[ ] ${item.name} (${item.category})`).join('\n')}

Emergency Helpline: ${data.emergencyContacts.slice(0, 3).map(c => `${c.name}: ${c.phone}`).join(', ')}
    `;
    navigator.clipboard.writeText(txt.trim());
    alert('Summary report copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-white/5 rounded-lg w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 bg-white/5 rounded-2xl" />
          <div className="h-64 bg-white/5 rounded-2xl" />
          <div className="h-64 bg-white/5 rounded-2xl" />
        </div>
        <div className="h-80 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  // Profile setup banner
  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 backdrop-blur-md text-center max-w-2xl mx-auto my-12 space-y-6">
        <AlertTriangle className="w-16 h-16 text-blue-400 mx-auto animate-bounce" />
        <h2 className="text-2xl font-display font-extrabold text-slate-200">
          Setup Your Safety Profile
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Welcome to MonsoonShield AI. To view your localized weather threats, run travel checks, generate custom emergency checksheets, and print medical reports, we need to configure your household profile.
        </p>
        <Link
          href="/dashboard/profile"
          className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 hover:shadow-xl hover:shadow-blue-500/20 transition-all text-sm font-bold text-white cursor-pointer"
        >
          <span>Complete Profile Setup</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const weather = data!.weather;
  const risk = data!.riskAssessment;

  return (
    <div className="space-y-6 pb-12">
      {/* Background weather renderer linked to threat assessment */}
      <WeatherBg riskLevel={risk.riskLevel} rainProbability={weather.rainProbability} />

      {/* Header and exports */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
        <div>
          <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            {profile.city} Command Center
          </h2>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">
            Real-time Threat & Safety Assessment Dashboard
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopyChecklist}
            className="px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Brief</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Active Alerts banner */}
      {data!.alerts.length > 0 && (
        <div className="p-4 rounded-xl border border-red-500/20 bg-red-950/30 text-rose-300 flex items-start gap-3 relative z-10 animate-warning-pulse">
          <AlertTriangle className="w-5.5 h-5.5 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <h4 className="font-extrabold uppercase tracking-wide">Severe Weather Warning</h4>
            <ul className="list-disc list-inside mt-1 space-y-1 text-xs text-rose-300/90 font-medium">
              {data!.alerts.map((alert, idx) => (
                <li key={idx}>{alert}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Widgets row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        {/* Real-time Weather widget */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5">
            Atmospheric Metrics
          </h3>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <CloudRain className="w-10 h-10 text-blue-400" />
              <div>
                <span className="text-3xl font-extrabold text-white">{weather.temp}°C</span>
                <p className="text-xs text-slate-400 font-semibold">{weather.condition}</p>
              </div>
            </div>
            <div className="text-right text-xs text-slate-500 font-bold">
              Min: {weather.tempMin}°C • Max: {weather.tempMax}°C
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4.5 text-slate-300 pt-2 text-xs">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <div>
                <p className="text-[10px] text-slate-500 font-bold">HUMIDITY</p>
                <p className="font-bold">{weather.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
              <Wind className="w-4 h-4 text-blue-400" />
              <div>
                <p className="text-[10px] text-slate-500 font-bold">WIND</p>
                <p className="font-bold">{weather.windSpeed} km/h</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
              <Zap className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-[10px] text-slate-500 font-bold">LIGHTNING</p>
                <p className="font-bold">{weather.lightningChance}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
              <Eye className="w-4 h-4 text-teal-400" />
              <div>
                <p className="text-[10px] text-slate-500 font-bold">VISIBILITY</p>
                <p className="font-bold">{weather.visibility} km</p>
              </div>
            </div>
          </div>
        </div>

        {/* Risk Dial Dial */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md flex flex-col items-center justify-between text-center">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5 w-full">
            AI Risk Score
          </h3>
          <div className="relative w-36 h-36 flex items-center justify-center my-3">
            {/* SVG Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-white/5 fill-transparent"
                strokeWidth="8"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                className={`fill-transparent transition-all duration-1000 ${
                  risk.riskLevel === 'Extreme' ? 'stroke-rose-500' :
                  risk.riskLevel === 'High' ? 'stroke-orange-500' :
                  risk.riskLevel === 'Moderate' ? 'stroke-amber-500' : 'stroke-emerald-500'
                }`}
                strokeWidth="8"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * risk.riskScore) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-white">{risk.riskScore}</span>
              <span className={`text-[10px] uppercase font-extrabold tracking-wider ${
                risk.riskLevel === 'Extreme' ? 'text-rose-400' :
                risk.riskLevel === 'High' ? 'text-orange-400' :
                risk.riskLevel === 'Moderate' ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                {risk.riskLevel}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-normal px-2 font-medium">
            {risk.headline}
          </p>
        </div>

        {/* Preparedness Score Widget */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md flex flex-col items-center justify-between text-center">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5 w-full">
            My Preparedness Score
          </h3>
          <div className="relative w-36 h-36 flex items-center justify-center my-3">
            {/* SVG Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-white/5 fill-transparent"
                strokeWidth="8"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-blue-500 fill-transparent transition-all duration-1000"
                strokeWidth="8"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * prepProgress.score) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-white">{prepProgress.score}%</span>
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-blue-400">
                {prepProgress.completed}/{prepProgress.total} Saved
              </span>
            </div>
          </div>
          <Link
            href="/dashboard/preparedness"
            className="text-xs text-blue-400 hover:text-blue-300 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>Complete Checklist</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Widgets row 2: AI Summarized report */}
      <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4 relative z-10">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
          <ShieldCheck className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-bold text-slate-200">
            Daily AI Safety Briefing
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-300">
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
            <h4 className="font-bold text-blue-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <span>Morning Briefing</span>
            </h4>
            <p className="leading-relaxed text-xs font-medium text-slate-400">{data!.dailySummary.morning}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
            <h4 className="font-bold text-teal-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <span>Evening Outlook</span>
            </h4>
            <p className="leading-relaxed text-xs font-medium text-slate-400">{data!.dailySummary.evening}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
            <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <span>Tomorrow Forecast</span>
            </h4>
            <p className="leading-relaxed text-xs font-medium text-slate-400">{data!.dailySummary.tomorrow}</p>
          </div>
        </div>
      </div>

      {/* Widgets row 3: Charts & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        {/* Rain Forecast Chart (SVG implementation for hydration safety) */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4 md:col-span-2">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5 flex items-center justify-between">
            <span>24h Rain & Risk Projection</span>
            <span className="text-slate-600 text-xs font-bold inline-flex items-center gap-1 font-sans">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500" /> Hourly Trends
            </span>
          </h3>

          <div className="relative w-full h-48 pt-2">
            {/* SVG line graph */}
            <svg className="w-full h-full" viewBox="0 0 500 150">
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" className="stroke-white/5" strokeDasharray="3" />
              <line x1="0" y1="75" x2="500" y2="75" className="stroke-white/5" strokeDasharray="3" />
              <line x1="0" y1="120" x2="500" y2="120" className="stroke-white/5" strokeDasharray="3" />

              {/* Rain Chance Line (Blue) */}
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={risk.chartsData.map((d, i) => `${(i * 500) / (risk.chartsData.length - 1)},${140 - d.rainChance}`).join(' ')}
              />

              {/* Threat Index Line (Red) */}
              <polyline
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="4"
                points={risk.chartsData.map((d, i) => `${(i * 500) / (risk.chartsData.length - 1)},${140 - d.risk}`).join(' ')}
              />

              {/* Value Markers */}
              {risk.chartsData.map((d, i) => {
                const x = (i * 500) / (risk.chartsData.length - 1);
                const yRain = 140 - d.rainChance;
                return (
                  <g key={i}>
                    <circle cx={x} cy={yRain} r="4.5" className="fill-blue-500 stroke-slate-900" strokeWidth="1.5" />
                    <text x={x} y={yRain - 8} className="fill-blue-400 text-[9px] font-bold text-center" textAnchor="middle">
                      {d.rainChance}%
                    </text>
                  </g>
                );
              })}
            </svg>
            
            {/* Legend and labels */}
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold px-1.5 pt-2">
              {risk.chartsData.map((d, i) => (
                <span key={i}>{d.time}</span>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-6 text-xs text-slate-400 font-semibold pt-1 border-t border-white/5">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 bg-blue-500 rounded" />
              <span>Rain Probability</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 border-t border-dashed border-rose-500" />
              <span>Severe Risk Index</span>
            </div>
          </div>
        </div>

        {/* Quick Safety Tips */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2.5">
            Offline Survival Tips
          </h3>
          <div className="flex flex-col gap-3 max-h-52 overflow-y-auto pr-1">
            {data!.tips.map((tip, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 leading-normal font-semibold hover:text-slate-300 hover:bg-white/10 transition-all">
                {tip}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
