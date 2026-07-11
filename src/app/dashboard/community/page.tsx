'use client';

import React, { useState, useEffect } from 'react';
import { storage, UserProfile, CommunityPost } from '@/lib/storage';
import { useLanguage } from '@/components/language-provider';
import {
  Users,
  PlusCircle,
  Megaphone,
  HeartHandshake,
  MapPin,
  Phone,
  Calendar,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CommunityHelpPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [type, setType] = useState<'request' | 'offer'>('request');
  const [author, setAuthor] = useState('');
  const [contact, setContact] = useState('');
  const [itemCategory, setItemCategory] = useState<'food' | 'medicine' | 'shelter' | 'volunteer' | 'other'>('food');
  const [details, setDetails] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const activeProfile = storage.getProfile();
    setProfile(activeProfile);
    if (activeProfile) {
      setAuthor(activeProfile.name || '');
      setContact(activeProfile.emergencyContact || '');
      setLocation(activeProfile.city || '');
    }
    loadPosts();
  }, []);

  const loadPosts = () => {
    setPosts(storage.getCommunityPosts());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author || !contact || !details || !location) return;

    storage.addCommunityPost({
      type,
      author,
      contact,
      itemCategory,
      details,
      location
    });

    // Reset Form
    setDetails('');
    setShowAddForm(false);
    
    // Confetti on resource offer
    if (type === 'offer') {
      confetti({
        particleCount: 80,
        spread: 50,
        colors: ['#3b82f6', '#10b981']
      });
    }

    loadPosts();
  };

  const handleDelete = (id: string) => {
    storage.deleteCommunityPost(id);
    loadPosts();
  };

  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 text-center max-w-xl mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-blue-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-200">Safety Profile Required</h2>
        <p className="text-sm text-slate-400">
          Complete your profile parameters to explore neighbor boards, volunteer registrations, and relief offers near your location.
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
            <Users className="w-8 h-8 text-blue-500" />
            Community Help Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Request localized relief assets or offer backup power, meals, and medical supplies to neighbors in {profile.city}.
          </p>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-blue-600/10"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showAddForm ? 'Cancel Post' : 'Create New Post'}</span>
        </button>
      </div>

      {/* Add Post Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-md space-y-4 animate-fadeIn">
          <h3 className="text-sm font-bold text-slate-200 border-b border-white/5 pb-2.5">
            Create Community Notification
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Action Intent</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
              >
                <option value="request">Request Assistance (Need Help)</option>
                <option value="offer">Offer Assistance (Provide Help)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Resource Category</label>
              <select
                value={itemCategory}
                onChange={(e) => setItemCategory(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
              >
                <option value="food">Rations & Drinking Water</option>
                <option value="medicine">Critical Medicines</option>
                <option value="shelter">Dry Shelter / Charging</option>
                <option value="volunteer">Volunteer Manpower</option>
                <option value="other">Other Supplies</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author Name"
                className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Contact Number</label>
              <input
                type="tel"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone number"
                className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Evacuation Neighborhood / Spot</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Block C, Sector Road"
                className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Action Details</label>
            <textarea
              required
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="State quantity, specific medicines, drop coordinates, or shelter details..."
              className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-white focus:border-blue-500 outline-none resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer transition-all shadow-lg"
            >
              Post Announcement
            </button>
          </div>
        </form>
      )}

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className={`p-5 rounded-2xl border backdrop-blur-md flex flex-col justify-between gap-4 transition-all duration-300 ${
              post.type === 'offer'
                ? 'border-emerald-500/10 hover:border-emerald-500/30 bg-emerald-950/5'
                : 'border-blue-500/10 hover:border-blue-500/30 bg-blue-950/5'
            }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase border ${
                  post.type === 'offer'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}>
                  {post.type === 'offer' ? <HeartHandshake className="w-3.5 h-3.5" /> : <Megaphone className="w-3.5 h-3.5" />}
                  <span>{post.type === 'offer' ? 'Offer Help' : 'Request Help'}</span>
                </span>
                
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500 bg-white/5 border border-white/5 px-2 py-0.5 rounded">
                  {post.itemCategory}
                </span>
              </div>

              <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                {post.details}
              </p>
            </div>

            <div className="border-t border-white/5 pt-3.5 flex flex-col gap-2 text-[10px] text-slate-500 font-semibold">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-extrabold">Author: {post.author}</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-600" />
                  {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mt-1">
                <span className="flex items-center gap-1 text-slate-400 font-bold">
                  <MapPin className="w-3 h-3 text-blue-500 shrink-0" />
                  {post.location}
                </span>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <a
                    href={`tel:${post.contact}`}
                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-extrabold"
                  >
                    <Phone className="w-3 h-3" />
                    {post.contact}
                  </a>
                  {/* Delete button (only for seed posts/client testing) */}
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="ml-auto p-1 hover:text-rose-400 hover:bg-white/5 rounded transition-all cursor-pointer"
                    title="Remove post"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-600 hover:text-rose-500" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
