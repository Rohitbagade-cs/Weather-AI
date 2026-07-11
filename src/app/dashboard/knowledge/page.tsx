'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/components/language-provider';
import {
  BookOpen,
  Activity,
  Zap,
  Flame,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Droplets,
  Heart
} from 'lucide-react';

interface KnowledgeCard {
  id: string;
  title: string;
  icon: any;
  color: string;
  summary: string;
  points: string[];
  offlineTip: string;
}

export default function KnowledgeCenterPage() {
  const { t } = useLanguage();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const articles: KnowledgeCard[] = [
    {
      id: 'k_flood',
      title: 'Flood Safety Actions',
      icon: AlertTriangle,
      color: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
      summary: 'Critical steps during rising street level waters or flash flood storm threats.',
      points: [
        'Never walk, swim, or drive through flooded waters. Even 6 inches of water can knock you down.',
        'If water levels rise inside your house, move to higher stories or roofs immediately. Do not hide in attics.',
        'Keep electrical main switches turned off if your ground level is waterlogged.',
        'Avoid contact with muddy floodwater; it may contain sewer overflow, pesticides, or active bacteria.'
      ],
      offlineTip: 'If trapped on a roof, signal rescue choppers using bright colors or high-pitched whistle rings.'
    },
    {
      id: 'k_lightning',
      title: 'Lightning & Surge Protection',
      icon: Zap,
      color: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
      summary: 'Safeguard your devices and lives during active thunder and cloud burst storms.',
      points: [
        'Unplug routers, smart TVs, and refrigerators during heavy thunder. Surge protectors are not 100% immune.',
        'Remember the 30-30 rule: If you hear thunder within 30 seconds of lightning, stay indoors. Wait 30 minutes after last strike before heading out.',
        'Avoid showering, bathing, or using washing machines during storms. Water pipes conduct electric charges.',
        'If caught in an open field, crouch low on the balls of your feet with heels touching. Do not lie flat.'
      ],
      offlineTip: 'Avoid standing under tall trees or metal poles during active cloud-to-ground discharges.'
    },
    {
      id: 'k_cyclone',
      title: 'Cyclone & Wind Safety',
      icon: Flame,
      color: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
      summary: 'Prepare for wind speeds exceeding 80 km/h and weak wall vulnerabilities.',
      points: [
        'Tape window panes diagonally to prevent glass shards from flying if window seals give way.',
        'Verify structural trees close to balcony railings are trimmed ahead of storm seasons.',
        'Secure or bring inside all items from gardens, rooftops, and balconies (pots, clothesline wires).',
        'Store critical battery backup reserves. Secure loose corrugated roof sheets with bricks/sandbags.'
      ],
      offlineTip: 'Stay in the center-most room of your house away from external windows during peak cyclone velocity.'
    },
    {
      id: 'k_firstaid',
      title: 'Emergency First Aid',
      icon: Activity,
      color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
      summary: 'Treating minor injuries, hypothermia, or cuts using basic first aid packs.',
      points: [
        'Clean all scrapes or cuts with sterile water and apply antibiotic ointment immediately. Open wounds catch water pathogens quickly.',
        'For sprains, follow the RICE protocol: Rest, Ice, Compression, Elevation.',
        'To treat mild hypothermia: Wrap the victim in warm, dry blankets and provide warm sugary fluids.',
        'Keep rehydration salts (ORS) ready to combat diarrhea or dehydration caused by contaminated water ingestion.'
      ],
      offlineTip: 'Verify expiry dates of antiseptic sprays and band-aid dressings in your kit every 3 months.'
    },
    {
      id: 'k_water',
      title: 'Water Purification',
      icon: Droplets,
      color: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
      summary: 'Eliminating waterborne cholera, typhoid, and rotavirus risks from municipal sources.',
      points: [
        'Boil water at a rolling boil for a minimum of 1 full minute to destroy pathogens.',
        'If boiling is impossible, add 8 drops of unscented household liquid chlorine bleach per gallon of water and wait 30 minutes.',
        'Use water purification tablets containing sodium dichloroisocyanurate (NaDCC) according to pack instructions.',
        'Filter muddy water through clean cloth layers before boiling or disinfecting to remove silt.'
      ],
      offlineTip: 'Always store purified water in thoroughly sanitized glass or high-grade food-safe plastic containers.'
    },
    {
      id: 'k_outage',
      title: 'Power Outage Survival',
      icon: Heart,
      color: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
      summary: 'Keep devices alive, preserve food, and illuminate dark rooms safely.',
      points: [
        'Keep refrigerator and freezer doors closed. A closed fridge keeps food cold for 4 hours, a freezer for 48 hours.',
        'Put smartphones on "Battery Saver" mode, turn off location tracking and close background apps.',
        'Use battery LED lanterns instead of candles to eliminate fire hazards from wind drafts.',
        'Verify emergency power banks are charged at 100% capacity ahead of storm notifications.'
      ],
      offlineTip: 'Stock dry ready-to-eat snacks (biscuits, dates, nuts) that require zero heat or refrigeration.'
    }
  ];

  const toggleExpand = (id: string) => {
    setExpandedCard(prev => (prev === id ? null : id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
          <BookOpen className="w-8 h-8 text-blue-500" />
          Disaster Knowledge Center
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Explore offline survival tips, first aid protocols, and water sanitation tricks to handle long-running monsoon hazards.
        </p>
      </div>

      {/* Grid of Articles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {articles.map((art) => {
          const Icon = art.icon;
          const isExpanded = expandedCard === art.id;

          return (
            <div
              key={art.id}
              onClick={() => toggleExpand(art.id)}
              className="p-5 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md hover:bg-slate-900/50 hover:border-blue-500/20 transition-all duration-300 cursor-pointer h-fit space-y-3"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${art.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-200">
                    {art.title}
                  </h3>
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                {art.summary}
              </p>

              {isExpanded && (
                <div className="pt-3.5 border-t border-white/5 space-y-3.5 animate-fadeIn">
                  <ul className="list-disc list-inside space-y-2 text-[11px] text-slate-300 font-semibold leading-relaxed">
                    {art.points.map((pt, i) => (
                      <li key={i} className="pl-1 text-slate-300">{pt}</li>
                    ))}
                  </ul>

                  <div className="p-3 rounded-lg bg-blue-950/15 border border-blue-500/10 text-blue-300 font-bold flex items-start gap-1.5 mt-2">
                    <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-bold uppercase tracking-wider text-[8px] text-blue-400">Offline Survival Tip</h5>
                      <p className="mt-0.5 leading-normal text-[10px] font-semibold">{art.offlineTip}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
