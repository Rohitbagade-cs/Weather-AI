'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/language-provider';
import { WeatherBg } from '@/components/weather-bg';
import {
  ShieldAlert,
  ClipboardCheck,
  Compass,
  MapPin,
  MessageSquare,
  Users,
  Award,
  CloudLightning,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function LandingPage() {
  const { t, language } = useLanguage();

  const features = [
    {
      icon: ClipboardCheck,
      color: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
      title: 'AI Preparedness Plan',
      desc: 'Get highly personalized, context-aware checklist recommendations (Before, During, and After rain) adapted to your residence type.'
    },
    {
      icon: Compass,
      color: 'text-teal-400 border-teal-500/20 bg-teal-500/5',
      title: 'AI Travel Advisor',
      desc: 'Check routes before you step out. Get risk levels (Go/Delay/Avoid), alternate safe pathways, and timing guidance based on precipitation.'
    },
    {
      icon: MapPin,
      color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
      title: 'Flood Risk Map',
      desc: 'Interactive map identifying flood-prone zones, hospitals, sandbag depots, animal care points, and safe municipal relief centers.'
    },
    {
      icon: MessageSquare,
      color: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
      title: 'Multilingual AI Chat',
      desc: 'Conversational assistant with voice capability. Instantly translates alerts and helps answer offline emergency planning questions.'
    },
    {
      icon: ShieldAlert,
      color: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
      title: 'SOS Emergency Board',
      desc: 'One-click contacts for National response, NDRF, local electricity boards, police helplines, municipal cells, and animal shelter rescuers.'
    },
    {
      icon: Users,
      color: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
      title: 'Community Help Hub',
      desc: 'A decentralized board where neighbors request help, offer dry meals or medicines, share generators, and sign up as local rescue volunteers.'
    }
  ];

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-slate-950 text-white font-sans">
      {/* Dynamic Rain Background */}
      <WeatherBg riskLevel="Moderate" />

      {/* Glassy Overlay Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.1),rgba(2,6,23,0.9))] z-0 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 px-4 md:px-8 py-5 flex items-center justify-between border-b border-white/5 bg-slate-950/20 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <CloudLightning className="w-8 h-8 text-blue-400 fill-blue-500/10 animate-bounce" />
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            MonsoonShield AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm font-semibold hover:text-blue-400 transition-colors hidden sm:block"
          >
            {t('viewDashboard')}
          </Link>
          <Link
            href="/dashboard/profile"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/25 transition-all text-sm font-bold flex items-center gap-1"
          >
            <span>{t('startPreparing')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 md:px-8 py-16 text-center max-w-5xl mx-auto">
        {/* Top Feature Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-bold uppercase tracking-wider mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>GenAI Emergency Response Engine</span>
        </div>

        {/* Hero Title */}
        <h1 className="font-display font-extrabold text-4xl sm:text-6xl md:text-7xl leading-tight sm:leading-none tracking-tight mb-6">
          <span className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
            {t('heroTitle').split('Before')[0]}
          </span>
          <br className="hidden md:block" />
          <span className="bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
            Before the Rain Arrives
          </span>
        </h1>

        {/* Hero Sub */}
        <p className="text-slate-400 text-base sm:text-lg md:text-xl max-w-3xl mb-10 leading-relaxed font-medium">
          {t('heroSub')}
        </p>

        {/* Hero Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mb-20">
          <Link
            href="/dashboard/profile"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-xl hover:shadow-blue-500/30 text-white font-extrabold tracking-wide transition-all flex items-center justify-center gap-2 text-base group"
          >
            <span>{t('startPreparing')}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-200 font-extrabold transition-all text-base flex items-center justify-center"
          >
            {t('viewDashboard')}
          </Link>
        </div>

        {/* Emergency stats cards */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mb-20 max-w-4xl">
          {[
            { metric: '98%', label: 'Risk Accuracy Rating' },
            { metric: '10k+', label: 'Families Safe Guarded' },
            { metric: '8 Languages', label: 'Real-time Translation' },
            { metric: '< 2 Sec', label: 'SOS Alert Dispatch' }
          ].map((stat, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-white/5 bg-slate-900/40 backdrop-blur-md text-center"
            >
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-blue-400 mb-1">
                {stat.metric}
              </h3>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                {stat.label}
              </p>
            </div>
          ))}
        </section>

        {/* Feature Cards Grid */}
        <section className="w-full text-left">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-center mb-10 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Explore Preparedness Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md hover:border-blue-500/30 hover:bg-slate-900/60 transition-all duration-300 group"
                >
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${feat.color}`}>
                    <Icon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-200 mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed font-medium">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-white/5 bg-slate-950/40 backdrop-blur-sm text-center py-6 text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 MonsoonShield AI. Built with Next.js & Google Gemini. Vercel Ready.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Citizen Helpdesk</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
