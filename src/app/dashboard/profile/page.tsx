'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage, UserProfile } from '@/lib/storage';
import { useLanguage } from '@/components/language-provider';
import {
  User,
  MapPin,
  Users,
  Briefcase,
  HeartPulse,
  Save,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ProfilePage() {
  const router = useRouter();
  const { t, setLanguage } = useLanguage();
  
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    age: 30,
    gender: 'Other',
    city: 'Mumbai',
    familySize: 1,
    hasChildren: false,
    hasSeniors: false,
    hasPets: false,
    medicalConditions: [],
    vehicleType: 'car',
    residenceType: 'apartment',
    occupation: 'employee',
    preferredLanguage: 'en',
    emergencyContact: '',
    bloodGroup: 'O+',
    specialNeeds: ''
  });

  const [loadingGps, setLoadingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [medicalInput, setMedicalInput] = useState('');

  useEffect(() => {
    // Load existing profile from storage if available
    const existing = storage.getProfile();
    if (existing) {
      setFormData(existing);
      if (existing.medicalConditions) {
        setMedicalInput(existing.medicalConditions.join(', '));
      }
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const triggerGpsLocate = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setLoadingGps(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          lat: latitude,
          lng: longitude
        }));
        
        // Dynamic reverse geocoding check (mock lookup for clean UI)
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
          if (res.ok) {
            const data = await res.json();
            const cityFound = data.city || data.locality || data.principalSubdivision || 'Mumbai';
            setFormData(prev => ({
              ...prev,
              city: cityFound
            }));
          }
        } catch (e) {
          console.warn('Reverse geocoding failed, using coordinates alone.', e);
        }
        setLoadingGps(false);
      },
      (error) => {
        setGpsError('Unable to retrieve your location. Please type manually.');
        setLoadingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Parse medical input string
    const meds = medicalInput
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);

    const updatedProfile = {
      ...formData,
      medicalConditions: meds
    };

    storage.saveProfile(updatedProfile);
    
    // Reset checklists progress for this new configuration
    storage.savePreparedness({ completedItems: [] });
    storage.saveEmergencyKit({ purchasedItems: [] });
    
    // Update global language context
    setLanguage(formData.preferredLanguage as any);

    setSaveSuccess(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    setTimeout(() => {
      setSaveSuccess(false);
      // Redirect to main dashboard
      router.push('/dashboard');
      // Refresh to update header profile state
      router.refresh();
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {/* Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
          {t('navProfile')}
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Complete your preparedness config. This allows the AI to tailor evacuations, kits, and checklists to your family.
        </p>
      </div>

      {saveSuccess && (
        <div className="mb-6 p-4 rounded-xl border border-emerald-500/20 bg-emerald-950/40 text-emerald-300 flex items-center gap-3 animate-bounce">
          <CheckCircle className="w-6 h-6 text-emerald-400" />
          <div>
            <h4 className="font-bold">Configuration Saved!</h4>
            <p className="text-xs text-emerald-400/90">AI models are rebuilding your custom checklists and alerts...</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Step 1: Basic Bio */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <User className="w-5 h-5 text-blue-400" />
            Basic Profile Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter full name"
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Age</label>
              <input
                type="number"
                name="age"
                required
                min={1}
                max={110}
                value={formData.age}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Location and GPS */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <MapPin className="w-5 h-5 text-teal-400" />
            Geography & Current Location
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Target Preparedness City</label>
              <input
                type="text"
                name="city"
                required
                value={formData.city}
                onChange={handleInputChange}
                placeholder="e.g. Mumbai, Chennai, Kolkata"
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">GPS Verification (Optional)</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={triggerGpsLocate}
                  disabled={loadingGps}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all text-slate-200 cursor-pointer disabled:opacity-50"
                >
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  {loadingGps ? 'Locating...' : 'Fetch GPS Coordinates'}
                </button>
                {formData.lat && (
                  <div className="flex items-center text-xs text-emerald-400 font-semibold px-2 bg-emerald-950/20 border border-emerald-500/10 rounded-lg">
                    Lat: {formData.lat.toFixed(4)}, Lng: {formData.lng?.toFixed(4)}
                  </div>
                )}
              </div>
              {gpsError && (
                <div className="text-xs text-rose-400 flex items-center gap-1 mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{gpsError}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 3: Family Size and Dependents */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <Users className="w-5 h-5 text-emerald-400" />
            Household & Dependents
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Family Size</label>
              <input
                type="number"
                name="familySize"
                required
                min={1}
                max={25}
                value={formData.familySize}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            
            <div className="flex items-center gap-2.5 h-full pt-6">
              <input
                type="checkbox"
                name="hasChildren"
                id="hasChildren"
                checked={formData.hasChildren}
                onChange={handleCheckboxChange}
                className="w-5 h-5 accent-blue-500 cursor-pointer"
              />
              <label htmlFor="hasChildren" className="text-sm font-semibold text-slate-300 cursor-pointer">
                Have Children
              </label>
            </div>

            <div className="flex items-center gap-2.5 h-full pt-6">
              <input
                type="checkbox"
                name="hasSeniors"
                id="hasSeniors"
                checked={formData.hasSeniors}
                onChange={handleCheckboxChange}
                className="w-5 h-5 accent-blue-500 cursor-pointer"
              />
              <label htmlFor="hasSeniors" className="text-sm font-semibold text-slate-300 cursor-pointer">
                Have Seniors (60+)
              </label>
            </div>

            <div className="flex items-center gap-2.5 h-full pt-6">
              <input
                type="checkbox"
                name="hasPets"
                id="hasPets"
                checked={formData.hasPets}
                onChange={handleCheckboxChange}
                className="w-5 h-5 accent-blue-500 cursor-pointer"
              />
              <label htmlFor="hasPets" className="text-sm font-semibold text-slate-300 cursor-pointer">
                Have Household Pets
              </label>
            </div>
          </div>
        </div>

        {/* Step 4: Infrastructure & Occupation */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            Infrastructure & Employment
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Residence Type</label>
              <select
                name="residenceType"
                value={formData.residenceType}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              >
                <option value="apartment">Apartment / Highrise</option>
                <option value="house">Independent Villa / Bungalow</option>
                <option value="village">Village House / Hut</option>
                <option value="hostel">Hostel / Shared Room</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Primary Vehicle</label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              >
                <option value="car">Four Wheeler (Car / SUV)</option>
                <option value="bike">Two Wheeler (Motorcycle / Scooter)</option>
                <option value="public">Public Transport (Train / Metro / Bus)</option>
                <option value="walking">Walking / Non-motorized</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Occupation</label>
              <select
                name="occupation"
                value={formData.occupation}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              >
                <option value="student">Student</option>
                <option value="employee">Corporate / Office Worker</option>
                <option value="delivery partner">Delivery Executive / Driver</option>
                <option value="business">Business Owner / Retailer</option>
                <option value="healthcare worker">Healthcare Professional</option>
                <option value="farmer">Farmer / Agriculturalist</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 5: Critical Support & SOS details */}
        <div className="p-6 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 border-b border-white/5 pb-2.5">
            <HeartPulse className="w-5 h-5 text-rose-400" />
            Medical & Emergency Contacts
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Emergency Mobile Contact</label>
              <input
                type="tel"
                name="emergencyContact"
                required
                value={formData.emergencyContact}
                onChange={handleInputChange}
                placeholder="e.g. +91 99000 88000"
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Blood Group</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Preferred Language</label>
              <select
                name="preferredLanguage"
                value={formData.preferredLanguage}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="bn">বাংলা (Bengali)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Critical Medical Conditions (Comma separated)</label>
              <input
                type="text"
                value={medicalInput}
                onChange={(e) => setMedicalInput(e.target.value)}
                placeholder="e.g. Asthma, Hypertension, Diabetes, Pregnancy"
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">Disability & Special Needs Support</label>
              <textarea
                name="specialNeeds"
                rows={1}
                value={formData.specialNeeds}
                onChange={handleInputChange}
                placeholder="Describe any mobility support or critical supplies needed during flood evacuations..."
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-white focus:border-blue-500 outline-none resize-none"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 hover:shadow-xl hover:shadow-blue-500/20 text-white font-extrabold tracking-wide flex items-center gap-2 cursor-pointer transition-all"
          >
            <Save className="w-5 h-5" />
            <span>{t('saveButton')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
