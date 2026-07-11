'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './language-provider';
import {
  LayoutDashboard,
  UserCog,
  ClipboardCheck,
  ShoppingBag,
  Compass,
  MapPin,
  MessageSquare,
  PhoneCall,
  Home,
  Users,
  BookOpen,
  History,
  ShieldAlert
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { href: '/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { href: '/dashboard/profile', label: t('navProfile'), icon: UserCog },
    { href: '/dashboard/preparedness', label: t('navPreparedness'), icon: ClipboardCheck },
    { href: '/dashboard/emergency-kit', label: t('navKit'), icon: ShoppingBag },
    { href: '/dashboard/travel', label: t('navTravel'), icon: Compass },
    { href: '/dashboard/map', label: t('navMap'), icon: MapPin },
    { href: '/dashboard/chat', label: t('navChat'), icon: MessageSquare },
    { href: '/dashboard/sos', label: t('navSOS'), icon: PhoneCall, alert: true },
    { href: '/dashboard/safety-planner', label: t('navSafety'), icon: Home },
    { href: '/dashboard/community', label: t('navCommunity'), icon: Users },
    { href: '/dashboard/knowledge', label: t('navKnowledge'), icon: BookOpen },
    { href: '/dashboard/history', label: t('navHistory'), icon: History }
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 bg-slate-950 border-r border-white/10 text-slate-300 md:min-h-[calc(100vh-61px)] flex flex-col justify-between py-4">
      <div className="flex flex-col gap-1.5 px-3">
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider px-3 mb-2">
          Preparedness Modules
        </span>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-500'
                    : item.alert
                    ? 'hover:bg-red-950/20 text-rose-400 hover:text-rose-300'
                    : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-blue-400' : item.alert ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.alert && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 border-t border-white/10 pt-4 px-6 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5 mb-1 text-slate-400 font-bold">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-500" />
          <span>MonsoonShield AI</span>
        </div>
        <p>Vercel Ready Release v1.1</p>
      </div>
    </aside>
  );
}
