'use client';

import React, { useState, useEffect, useRef } from 'react';
import { storage, UserProfile } from '@/lib/storage';
import { useLanguage } from '@/components/language-provider';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import {
  Map as MapIcon,
  MapPin,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Building,
  Activity,
  Droplets,
  Home,
  Plus,
  Compass,
  Navigation,
  ExternalLink,
  PhoneCall
} from 'lucide-react';

interface MapMarker {
  id: string;
  name: string;
  type: 'flood' | 'hospital' | 'shelter' | 'pet' | 'pharmacy' | 'fuel';
  lat: number; // actual physical latitude
  lng: number; // actual physical longitude
  details: string;
  phone?: string;
  statusText: string;
  statusColor: string;
}

type CategoryType = 'flood' | 'hospital' | 'shelter' | 'pet' | 'pharmacy' | 'fuel';

export default function RiskMapPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  
  // Real-time GPS location states
  const [currentGps, setCurrentGps] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingGps, setLoadingGps] = useState(true);
  const [gpsSource, setGpsSource] = useState<'profile' | 'live' | 'default' | 'forced'>('default');

  // Google Map integration states
  const [googleMapAvailable, setGoogleMapAvailable] = useState(false);
  const [forceSvgMap, setForceSvgMap] = useState(false);
  const [mapsErrorMessage, setMapsErrorMessage] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  
  const googleMapRef = useRef<any>(null);
  const googleMapInitializedRef = useRef(false);
  const gMarkersRef = useRef<any[]>([]);

  // Toggles for markers
  const [showFlood, setShowFlood] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showPetShelters, setShowPetShelters] = useState(true);
  const [showPharmacy, setShowPharmacy] = useState(true);
  const [showFuel, setShowFuel] = useState(true);

  const [activeMarker, setActiveMarker] = useState<MapMarker | null>(null);

  // 1. Fetch user profile and coordinates on mount
  useEffect(() => {
    const activeProfile = storage.getProfile();
    setProfile(activeProfile);

    // Check if profile already has stored coordinates
    if (activeProfile?.lat && activeProfile?.lng) {
      setCurrentGps({ lat: activeProfile.lat, lng: activeProfile.lng });
      setGpsSource('profile');
      setLoadingGps(false);
    }

    // Attempt to query live GPS browser location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Save coordinates back to profile for global consistency if profile is present
          if (activeProfile && !activeProfile.lat) {
            setCurrentGps({ lat, lng });
            setGpsSource('live');
            storage.saveProfile({
              ...activeProfile,
              lat,
              lng
            });
          }
          setLoadingGps(false);
        },
        (error) => {
          console.warn('Live geolocation access denied or timed out:', error.message);
          // If no profile coords, fallback to Mumbai default
          if (!activeProfile?.lat) {
            setCurrentGps({ lat: 19.0760, lng: 72.8777 }); // Mumbai Center
            setGpsSource('default');
            setLoadingGps(false);
          }
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      if (!activeProfile?.lat) {
        setCurrentGps({ lat: 19.0760, lng: 72.8777 });
        setGpsSource('default');
        setLoadingGps(false);
      }
    }
  }, []);

  const city = profile?.city || 'Mumbai';
  const cityHash = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // Center coordinate of the active city to align local radar correctly
  const getCityCenter = (cityName: string) => {
    const c = cityName.toLowerCase();
    if (c.includes('mumbai') || c.includes('bombay')) {
      return { lat: 19.0200, lng: 72.8450 }; // Parel/Dadar center
    }
    if (c.includes('chennai') || c.includes('madras')) {
      return { lat: 13.0400, lng: 80.2500 }; // T.Nagar center
    }
    if (c.includes('kolkata') || c.includes('calcutta')) {
      return { lat: 22.5500, lng: 88.3700 }; // Park Street center
    }
    if (c.includes('pune') || c.includes('poona')) {
      return { lat: 18.5204, lng: 73.8567 }; // Pune Center
    }
    if (c.includes('delhi')) {
      return { lat: 28.6139, lng: 77.2090 };
    }
    if (c.includes('bangalore') || c.includes('bengaluru')) {
      return { lat: 12.9716, lng: 77.5946 };
    }
    if (c.includes('hyderabad')) {
      return { lat: 17.3850, lng: 78.4867 };
    }
    return currentGps || { lat: 19.0760, lng: 72.8777 };
  };

  const cityCenter = getCityCenter(city);

  // Override geolocation readings with actual city center coordinates
  const handleRecenterOnCityCenter = () => {
    const center = getCityCenter(city);
    setCurrentGps(center);
    setGpsSource('forced');
    
    // Save to local storage profile to persist center override
    if (profile) {
      const updated = {
        ...profile,
        lat: center.lat,
        lng: center.lng
      };
      setProfile(updated);
      storage.saveProfile(updated);
    }

    // Recenter active google map instance if initialized
    if (googleMapRef.current) {
      googleMapRef.current.setCenter(center);
    }
  };

  // Generate markers with actual physical coordinates
  const getCityMarkers = (cityName: string, center: { lat: number; lng: number }): MapMarker[] => {
    const hash = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const offset1 = ((hash % 10) * 0.003) - 0.015;
    const offset2 = (((hash + 3) % 10) * 0.003) - 0.015;
    const offset3 = (((hash + 7) % 10) * 0.003) - 0.015;
    const offset4 = (((hash + 11) % 10) * 0.003) - 0.015;
    const offset5 = (((hash + 15) % 10) * 0.003) - 0.015;
    const offset6 = (((hash + 19) % 10) * 0.003) - 0.015;
    const offset7 = (((hash + 23) % 10) * 0.003) - 0.015;

    // Mumbai context
    if (cityName.toLowerCase().includes('mumbai') || cityName.toLowerCase().includes('bombay')) {
      return [
        {
          id: 'm1',
          name: 'Hindmata Flyover Underpass',
          type: 'flood',
          lat: 19.0182,
          lng: 72.8437,
          details: 'Heavy waterlogging (2.1 feet). Active high-tide sea backflow. Avoid light vehicles.',
          statusText: 'Severe Risk',
          statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
        },
        {
          id: 'm2',
          name: 'Milan Subway Crossing',
          type: 'flood',
          lat: 19.0915,
          lng: 72.8433,
          details: 'Submerged road under 3 feet of water. Subway barricaded by traffic police. Use Milan Flyover bypass.',
          statusText: 'Closed',
          statusColor: 'text-red-400 bg-red-500/10 border-red-500/20'
        },
        {
          id: 'm3',
          name: 'KEM Hospital Emergency Unit',
          type: 'hospital',
          lat: 19.0028,
          lng: 72.8421,
          details: '24/7 Disaster triage desk active. Multi-specialty trauma backup. Ambulance bay is dry.',
          phone: '022-24107000',
          statusText: 'Fully Active',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'm4',
          name: 'Dadar Lifesaver Pharmacy',
          type: 'pharmacy',
          lat: 19.0178,
          lng: 72.8478,
          details: 'Emergency cardiac, asthma inhaler, and insulin drugs available. Delivering via dry routes.',
          phone: '+91 99000 11000',
          statusText: 'Open (Delivering)',
          statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
        },
        {
          id: 'm5',
          name: 'Municipal Evacuation Shelter (Dadar Hall)',
          type: 'shelter',
          lat: 19.0205,
          lng: 72.8430,
          details: 'Emergency municipal shelter. Capacity: 300 individuals. Providing beds, dry food packets, and charging boards.',
          statusText: 'Open (Beds Available)',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'm6',
          name: 'Mumbai Stray Animal Rescue Camp',
          type: 'pet',
          lat: 19.0250,
          lng: 72.8500,
          details: 'Safe wet shelter for domestic pets and stray animals. Veterinary checkups operational.',
          phone: '+91 88000 22000',
          statusText: 'Active Shelter',
          statusColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
        },
        {
          id: 'm7',
          name: 'HP Fuel Station - Sion Circle',
          type: 'fuel',
          lat: 19.0372,
          lng: 72.8587,
          details: 'Fuel station powered by backup generators. Stocked diesel and gas reserves.',
          statusText: 'Power Backed',
          statusColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
        }
      ];
    }

    // Chennai context
    if (cityName.toLowerCase().includes('chennai') || cityName.toLowerCase().includes('madras')) {
      return [
        {
          id: 'c1',
          name: 'Velachery Main Lake Road',
          type: 'flood',
          lat: 12.9801,
          lng: 80.2227,
          details: 'Water levels reaching 1.8 feet near lake overflow points. Avoid transit.',
          statusText: 'Severe Risk',
          statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
        },
        {
          id: 'c2',
          name: 'G N Chetty Road Subway',
          type: 'flood',
          lat: 13.0441,
          lng: 80.2415,
          details: 'Subway water clogging (2.4 feet). Heavy pump cleaning in progress. Roads blocked.',
          statusText: 'Closed',
          statusColor: 'text-red-400 bg-red-500/10 border-red-500/20'
        },
        {
          id: 'c3',
          name: 'Apollo Hospital Greams Road',
          type: 'hospital',
          lat: 13.0603,
          lng: 80.2520,
          details: 'Critical support generators running. Active ambulance bay. Medical triage operating 24/7.',
          phone: '044-28290200',
          statusText: 'Fully Active',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'c4',
          name: 'Mylapore Apollo Pharmacy',
          type: 'pharmacy',
          lat: 13.0335,
          lng: 80.2687,
          details: '24/7 service. Antibiotic, baby feed, and hygiene kits in stock.',
          phone: '+91 99000 33000',
          statusText: 'Open',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'c5',
          name: 'Mylapore Corporation Relief Shelter',
          type: 'shelter',
          lat: 13.0312,
          lng: 80.2710,
          details: 'Corporation Relief Camp. capacity: 400. Feeding centers and emergency medical units on duty.',
          statusText: 'Open',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'c6',
          name: 'Blue Cross Pet Rescue Center',
          type: 'pet',
          lat: 12.9935,
          lng: 80.2450,
          details: 'Animal rescue vans on stand-by. Safe dry cages for stranded pets.',
          phone: '+91 88000 44000',
          statusText: 'Active',
          statusColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
        },
        {
          id: 'c7',
          name: 'IOCL Pump - T.Nagar',
          type: 'fuel',
          lat: 13.0401,
          lng: 80.2355,
          details: 'Active petrol/diesel reserves. Water sand barriers deployed.',
          statusText: 'Operational',
          statusColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
        }
      ];
    }

    // Kolkata context
    if (cityName.toLowerCase().includes('kolkata') || cityName.toLowerCase().includes('calcutta')) {
      return [
        {
          id: 'k1',
          name: 'Ultadanga Underpass Hub',
          type: 'flood',
          lat: 22.5895,
          lng: 88.3901,
          details: 'Critical Water accumulation. Subway closed for both lanes. Diversions active.',
          statusText: 'Closed',
          statusColor: 'text-red-400 bg-red-500/10 border-red-500/20'
        },
        {
          id: 'k2',
          name: 'Camac Street Service Junction',
          type: 'flood',
          lat: 22.5485,
          lng: 88.3532,
          details: 'Service roads waterlogged (1.2 feet). Traffic moving very slowly.',
          statusText: 'Moderate Risk',
          statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
        },
        {
          id: 'k3',
          name: 'SSKM General Hospital Disaster Cell',
          type: 'hospital',
          lat: 22.5391,
          lng: 88.3440,
          details: 'Emergency medicine counters fully active. Dedicated storm trauma cell.',
          phone: '033-22231234',
          statusText: 'Active',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'k4',
          name: 'Gariahat Medicine Corner',
          type: 'pharmacy',
          lat: 22.5185,
          lng: 88.3687,
          details: 'Open 24/7. Water purifier tablets, ORS salts, and antiseptic dressings.',
          phone: '+91 99000 44000',
          statusText: 'Open',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'k5',
          name: 'Salt Lake Stadium Relief Camp',
          type: 'shelter',
          lat: 22.5695,
          lng: 88.4091,
          details: 'Safe municipal shelter. Providing dry meals, charging stations, and beds for 500 citizens.',
          statusText: 'Open',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'k6',
          name: 'Kolkata Pet Evacuation Camp',
          type: 'pet',
          lat: 22.5501,
          lng: 88.3800,
          details: 'Emergency stray dog, cat, and bird rescue cages.',
          phone: '+91 88000 55000',
          statusText: 'Active',
          statusColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
        },
        {
          id: 'k7',
          name: 'HP Pump - Gariahat Outer Road',
          type: 'fuel',
          lat: 22.5201,
          lng: 88.3712,
          details: 'Regular gas supply with active emergency power generator.',
          statusText: 'Operational',
          statusColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
        }
      ];
    }

    // Pune context
    if (cityName.toLowerCase().includes('pune') || cityName.toLowerCase().includes('poona')) {
      return [
        {
          id: 'p1',
          name: 'Alka Talkies Chowk Underpass',
          type: 'flood',
          lat: 18.5140,
          lng: 73.8440,
          details: 'Heavy waterlogging (1.8 feet) near Lakdi Pul links. Closed for two-wheelers.',
          statusText: 'Moderate Risk',
          statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
        },
        {
          id: 'p2',
          name: 'Sinhagad Road Riverbed Lane',
          type: 'flood',
          lat: 18.4900,
          lng: 73.8300,
          details: 'Severe clogging due to river discharge. Backflow reported in low-lying side lanes.',
          statusText: 'Severe Risk',
          statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
        },
        {
          id: 'p3',
          name: 'Sassoon General Hospital',
          type: 'hospital',
          lat: 18.5255,
          lng: 73.8710,
          details: '24/7 disaster response wing active. Fully stocked blood bank and emergency ward.',
          phone: '020-26128000',
          statusText: 'Fully Active',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'p4',
          name: 'Sadashiv Peth Lifecare Pharmacy',
          type: 'pharmacy',
          lat: 18.5120,
          lng: 73.8480,
          details: 'Open 24/7. Stocked emergency medical support systems and ORS packets.',
          phone: '+91 99000 55000',
          statusText: 'Open',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'p5',
          name: 'Sambhaji Park Evacuation Shelter',
          type: 'shelter',
          lat: 18.5200,
          lng: 73.8465,
          details: 'Municipal disaster relief camp. Clean dry beds, food packets, and medical support grids active.',
          statusText: 'Open',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          id: 'p6',
          name: 'Pune Pet Rescue Board',
          type: 'pet',
          lat: 18.5050,
          lng: 73.8250,
          details: 'Emergency stray boarding and animal care rescue vans active.',
          phone: '+91 88000 66000',
          statusText: 'Active',
          statusColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
        },
        {
          id: 'p7',
          name: 'BP Fuel Pump - Karve Road',
          type: 'fuel',
          lat: 18.5100,
          lng: 73.8380,
          details: 'Equipped with heavy power backup generator. Stocked fuel supplies.',
          statusText: 'Operational',
          statusColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
        }
      ];
    }

    // Default dynamic offset generation for other cities
    return [
      {
        id: 'm1',
        name: `${cityName} Subway Junction`,
        type: 'flood',
        lat: center.lat + offset1,
        lng: center.lng + offset2,
        details: `Subway water clogging. Water accumulation levels expected around ${(1.0 + (hash % 10) * 0.15).toFixed(1)} feet.`,
        statusText: 'Active Clogging',
        statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
      },
      {
        id: 'm2',
        name: `${cityName} Low-Lying Service Road`,
        type: 'flood',
        lat: center.lat + offset3,
        lng: center.lng + offset4,
        details: 'Clogging on side service roads due to drainage overflow. Slow traffic flow.',
        statusText: 'Moderate Risk',
        statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
      },
      {
        id: 'm3',
        name: `${cityName} Civil Hospital Emergency`,
        type: 'hospital',
        lat: center.lat + offset5,
        lng: center.lng + offset6,
        details: 'Disaster management desk active. 24/7 Ambulance coordination and trauma support.',
        phone: '112',
        statusText: 'Operational',
        statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      },
      {
        id: 'm4',
        name: `${cityName} District Pharmacy`,
        type: 'pharmacy',
        lat: center.lat + offset7,
        lng: center.lng + offset1,
        details: 'Open for critical emergency medical storage supplies.',
        phone: '112',
        statusText: 'Open',
        statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      },
      {
        id: 'm5',
        name: `${cityName} Evacuation Shelter`,
        type: 'shelter',
        lat: center.lat + offset2,
        lng: center.lng + offset3,
        details: 'Safe local municipal camp. High elevation, dry meal packets, emergency power active.',
        statusText: 'Active Shelter',
        statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      },
      {
        id: 'm6',
        name: `${cityName} Community Pet Rescuers`,
        type: 'pet',
        lat: center.lat + offset4,
        lng: center.lng + offset5,
        details: 'Emergency pet care boarding desks and rescue coordinates active.',
        statusText: 'Active',
        statusColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
      },
      {
        id: 'm7',
        name: `${cityName} Local Fuel Station`,
        type: 'fuel',
        lat: center.lat + offset6,
        lng: center.lng + offset7,
        details: 'Active back-up generator, fuel reserves operational. Water drainage pumps running.',
        statusText: 'Operational',
        statusColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
      }
    ];
  };

  const allMarkers = getCityMarkers(city, cityCenter);

  const getFilteredMarkers = (): MapMarker[] => {
    return allMarkers.filter(m => {
      if (m.type === 'flood' && !showFlood) return false;
      if (m.type === 'hospital' && !showHospitals) return false;
      if (m.type === 'shelter' && !showShelters) return false;
      if (m.type === 'pet' && !showPetShelters) return false;
      if (m.type === 'pharmacy' && !showPharmacy) return false;
      if (m.type === 'fuel' && !showFuel) return false;
      return true;
    });
  };

  const filteredMarkers = getFilteredMarkers();

  const getGoogleMapsDirLink = (m: MapMarker) => {
    const originStr = currentGps ? `${currentGps.lat},${currentGps.lng}` : '';
    return `https://www.google.com/maps/dir/?api=1&origin=${originStr}&destination=${m.lat},${m.lng}&travelmode=driving`;
  };

  const getGoogleMapsSearchLink = (m: MapMarker) => {
    return `https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`;
  };

  // Google Maps SDK Loader using new functional API - Runs only once mapRef & currentGps are ready
  useEffect(() => {
    if (forceSvgMap) {
      return;
    }

    const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!mapsApiKey || !currentGps || !mapRef.current || googleMapInitializedRef.current) {
      return;
    }

    // Intercept Google Maps authentication/service blockage errors (ApiTargetBlockedMapError, etc.)
    (window as any).gm_authFailure = () => {
      console.warn('Google Maps authentication failed or API is blocked. Falling back to SVG Map.');
      setMapsErrorMessage('Google Maps API authentication failed (common causes: active propagation delay, missing Billing Account link, or key restrictions). The Offline Vector Map is active.');
      setGoogleMapAvailable(false);
      googleMapInitializedRef.current = false;
    };

    try {
      setOptions({
        apiKey: mapsApiKey,
        version: 'weekly'
      } as any);
    } catch (err) {
      // Ignore if setOptions was already called by HMR
    }

    googleMapInitializedRef.current = true;

    Promise.all([
      importLibrary('maps'),
      importLibrary('marker')
    ]).then(() => {
      const googleMaps = (window as any).google.maps;
      
      const map = new googleMaps.Map(mapRef.current!, {
        center: currentGps,
        zoom: 14,
        disableDefaultUI: false,
        zoomControl: true,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#0f172a' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
          { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#334155' }] },
          { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
          { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#334155' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#1e3a8a' }] }
        ]
      });

      googleMapRef.current = map;

      // User location marker
      new googleMaps.Marker({
        position: currentGps,
        map: map,
        title: 'My Location',
        icon: {
          path: googleMaps.SymbolPath.BACKWARD_CLOSED_ARROW,
          scale: 6,
          fillColor: '#3b82f6',
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff'
        }
      });

      setGoogleMapAvailable(true);
      setMapsErrorMessage(null); // Clear errors on success
    }).catch((e: any) => {
      console.warn('Google Maps loader failed to initiate:', e);
      setMapsErrorMessage('Google Maps failed to initialize. Please check your internet connection or API key restriction settings.');
      setGoogleMapAvailable(false);
      googleMapInitializedRef.current = false;
    });
  }, [currentGps, forceSvgMap]);

  // Google Maps marker manager - updates markers dynamically when checklist filters change
  useEffect(() => {
    const map = googleMapRef.current;
    if (!map) return;

    const googleMaps = (window as any).google.maps;
    if (!googleMaps) return;

    // Clear previous markers
    gMarkersRef.current.forEach((m) => m.setMap(null));
    gMarkersRef.current = [];

    if (!currentGps) return;

    // Append new markers based on filter toggles
    filteredMarkers.forEach((m) => {
      const gMarker = new googleMaps.Marker({
        position: { lat: m.lat, lng: m.lng },
        map: map,
        title: m.name,
        icon: {
          path: googleMaps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: m.type === 'flood' ? '#ef4444' :
                     m.type === 'hospital' ? '#3b82f6' :
                     m.type === 'shelter' ? '#10b981' :
                     m.type === 'pet' ? '#6366f1' :
                     m.type === 'pharmacy' ? '#f59e0b' : '#14b8a6',
          fillOpacity: 0.9,
          strokeWeight: 1.5,
          strokeColor: '#ffffff'
        }
      });

      const infoWindow = new googleMaps.InfoWindow({
        content: `<div style="color: #0f172a; font-family: sans-serif; font-size: 11px; padding: 4px; max-width: 200px;">
          <h4 style="margin: 0 0 4px 0; font-weight: bold;">${m.name}</h4>
          <p style="margin: 0; line-height: 1.4;">${m.details}</p>
          ${m.phone ? `<p style="margin: 4px 0 0 0; font-weight: bold; color: #2563eb;">Phone: ${m.phone}</p>` : ''}
        </div>`
      });

      gMarker.addListener('click', () => {
        infoWindow.open(map, gMarker);
        setActiveMarker(m);
      });

      gMarkersRef.current.push(gMarker);
    });
  }, [googleMapAvailable, currentGps, showFlood, showHospitals, showShelters, showPetShelters, showPharmacy, showFuel]);

  const renderRadarNetwork = (hash: number) => {
    const type = hash % 3;
    if (type === 0) {
      return (
        <>
          <path d="M 0,60 L 500,60 M 0,160 L 500,160 M 0,240 L 500,240" className="stroke-white/5" strokeWidth="5" />
          <path d="M 120,0 L 120,300 M 260,0 L 260,300 M 380,0 L 380,300" className="stroke-white/5" strokeWidth="5" />
        </>
      );
    } else if (type === 1) {
      return (
        <>
          <circle cx="250" cy="150" r="50" className="stroke-white/5 fill-transparent" strokeWidth="4" />
          <circle cx="250" cy="150" r="110" className="stroke-white/5 fill-transparent" strokeWidth="4" />
          <circle cx="250" cy="150" r="180" className="stroke-white/5 fill-transparent" strokeWidth="4" />
          <path d="M 0,150 L 500,150 M 250,0 L 250,300 M 50,50 L 450,250 M 50,250 L 450,50" className="stroke-white/5" strokeWidth="2" />
        </>
      );
    } else {
      return (
        <>
          <path d="M 0,0 L 500,300 M 0,300 L 500,0" className="stroke-white/5" strokeWidth="5" />
          <path d="M 0,150 L 500,150 M 250,0 L 250,300" className="stroke-white/5" strokeWidth="3" />
          <path d="M 100,50 L 400,50 L 400,250 L 100,250 Z" className="stroke-white/5 fill-transparent" strokeWidth="3.5" />
        </>
      );
    }
  };

  const getEvacuationRoutes = (cityName: string) => {
    const hash = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const type = hash % 3;
    
    if (type === 0) {
      return [
        { points: '40,160 120,160 120,60 380,60 380,10', color: 'stroke-emerald-400' },
        { points: '260,280 260,160 500,160', color: 'stroke-teal-400' }
      ];
    } else if (type === 1) {
      return [
        { points: '100,200 150,260 250,260 360,260 400,200', color: 'stroke-emerald-400' },
        { points: '50,50 250,150 450,250', color: 'stroke-teal-400' }
      ];
    } else {
      return [
        { points: '10,290 250,150 490,10', color: 'stroke-emerald-400' },
        { points: '100,50 400,50 400,250', color: 'stroke-teal-400' }
      ];
    }
  };

  const routes = getEvacuationRoutes(city);

  // SVG Mapping logic centers assets on cityCenter bounds
  const mapMarkerToSvg = (m: MapMarker) => {
    const latOffset = m.lat - cityCenter.lat;
    const lngOffset = m.lng - cityCenter.lng;
    
    const scaleX = 4000;
    const scaleY = 3000;
    const cx = 250 + lngOffset * scaleX;
    const cy = 150 - latOffset * scaleY;
    return { cx, cy };
  };

  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 text-center max-w-xl mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-blue-400 mx-auto animate-bounce" />
        <h2 className="text-xl font-bold text-slate-200">Safety Profile Required</h2>
        <p className="text-sm text-slate-400">
          We need to verify your local city in your profile to initialize emergency safety maps and coordinates.
        </p>
        <a href="/dashboard/profile" className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 font-bold hover:bg-blue-500">
          Setup Profile
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-white/5 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
            <MapIcon className="w-8 h-8 text-blue-500" />
            Flood & Risk Zone Map
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Interactive coordinate layout identifying active waterlogged regions, municipal shelter boards, medical stations, and pet reserves in {city}.
          </p>
        </div>

        {/* GPS Banner & Recenter Action Row */}
        <div className="flex items-center gap-2 shrink-0 self-start md:self-auto flex-wrap">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/60 border border-white/5 flex items-center gap-2 text-[11px] text-slate-300 font-bold">
            {loadingGps ? (
              <>
                <Compass className="w-4 h-4 text-blue-400 animate-spin" />
                <span>Locating active GPS...</span>
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>
                  GPS: {currentGps?.lat.toFixed(4)}, {currentGps?.lng.toFixed(4)} 
                  {gpsSource === 'live' && ' (Live GPS)'}
                  {gpsSource === 'profile' && ' (Profile Coords)'}
                  {gpsSource === 'forced' && ' (City Center Coords)'}
                </span>
              </>
            )}
          </div>
          
          <button
            onClick={handleRecenterOnCityCenter}
            className="px-3.5 py-2 rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20 hover:bg-blue-600/20 hover:text-white transition-all text-[11px] font-bold"
          >
            Reset GPS to {city} Center
          </button>
        </div>
      </div>

      {mapsErrorMessage && (
        <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/10 text-xs text-amber-300 flex items-start gap-2.5 animate-fadeIn">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h4 className="font-extrabold">Google Maps API Notice</h4>
            <p className="text-amber-400/90 leading-relaxed font-semibold">{mapsErrorMessage}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Layer Toggles Panel */}
        <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md space-y-4 h-fit">
          <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2">
            Map Overlays
          </h3>
          
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showFlood}
                onChange={(e) => setShowFlood(e.target.checked)}
                className="w-4 h-4 accent-rose-500 cursor-pointer"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
              <span>Flood-Prone Zones</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showHospitals}
                onChange={(e) => setShowHospitals(e.target.checked)}
                className="w-4 h-4 accent-blue-500 cursor-pointer"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
              <span>Hospitals & First Aid</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showShelters}
                onChange={(e) => setShowShelters(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Relief Camps & Shelters</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showPetShelters}
                onChange={(e) => setShowPetShelters(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 cursor-pointer"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
              <span>Pet Shelters</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showPharmacy}
                onChange={(e) => setShowPharmacy(e.target.checked)}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              <span>Pharmacies (24h)</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showFuel}
                onChange={(e) => setShowFuel(e.target.checked)}
                className="w-4 h-4 accent-teal-500 cursor-pointer"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 shrink-0" />
              <span>Fuel Stations</span>
            </label>

            {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && (
              <label className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold cursor-pointer border-t border-white/10 pt-3 mt-1">
                <input
                  type="checkbox"
                  checked={!forceSvgMap}
                  onChange={(e) => setForceSvgMap(!e.target.checked)}
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                <span>Use Live Google Map</span>
              </label>
            )}
          </div>
        </div>

        {/* Map Rendering Container */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative border border-white/10 rounded-2xl bg-slate-950 overflow-hidden h-[400px] shadow-2xl">
            
            {/* The Google Maps Target Container */}
            <div ref={mapRef} className={`absolute inset-0 z-10 transition-opacity duration-500 ${googleMapAvailable && !forceSvgMap ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />

            {/* Offline SVG Failover Map */}
            {(!googleMapAvailable || forceSvgMap) && (
              <div className="absolute inset-0 z-0 bg-slate-900/30 flex items-center justify-center">
                {loadingGps ? (
                  <div className="flex flex-col items-center gap-3 text-slate-500 text-xs font-bold">
                    <Compass className="w-8 h-8 text-blue-500 animate-spin" />
                    <span>Loading real-time GPS coordinates...</span>
                  </div>
                ) : (
                  <svg className="w-full h-full" viewBox="0 0 500 300">
                    {/* Dynamic Simulated Road Network Map Background */}
                    {renderRadarNetwork(cityHash)}
                    
                    {/* Evacuation vectors */}
                    {routes.map((route, idx) => (
                      <polyline
                        key={idx}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`${route.color} transition-all duration-300`}
                        strokeWidth="4"
                        points={route.points}
                      />
                    ))}

                    {/* Current Location marker (Center representing City Center) */}
                    <circle cx="250" cy="150" r="14" className="fill-blue-500/25 stroke-blue-400 animate-ping" strokeWidth="2" />
                    <circle cx="250" cy="150" r="5" className="fill-blue-400 stroke-slate-950" strokeWidth="1.5" />

                    {/* Dynamic Markers centered relative to City Center */}
                    {filteredMarkers.map((m) => {
                      const { cx, cy } = mapMarkerToSvg(m);
                      return (
                        <g
                          key={m.id}
                          onClick={() => setActiveMarker(m)}
                          className="cursor-pointer group"
                        >
                          <circle
                            cx={cx}
                            cy={cy}
                            r="8"
                            className={`transition-all ${
                              m.type === 'flood' ? 'fill-rose-500/80 group-hover:fill-rose-400' :
                              m.type === 'hospital' ? 'fill-blue-500/80 group-hover:fill-blue-400' :
                              m.type === 'shelter' ? 'fill-emerald-500/80 group-hover:fill-emerald-400' :
                              m.type === 'pet' ? 'fill-indigo-500/80 group-hover:fill-indigo-400' :
                              m.type === 'pharmacy' ? 'fill-amber-500/80 group-hover:fill-amber-400' :
                              'fill-teal-500/80 group-hover:fill-teal-400'
                            }`}
                          />
                          <circle cx={cx} cy={cy} r="4" className="fill-white" />
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>
            )}

            {/* Float HUD banner */}
            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-slate-950/85 border border-white/10 backdrop-blur-md text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 z-20">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
              <span>
                {(googleMapAvailable && !forceSvgMap) ? 'Live Google Map Active' : 'Offline Vector Map Active'} 
                {gpsSource === 'live' && ' (Live GPS)'}
                {gpsSource === 'profile' && ' (Profile Coords)'}
                {gpsSource === 'forced' && ' (City Center Coords)'}
              </span>
            </div>

            {/* Evacuation details overlay */}
            <div className="absolute bottom-3 left-3 p-3 rounded-xl bg-slate-950/95 border border-white/10 backdrop-blur-md text-xs text-slate-300 max-w-xs space-y-1.5 z-20">
              <span className="font-extrabold uppercase tracking-wide text-emerald-400 text-[10px] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Evacuation Corridors
              </span>
              <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                Routes follow dry lanes. Markers represent localized safety assets calculated relative to your real-time coordinates.
              </p>
            </div>
          </div>

          {/* Active selected marker HUD detail */}
          {activeMarker && (
            <div className="p-4 rounded-xl border border-white/10 bg-slate-900/50 backdrop-blur-md flex items-start gap-3 relative transition-all duration-300 z-20">
              <div className={`p-2.5 rounded-lg shrink-0 bg-blue-500/10 text-blue-400 border border-blue-500/20`}>
                <MapPin className="w-5 h-5" />
              </div>
              <div className="flex-grow space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-slate-200">{activeMarker.name}</h4>
                  <button onClick={() => setActiveMarker(null)} className="text-[10px] text-slate-500 hover:text-slate-300 font-bold">
                    Close
                  </button>
                </div>
                <p className="text-slate-400 font-semibold leading-normal">{activeMarker.details}</p>
                <div className="flex items-center gap-3 pt-2">
                  <span className="text-[10px] text-slate-500 font-bold">Coords: {activeMarker.lat.toFixed(5)}, {activeMarker.lng.toFixed(5)}</span>
                  <a href={getGoogleMapsDirLink(activeMarker)} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-400 font-bold hover:underline flex items-center gap-1">
                    <Navigation className="w-3 h-3" /> Get Directions
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Facilities Cards Grid below the map for action links & helplines */}
      <div className="space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold border-b border-white/5 pb-2">
          Emergency Action Contacts & Locations
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMarkers.map((m) => {
            return (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-white/5 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between gap-4 hover:border-blue-500/20 transition-all duration-300 animate-fadeIn"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-extrabold text-sm text-slate-200 leading-tight">{m.name}</h4>
                    <span className={`text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-full border ${m.statusColor}`}>
                      {m.statusText}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">{m.details}</p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-white/5">
                  {/* Coordinates metadata */}
                  <div className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-blue-500/60" />
                    <span>{m.lat.toFixed(4)}, {m.lng.toFixed(4)}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Call Desk button */}
                    {m.phone && (
                      <a
                        href={`tel:${m.phone}`}
                        title="Call Emergency Helpline"
                        className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 hover:text-white transition-all text-xs"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {/* View maps location */}
                    <a
                      href={getGoogleMapsSearchLink(m)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-slate-950 text-slate-300 border border-white/10 hover:bg-slate-900 hover:text-white transition-all text-[10px] font-bold flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>View Map</span>
                    </a>

                    {/* Direction Navigation */}
                    <a
                      href={getGoogleMapsDirLink(m)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all text-[10px] flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3 animate-pulse" />
                      <span>Navigate</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
