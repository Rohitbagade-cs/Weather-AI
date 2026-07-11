'use client';

import React from 'react';
import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-blue-600/30 selection:text-blue-300">
      {/* Universal Header */}
      <Header />

      <div className="flex-grow flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Dashboard Main Module Panel */}
        <main className="flex-grow p-4 md:p-8 bg-slate-900/40 relative z-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
