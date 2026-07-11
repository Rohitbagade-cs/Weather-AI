'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile } from '@/lib/storage';
import { useLanguage } from '@/components/language-provider';
import {
  PhoneCall,
  Copy,
  CheckCircle,
  AlertOctagon,
  Building,
  Heart,
  Zap,
  Activity,
  Shield,
  ShieldAlert,
  Flame
} from 'lucide-react';

interface EmergencyContact {
  name: string;
  phone: string;
  category: 'General' | 'Disaster' | 'Municipal' | 'Electricity' | 'Animal Support' | 'Medical' | 'Women Support';
  description: string;
  icon: any;
}

export default function SOSPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  useEffect(() => {
    setProfile(storage.getProfile());
  }, []);

  const city = profile?.city || 'Mumbai';

  const sosContacts: EmergencyContact[] = [
    {
      name: 'NDRF Disaster Response',
      phone: '011-23438082',
      category: 'Disaster',
      description: 'National Disaster Response Force for flood rescue, evacuations, and structural collapse emergencies.',
      icon: ShieldAlert
    },
    {
      name: 'Police Control Room',
      phone: '100',
      category: 'General',
      description: 'Local police control services. Dial to report blockages, safety threats, or missing persons.',
      icon: Shield
    },
    {
      name: 'Ambulance Services',
      phone: '102',
      category: 'Medical',
      description: '24/7 Medical emergency transport and paramedic dispatch services.',
      icon: Activity
    },
    {
      name: 'Fire Department Helpdesk',
      phone: '101',
      category: 'General',
      description: 'Dial for fire hazards, electric transformer spark outages, or animal containment assistance.',
      icon: Flame
    },
    {
      name: 'Municipal Corporation Cell',
      phone: '1916',
      category: 'Municipal',
      description: `Stormwater drainage cell for ${city}. Dial to report open manholes, sewer backlogs, or waterlogging.`,
      icon: Building
    },
    {
      name: 'Electricity Spark Control',
      phone: '19121',
      category: 'Electricity',
      description: 'State power board helpline. Dial to report fallen cables, electric shock risks, or request emergency shutdown.',
      icon: Zap
    },
    {
      name: 'Animal Rescue Helpline',
      phone: '9820001111',
      category: 'Animal Support',
      description: 'Rescue and veterinary care for stray animals trapped in rain drains or high water currents.',
      icon: Heart
    },
    {
      name: 'Women & Child Helpline',
      phone: '1091',
      category: 'Women Support',
      description: 'Emergency counseling, shelter, and protective services for children and women during evacuations.',
      icon: Shield
    }
  ];

  const handleCopy = (phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-3xl font-display font-extrabold text-rose-500 flex items-center gap-2">
          <AlertOctagon className="w-8 h-8 text-rose-500 animate-pulse" />
          Emergency SOS Dashboard
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          High-contrast crisis coordination list containing direct telephone lines for key response panels in {city}.
        </p>
      </div>

      {/* Quick alert */}
      <div className="p-4 rounded-xl border border-red-500/20 bg-red-950/20 text-rose-300 text-xs font-semibold leading-normal">
        IMPORTANT: In case of life-threatening events (severe flooding, drowning risks, live electrical wires touching water), dial the National Response center 112 or Police 100 immediately. Keep device battery levels optimized.
      </div>

      {/* Grid of SOS contacts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sosContacts.map((contact, idx) => {
          const Icon = contact.icon;
          const isCopied = copiedPhone === contact.phone;

          return (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-red-500/10 hover:border-red-500/30 bg-red-950/5 hover:bg-red-950/15 backdrop-blur-md transition-all duration-300 flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-200 group-hover:text-white transition-colors">
                        {contact.name}
                      </h3>
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-red-400">
                        {contact.category}
                      </span>
                    </div>
                  </div>

                  <span className="text-xl font-black text-rose-400 tracking-tight">
                    {contact.phone}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-normal font-medium">
                  {contact.description}
                </p>
              </div>

              {/* Call / Copy Actions */}
              <div className="flex gap-2">
                <a
                  href={`tel:${contact.phone}`}
                  className="flex-grow py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-red-600/10"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                <button
                  onClick={() => handleCopy(contact.phone)}
                  className={`px-3 py-2 rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1 text-xs font-bold ${
                    isCopied
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                  title="Copy Phone Number"
                >
                  {isCopied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
