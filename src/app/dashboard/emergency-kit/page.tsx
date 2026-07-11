'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile } from '@/lib/storage';
import { api } from '@/lib/api';
import { AIResponseJSON, KitItem } from '@/lib/mock-data';
import { useLanguage } from '@/components/language-provider';
import {
  ShoppingBag,
  DollarSign,
  CheckSquare,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function EmergencyKitPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [data, setData] = useState<AIResponseJSON | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const activeProfile = storage.getProfile();
      setProfile(activeProfile);

      const city = activeProfile?.city || 'Mumbai';
      const result = await api.getWeatherAndRisk({ city }, activeProfile);
      setData(result);

      const saved = storage.getEmergencyKit();
      setPurchasedItems(saved.purchasedItems || []);
      setLoading(false);
    }
    loadData();
  }, []);

  const handleToggle = (id: string) => {
    let updated: string[];
    if (purchasedItems.includes(id)) {
      updated = purchasedItems.filter(item => item !== id);
    } else {
      updated = [...purchasedItems, id];
    }
    setPurchasedItems(updated);
    storage.saveEmergencyKit({ purchasedItems: updated });

    if (data && updated.length === data.emergencyKit.length) {
      confetti({
        particleCount: 100,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  const getFilteredItems = (): KitItem[] => {
    if (!data) return [];
    if (activeCategory === 'All') return data.emergencyKit;
    return data.emergencyKit.filter(item => item.category === activeCategory);
  };

  const getCategories = (): string[] => {
    if (!data) return [];
    const cats = new Set(data.emergencyKit.map(item => item.category));
    return ['All', ...Array.from(cats)];
  };

  const calculateTotalCost = (onlyRemaining: boolean = false): number => {
    if (!data) return 0;
    return data.emergencyKit
      .filter(item => !onlyRemaining || !purchasedItems.includes(item.id))
      .reduce((sum, item) => sum + item.price, 0);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-white/5 rounded-lg w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-28 bg-white/5 rounded-xl" />
          <div className="h-28 bg-white/5 rounded-xl" />
          <div className="h-28 bg-white/5 rounded-xl" />
        </div>
        <div className="h-80 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 text-center max-w-xl mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-blue-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-200">Safety Profile Required</h2>
        <p className="text-sm text-slate-400">
          Configure your household setup (children, elderly, pets, vehicle type) to compute and price your personalized medical and food emergency supply pack.
        </p>
        <a href="/dashboard/profile" className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 font-bold hover:bg-blue-500">
          Setup Profile
        </a>
      </div>
    );
  }

  const filteredItems = getFilteredItems();
  const categories = getCategories();
  const totalCost = calculateTotalCost();
  const remainingCost = calculateTotalCost(true);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
            <ShoppingBag className="w-8 h-8 text-blue-500" />
            AI Emergency Kit Planner
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Build your personalized family survival kit and coordinate shopping lists ahead of heavy rainfall spells.
          </p>
        </div>
      </div>

      {/* Cost Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-white/5 bg-slate-900/40 backdrop-blur-md">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Estimated Kit Cost</span>
          <p className="text-2xl font-black text-white mt-1 flex items-center">
            <span className="text-sm text-slate-400 mr-0.5">₹</span>{totalCost}
          </p>
          <span className="text-[10px] text-slate-400 font-semibold block mt-1">For {profile.familySize} family members</span>
        </div>
        <div className="p-4 rounded-xl border border-white/5 bg-slate-900/40 backdrop-blur-md">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Items Acquired</span>
          <p className="text-2xl font-black text-blue-400 mt-1">
            {purchasedItems.length} <span className="text-xs text-slate-500 font-bold">/ {data!.emergencyKit.length} items</span>
          </p>
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mt-1.5 border border-white/5">
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${(purchasedItems.length / data!.emergencyKit.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="p-4 rounded-xl border border-white/5 bg-slate-900/40 backdrop-blur-md">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Remaining Shopping Budget</span>
          <p className="text-2xl font-black text-emerald-400 mt-1 flex items-center">
            <span className="text-sm text-slate-400 mr-0.5">₹</span>{remainingCost}
          </p>
          <span className="text-[10px] text-slate-400 font-semibold block mt-1">To complete full emergency supplies</span>
        </div>
      </div>

      {/* Category selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/5 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
              activeCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-white/5 border border-white/5 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Shopping List Table */}
      <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/30 backdrop-blur-md">
        <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold mb-4 flex items-center gap-1.5">
          <CheckSquare className="w-4 h-4 text-blue-500" />
          Shopping Checklist
        </h3>

        <div className="flex flex-col gap-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => handleToggle(item.id)}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${
                purchasedItems.includes(item.id)
                  ? 'bg-blue-950/10 border-blue-500/20 text-slate-500 line-through'
                  : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={purchasedItems.includes(item.id)}
                  onChange={() => {}} // toggled by outer div
                  className="w-5 h-5 accent-blue-500 cursor-pointer"
                />
                <div>
                  <h4 className="text-xs font-extrabold leading-normal">{item.name}</h4>
                  <div className="flex items-center gap-2 mt-1.5 text-[9px] uppercase tracking-wider font-extrabold">
                    <span className="text-slate-500 bg-white/5 border border-white/5 px-1 py-0.5 rounded">
                      {item.category}
                    </span>
                    <span className={`px-1 py-0.5 rounded ${
                      item.priority === 'essential' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      item.priority === 'recommended' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {item.priority}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right font-extrabold text-sm text-slate-200">
                ₹{item.price}
              </div>
            </div>
          ))}

          {filteredItems.length === 0 && (
            <div className="text-center py-10 text-slate-500 text-xs font-semibold">
              No emergency items generated in this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
