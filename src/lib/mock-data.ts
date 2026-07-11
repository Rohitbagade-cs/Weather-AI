import { UserProfile } from './storage';

export interface WeatherInfo {
  temp: number;
  tempMin: number;
  tempMax: number;
  condition: 'Clear' | 'Drizzle' | 'Rain' | 'Heavy Rain' | 'Thunderstorm';
  humidity: number;
  windSpeed: number;
  visibility: number;
  uvIndex: number;
  aqi: number;
  rainProbability: number;
  lightningChance: number;
}

export interface RiskAssessment {
  riskScore: number; // 0 to 100
  riskLevel: 'Safe' | 'Moderate' | 'High' | 'Extreme';
  headline: string;
  chartsData: { time: string; risk: number; rainChance: number }[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  priority: 'low' | 'medium' | 'high';
}

export interface KitItem {
  id: string;
  name: string;
  category: 'Medical' | 'Food' | 'Electronics' | 'Documents' | 'Baby Care' | 'Pet Care' | 'Senior Care' | 'Vehicle Kit';
  price: number;
  priority: 'essential' | 'recommended' | 'optional';
}

export interface TravelAdvice {
  riskLevel: 'Go' | 'Delay' | 'Avoid';
  reasoning: string;
  alternateRoutes: string[];
  alternateTimings: string;
  trafficStatus: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'Food' | 'Medicine' | 'Utility';
  price: number;
  status: 'essential' | 'recommended' | 'optional';
}

export interface ContactItem {
  name: string;
  phone: string;
  category: string;
}

export interface AIResponseJSON {
  weather: WeatherInfo;
  riskAssessment: RiskAssessment;
  preparednessPlan: {
    beforeRain: ChecklistItem[];
    duringRain: ChecklistItem[];
    afterRain: ChecklistItem[];
  };
  emergencyKit: KitItem[];
  travelAdvice: TravelAdvice;
  shoppingList: GroceryItem[];
  familySafety: string[];
  homeInspection: ChecklistItem[];
  emergencyContacts: ContactItem[];
  dailySummary: {
    morning: string;
    evening: string;
    tomorrow: string;
  };
  alerts: string[];
  tips: string[];
}

function getRouteSpecificAdvice(source: string, destination: string, vehicle: string, riskLevel: string) {
  const src = source.trim();
  const dest = destination.trim();
  const transport = vehicle.toLowerCase();
  const routeKey = `${src} to ${dest}`.toLowerCase();
  const hash = routeKey.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const moderateHazards = [
    {
      reason: `Intermittent rain has caused minor water accumulation on the lower lanes between ${src} and ${dest}. Commuting by ${transport} is stable, but watch for speed restrictions.`,
      routes: [`Use the main elevated expressway linking ${src} and ${dest}`, `Bypass via the outer collector lanes`],
      timings: 'Clear commute window: between 12:00 PM and 03:30 PM before evening rain increases.'
    },
    {
      reason: `Slick road conditions and localized construction pooling near ${dest} exit ramp. Commuting by ${transport} requires extra safety margins due to hydroplaning risks.`,
      routes: [`Reroute through the service expressway link`, `Bypass via the old highway bypass`],
      timings: 'Postpone travel until after 04:00 PM when traffic decongests.'
    },
    {
      reason: `Slow moving traffic on the main artery between ${src} and ${dest} due to minor water logging. Commuting by ${transport} is functional but expects active delays.`,
      routes: [`Use parallel metro rail transits to bypass the bottlenecks`, `Take the eastern expressway bypass`],
      timings: 'Commuting is safe, but avoid peak office rush hours.'
    }
  ];

  const highHazards = [
    {
      reason: `Heavy water logging (1-1.5 feet) reported at the subway underpass between ${src} and ${dest}. Commuting by ${transport} is discouraged due to engine stalling risks.`,
      routes: [`Take the elevated toll bypass corridor directly to ${dest}`, `Reroute through the western arterial road`],
      timings: 'Delay travel by at least 2-3 hours until municipal drainage pumps clear the low-lying underpass.'
    },
    {
      reason: `Active tree branch clearing operations and minor power transformer sparks have shut down one lane near ${dest}. Heavy gridlock reported on the connecting bridge.`,
      routes: [`Reroute through the southern bypass freeway`, `Bypass via the coastal ring road`],
      timings: 'Travel only if urgent; otherwise, delay travel until municipal crews clear the path.'
    },
    {
      reason: `Water pooling near the business district has slowed traffic speed to under 15 km/h. High splash risk for two-wheelers and transit commuters.`,
      routes: [`Take the metro rail system instead of commuting via road`, `Take the northern ring road route`],
      timings: 'Delay travel until after the high-intensity storm cloud passes.'
    }
  ];

  const extremeHazards = [
    {
      reason: `Critical flooding (exceeding 2 feet) reported on the main highway linking ${src} and ${dest}. Road is blocked. Transit by ${transport} is extremely dangerous.`,
      routes: [`No safe vehicle routing available. Stay indoors.`, `Evacuation routes open only for heavy emergency utility vehicles.`],
      timings: 'Postpone all travel indefinitely until the storm warning is officially cancelled.'
    },
    {
      reason: `Flash flood warnings active. Rising waters have overwhelmed the drainage channels between ${src} and ${dest}, washing away portions of the service roads.`,
      routes: [`Avoid all low-lying roads. Stay in elevated concrete structures.`, `Barricaded route. Emergency vehicles are using the single dry lane.`],
      timings: 'Postpone travel. Shelters are available at the municipal centers.'
    }
  ];

  // Specific overrides for Mumbai routes to make them feel highly authentic!
  if (routeKey.includes('bandra') && routeKey.includes('bkc')) {
    return {
      reason: `Waterlogging (1.2 feet) reported near the Kalanagar junction and the BKC Connector exit. Slow-moving traffic on S.V. Road due to minor flooding. Two-wheelers should avoid the low-lying lanes.`,
      routes: [`Take the BKC flyover to bypass the Kalanagar bottleneck`, `Use the Western Express Highway elevated lane`],
      timings: 'Travel is manageable, but avoid peak hours due to severe congestion.'
    };
  }

  if (routeKey.includes('panvel') && routeKey.includes('thane')) {
    return {
      reason: `Water accumulation on the Thane-Belapur Road underpass. Heavy container traffic delays on the Sion-Panvel Expressway near Turbhe flyover due to water pooling in the service lanes.`,
      routes: [`Take the Palm Beach Road bypass (clear of flooding)`, `Use the Airoli-Mulund bridge corridor`],
      timings: 'Delay travel until the afternoon pumping operations clear the Turbhe subway.'
    };
  }

  if (routeKey.includes('dadar') && routeKey.includes('colaba')) {
    return {
      reason: `Flooding reported at Hindmata Cinema junction and water sprays on the Eastern Freeway. Heavy waterlogging (1.5 feet) at Sion circle blocking links.`,
      routes: [`Take the Eastern Freeway elevated bridge directly to South Mumbai`, `Bypass Dadar entirely via the Bandra-Worli Sea Link`],
      timings: 'Commute between 11:00 AM and 02:00 PM before the evening high tide blocks low service lines.'
    };
  }

  const pool = riskLevel === 'Extreme' ? extremeHazards : riskLevel === 'High' ? highHazards : moderateHazards;
  return pool[hash % pool.length];
}

// Generate deterministic-looking yet dynamic data based on user profile and selected city
export function generateAIResponse(profile: UserProfile | null, travelDest?: { source: string; dest: string; vehicle: string }): AIResponseJSON {
  const city = profile?.city || 'Mumbai';
  const name = profile?.name || 'Citizen';
  const vehicle = travelDest?.vehicle || profile?.vehicleType || 'car';
  
  // Create a pseudo-hash code from city name to get stable, realistic values for that city
  const cityHash = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const rainProb = Math.min(100, Math.max(10, (cityHash % 45) + 50)); // default 60-95%
  const lightningChance = (cityHash * 7) % 85;
  const temp = 24 + (cityHash % 7);
  const windSpeed = 15 + (cityHash % 25);
  
  let riskLevel: 'Safe' | 'Moderate' | 'High' | 'Extreme' = 'Moderate';
  let riskScore = 40;
  
  if (rainProb > 85) {
    riskLevel = 'Extreme';
    riskScore = 92;
  } else if (rainProb > 70) {
    riskLevel = 'High';
    riskScore = 76;
  } else if (rainProb > 40) {
    riskLevel = 'Moderate';
    riskScore = 45;
  } else {
    riskLevel = 'Safe';
    riskScore = 18;
  }

  // Adjust risk based on residence type (village or independent house is higher risk)
  if (profile?.residenceType === 'village' || profile?.residenceType === 'house') {
    riskScore = Math.min(100, riskScore + 10);
  }

  const beforeRain: ChecklistItem[] = [
    { id: 'b1', text: 'Charge all mobile phones, laptops, and emergency power banks fully.', priority: 'high' },
    { id: 'b2', text: 'Stock up on clean drinking water (minimum 3 liters per person per day for 3 days).', priority: 'high' },
    { id: 'b3', text: 'Store essential medical prescriptions and first aid kits in a waterproof zip bag.', priority: 'high' },
    { id: 'b4', text: 'Inspect roof seals, balcony doors, and window panes for cracks or water leaks.', priority: 'medium' },
    { id: 'b5', text: 'Keep emergency torches, candles, and matches easily accessible.', priority: 'medium' }
  ];

  if (profile?.hasPets) {
    beforeRain.push({ id: 'b_pet', text: 'Secure dry pet food, medications, and verify pet carrier tags are legible.', priority: 'high' });
  }
  if (profile?.hasSeniors) {
    beforeRain.push({ id: 'b_senior', text: 'Verify senior family members have a 7-day reserve of critical medications.', priority: 'high' });
  }
  if (profile?.hasChildren) {
    beforeRain.push({ id: 'b_child', text: 'Keep child essentials (baby milk powder, diapers, rehydration salts) on hand.', priority: 'high' });
  }

  const duringRain: ChecklistItem[] = [
    { id: 'd1', text: 'Stay indoors. Avoid walking or driving through waterlogged/flooded streets.', priority: 'high' },
    { id: 'd2', text: 'Keep electronic devices unplugged during active lightning storms to prevent surge damage.', priority: 'high' },
    { id: 'd3', text: 'Monitor official local municipal alerts on radio, TV, or social media handles.', priority: 'medium' },
    { id: 'd4', text: 'Keep windows and doors securely locked to prevent wind-driven rainwater seepage.', priority: 'medium' }
  ];

  if (vehicle === 'bike') {
    duringRain.push({ id: 'd_bike', text: 'Do not ride two-wheelers in water depth above exhaust levels; pull over to elevated shelters.', priority: 'high' });
  } else if (vehicle === 'car') {
    duringRain.push({ id: 'd_car', text: 'If caught in rising waters inside a car, unlock doors and escape through windows immediately.', priority: 'high' });
  }

  const afterRain: ChecklistItem[] = [
    { id: 'a1', text: 'Check external walls, roofs, and power lines for structural damage or sparks.', priority: 'high' },
    { id: 'a2', text: 'Do not consume tap water without boiling/filtering due to risk of municipal pipe contamination.', priority: 'high' },
    { id: 'a3', text: 'Clear stagnant water puddles in pots, buckets, and drains to prevent mosquito breeding.', priority: 'medium' },
    { id: 'a4', text: 'Disinfect surrounding floors and common areas to eliminate waterborne pathogens.', priority: 'medium' }
  ];

  // Emergency Kit
  const emergencyKit: KitItem[] = [
    { id: 'k1', name: 'First Aid Kit (Bandages, antiseptic cream, gauze)', category: 'Medical', price: 350, priority: 'essential' },
    { id: 'k2', name: 'Multi-led Flashlight with extra batteries', category: 'Electronics', price: 250, priority: 'essential' },
    { id: 'k3', name: 'High Capacity Power Bank (10000mAh+)', category: 'Electronics', price: 900, priority: 'essential' },
    { id: 'k4', name: 'Waterproof folder for birth certificates, insurance & ID documents', category: 'Documents', price: 150, priority: 'essential' },
    { id: 'k5', name: 'Dry Snacks & Energy Bars (Ready to eat, shelf-stable)', category: 'Food', price: 400, priority: 'essential' },
    { id: 'k6', name: 'Pack of 10 Emergency Candles & Safety Matches', category: 'Food', price: 80, priority: 'recommended' },
    { id: 'k7', name: 'Premium Heavy-duty Umbrella or Windproof Raincoat', category: 'Food', price: 500, priority: 'recommended' },
    { id: 'k8', name: 'Whistle (For signaling help during rescue)', category: 'Medical', price: 50, priority: 'optional' }
  ];

  if (profile?.hasChildren) {
    emergencyKit.push({ id: 'k_child', name: 'Diapers, Baby Wipes & Infant formula milk', category: 'Baby Care', price: 650, priority: 'essential' });
  }
  if (profile?.hasPets) {
    emergencyKit.push({ id: 'k_pet', name: 'Dry Dog/Cat Food and clean portable water bowl', category: 'Pet Care', price: 350, priority: 'essential' });
  }
  if (profile?.hasSeniors) {
    emergencyKit.push({ id: 'k_senior', name: 'Weekly pill organizer filled with essential prescriptions', category: 'Senior Care', price: 200, priority: 'essential' });
  }
  if (vehicle === 'car' || vehicle === 'bike') {
    emergencyKit.push({ id: 'k_veh', name: 'Vehicle Towing Rope, jumper cables, and portable tire inflator', category: 'Vehicle Kit', price: 1200, priority: 'recommended' });
  }

  // Travel Advisor
  let travelRisk: 'Go' | 'Delay' | 'Avoid' = 'Go';
  const srcName = travelDest?.source || 'your location';
  const destName = travelDest?.dest || 'destination';

  if (riskLevel === 'Extreme') {
    travelRisk = 'Avoid';
  } else if (riskLevel === 'High' || riskLevel === 'Moderate') {
    travelRisk = 'Delay';
  } else {
    travelRisk = 'Go';
  }

  const routeAdvice = getRouteSpecificAdvice(srcName, destName, vehicle, riskLevel);
  const travelReason = routeAdvice.reason;
  const altRoutes = routeAdvice.routes;
  const altTimings = routeAdvice.timings;

  // Shopping List
  const shoppingList: GroceryItem[] = [
    { id: 's1', name: 'Bottled Mineral Water (Case of 6)', category: 'Food', price: 120, status: 'essential' },
    { id: 's2', name: 'Instant Noodles / Rolled Oats', category: 'Food', price: 220, status: 'essential' },
    { id: 's3', name: 'Paracetamol & Antihistamine Medicines', category: 'Medicine', price: 150, status: 'essential' },
    { id: 's4', name: 'Mosquito Repellent Spray/Coils', category: 'Medicine', price: 180, status: 'essential' },
    { id: 's5', name: 'Rechargeable LED Emergency Lamp', category: 'Utility', price: 450, status: 'recommended' },
    { id: 's6', name: 'Pack of AA Alkaline Batteries', category: 'Utility', price: 120, status: 'recommended' },
    { id: 's7', name: 'Waterproof Plastic Tarpaulin Sheet', category: 'Utility', price: 300, status: 'optional' }
  ];

  // Family Safety Suggestions
  const familySafety: string[] = [
    'Draw up a family communication plan detailing where to meet if split up during a flash flood event.',
    'Keep a paper list of emergency contacts in every family member\'s wallet.'
  ];
  if (profile?.hasSeniors) {
    familySafety.push('Ensure senior citizens are located in bedrooms on the upper level or elevated portions of the house.');
    familySafety.push('Keep emergency contact details of their personal physician taped to the refrigerator.');
  }
  if (profile?.hasChildren) {
    familySafety.push('Educate children to stay away from water drains, flooded ditches, and open electric junction boxes.');
    familySafety.push('Stock up on child-friendly dry snacks, board games, and drawing kits to keep them occupied during power outages.');
  }
  if (profile?.hasPets) {
    familySafety.push('Keep a dedicated emergency pet kit including collar tags, leash, and familiar toys to reduce stress.');
    familySafety.push('Identify pet-friendly emergency shelters or boarding points in advance.');
  }

  // Home Safety Inspection
  const homeInspection: ChecklistItem[] = [
    { id: 'h1', text: 'Clear leaves and garbage debris from roof gutters and storm drains.', priority: 'high' },
    { id: 'h2', text: 'Check for any exposed electric wires or loose cables in balconies and gardens; tape them up.', priority: 'high' },
    { id: 'h3', text: 'Ensure LPG gas cylinder regulator is switched off if leaving the house or during severe storms.', priority: 'high' },
    { id: 'h4', text: 'Trim overgrown tree branches close to windows or overhead electricity cables.', priority: 'medium' },
    { id: 'h5', text: 'Store sandbags near independent house gates to redirect low-level street water pooling.', priority: 'medium' }
  ];

  // Emergency Contacts
  const emergencyContacts: ContactItem[] = [
    { name: 'National Emergency Response', phone: '112', category: 'General' },
    { name: 'Police Helpline', phone: '100', category: 'General' },
    { name: 'Ambulance Services', phone: '102', category: 'Medical' },
    { name: 'Fire Department', phone: '101', category: 'General' },
    { name: 'Disaster Management Force (NDRF)', phone: '011-23438082', category: 'Disaster' },
    { name: 'Municipal Helpline (Storm/Waterlogging)', phone: '1916', category: 'Municipal' },
    { name: 'Power Board Spark / Outage Dept', phone: '19121', category: 'Electricity' },
    { name: 'Stray Animal Rescue Helpline', phone: '9820001111', category: 'Animal Support' }
  ];

  // Weather forecasts & Risk chart data
  const chartsData = [
    { time: '08:00 AM', risk: Math.max(10, riskScore - 15), rainChance: Math.max(20, rainProb - 20) },
    { time: '11:00 AM', risk: Math.max(10, riskScore - 5), rainChance: Math.max(20, rainProb - 5) },
    { time: '02:00 PM', risk: riskScore, rainChance: rainProb },
    { time: '05:00 PM', risk: Math.min(100, riskScore + 8), rainChance: Math.min(100, rainProb + 5) },
    { time: '08:00 PM', risk: Math.min(100, riskScore + 5), rainChance: Math.min(100, rainProb + 8) },
    { time: '11:00 PM', risk: Math.max(20, riskScore - 10), rainChance: Math.max(30, rainProb - 10) }
  ];

  // Daily alerts
  const alerts: string[] = [];
  if (riskLevel === 'Extreme') {
    alerts.push(`RED ALERT: Heavy to very heavy rain (exceeding 200mm) forecast in ${city} over the next 24 hours. High risk of localized flooding.`);
    alerts.push(`FLASH FLOOD WARNING: Low-lying zones in ${city} are experiencing active water accumulation. Evacuate if ground floors flood.`);
  } else if (riskLevel === 'High') {
    alerts.push(`ORANGE ALERT: Strong gusty winds (up to 55 km/h) and severe rain spells expected. Avoid standing near weak structures.`);
  } else if (riskLevel === 'Moderate') {
    alerts.push(`YELLOW ALERT: Thunderstorm warning with moderate rainfall. Drive with caution due to slippery road conditions.`);
  }

  const travelAdvice: TravelAdvice = {
    riskLevel: travelRisk,
    reasoning: travelReason,
    alternateRoutes: altRoutes,
    alternateTimings: altTimings,
    trafficStatus: riskLevel === 'Extreme' ? 'Gridlocked' : riskLevel === 'High' ? 'Heavy' : riskLevel === 'Moderate' ? 'Medium' : 'Low'
  };

  return {
    weather: {
      temp,
      tempMin: temp - 2,
      tempMax: temp + 3,
      condition: rainProb > 85 ? 'Thunderstorm' : rainProb > 70 ? 'Heavy Rain' : rainProb > 40 ? 'Rain' : 'Drizzle',
      humidity: Math.min(100, 75 + (cityHash % 20)),
      windSpeed,
      visibility: rainProb > 85 ? 1.5 : rainProb > 70 ? 3 : 6,
      uvIndex: rainProb > 70 ? 2 : 5,
      aqi: 35 + (cityHash % 60),
      rainProbability: rainProb,
      lightningChance
    },
    riskAssessment: {
      riskScore,
      riskLevel,
      headline: riskLevel === 'Extreme' ? `Extreme caution advised in ${city}. Heavy thunderstorm and flood risk active.` :
                riskLevel === 'High' ? `Elevated risk warning in ${city}. Prepare emergency power and travel advisories.` :
                riskLevel === 'Moderate' ? `Moderate weather alerts. Standard preparedness recommended.` :
                `Weather in ${city} is currently stable. Keep monitoring notifications.`,
      chartsData
    },
    preparednessPlan: {
      beforeRain,
      duringRain,
      afterRain
    },
    emergencyKit,
    travelAdvice,
    shoppingList,
    familySafety,
    homeInspection,
    emergencyContacts,
    dailySummary: {
      morning: `Good Morning, ${name}. ${city} is under a ${riskLevel} risk rating today with ${rainProb}% rain probability. Plan your tasks indoors. Ensure emergency devices are plugged in and charged.`,
      evening: `Evening Update: Wind speeds are averaging ${windSpeed} km/h with active ${rainProb > 70 ? 'heavy precipitation' : 'showers'}. Road conditions are sub-optimal. Stay secure indoors.`,
      tomorrow: `Forecast for Tomorrow: Rainfall risk remains ${riskLevel}. We recommend checking your home inspection drains and keeping the emergency kit checklist handy.`
    },
    alerts,
    tips: [
      'Boil tap water for at least 5 minutes before drinking to avoid waterborne cholera risks.',
      'Unplug routers and appliances during lightning strikes to avoid circuit blowouts.',
      'Do not park vehicles under old, large trees or next to overhead high-tension electricity lines.',
      'Place plastic sheets over cardboard boxes containing documents on the floor.'
    ]
  };
}

// Generate Chat Response dynamically
export function generateChatResponse(userMessage: string, profile: UserProfile | null, currentLang: string): string {
  const msg = userMessage.toLowerCase();
  const city = profile?.city || 'Mumbai';
  const name = profile?.name || 'Citizen';
  const vehicle = profile?.vehicleType || 'car';

  const defaultReplies: { [lang: string]: string } = {
    en: `Hello ${name}, I am your MonsoonShield AI assistant. I can help you with travel safety, emergency kits, home drainage inspection, and real-time weather reports for ${city}. Please ask me specific questions like "Can I travel?", "What should be in my kit?", or "SOS numbers".`,
    hi: `नमस्ते ${name}, मैं आपका मानसूनशील्ड एआई सहायक हूं। मैं ${city} के लिए यात्रा सुरक्षा, आपातकालीन किट, घरेलू जल निकासी और मौसम रिपोर्ट में आपकी मदद कर सकता हूं। कृपया मुझसे विशिष्ट प्रश्न पूछें।`,
    mr: `नमस्कार ${name}, मी आपला मान्सूनशील्ड एआय सहाय्यक आहे. मी ${city} साठी प्रवास सुरक्षा, आपत्कालीन किट आणि हवामान अहवालात मदत करू शकतो.`,
    ta: `வணக்கம் ${name}, நான் உங்கள் மான்சூன்ஷீல்ட் AI உதவியாளர். நான் உங்களுக்கு பயண பாதுகாப்பு, அவசர கிட்கள் மற்றும் வானிலை அறிக்கைகளில் உதவ முடியும்.`,
    te: `నమస్తే ${name}, నేను మీ మోన్సూన్‌షీల్డ్ AI సహాయకుడిని. ప్రయాణ భద్రత, అత్యవసర కిట్లు మరియు వాతావరణ నివేదికలలో నేను మీకు సహాయం చేయగలను.`,
    kn: `ನಮಸ್ತೆ ${name}, ನಾನು ನಿಮ್ಮ ಮಾನ್ಸೂನ್‌ಶೀಲ್ಡ್ AI ಸಹಾಯಕ. ಪ್ರಯಾಣದ ಸುರಕ್ಷತೆ ಮತ್ತು ತುರ್ತು ಕಿಟ್‌ಗಳ ಬಗ್ಗೆ ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.`,
    gu: `નમસ્તે ${name}, હું તમારો મોનસૂનશીલ્ડ AI સહાયક છું. પ્રવાસ સુરક્ષા, ઇમરજન્સી કીટ અને હવામાન અહેવાલમાં હું મદદ કરી શકું છું.`,
    bn: `নমস্কার ${name}, আমি আপনার মৌসুমীঢাল AI সহকারী। আমি আপনাকে ভ্রমণ নিরাপত্তা, জরুরি কিট এবং আবহাওয়ার রিপোর্টে সাহায্য করতে পারি।`
  };

  const currentT = defaultReplies[currentLang] || defaultReplies['en'];

  if (msg.includes('travel') || msg.includes('road') || msg.includes('go out') || msg.includes('route')) {
    if (msg.includes('today') || msg.includes('now')) {
      return currentLang === 'hi'
        ? `यात्रा चेतावनी: ${city} में जलभराव का खतरा है। यदि आप ${vehicle} से जा रहे हैं, तो निचले सबवे से बचें। घर पर रहना सबसे सुरक्षित विकल्प है।`
        : `Travel advisory for ${city}: High risk of minor clogging. If commuting by ${vehicle}, avoid underpasses and keep headlights on. The safest option is to postpone non-essential trips.`;
    }
    return `To get detailed route safety advice, use our 'Travel Advisor' tab. It evaluates flood-prone corridors between your source and destination and calculates your risk level (Go/Delay/Avoid).`;
  }

  if (msg.includes('kit') || msg.includes('pack') || msg.includes('grocery') || msg.includes('item')) {
    let itemsText = '1. First Aid Kit\n2. Power Bank\n3. Bottled Water\n4. Flashlight & Batteries\n5. Dry snacks';
    if (profile?.hasPets) itemsText += '\n6. Pet food & medicine';
    if (profile?.hasSeniors) itemsText += '\n7. Senior citizens medicines (7-day supply)';
    
    return currentLang === 'hi'
      ? `आपके आपातकालीन किट के लिए आवश्यक वस्तुएं:\n${itemsText}\n\nविस्तृत खरीदारी सूची के लिए कृपया 'Emergency Kit' टैब पर जाएं।`
      : `Essential items for your emergency kit in ${city}:\n${itemsText}\n\nTo manage your complete grocery and medical packing checklist, navigate to the 'Emergency Kit' section in the sidebar.`;
  }

  if (msg.includes('shelter') || msg.includes('hospital') || msg.includes('police') || msg.includes('camp')) {
    return `I can locate emergency relief shelters, pet care shelters, hospitals, and pharmacies near you. Open the 'Risk Map' tab in the dashboard to view safety zones and evacuation routes.`;
  }

  if (msg.includes('electricity') || msg.includes('power') || msg.includes('outage') || msg.includes('light')) {
    return `During power cuts:\n- Unplug heavy home appliances to prevent damage from power surges when electricity returns.\n- Keep your mobile phones on 'Battery Saver' mode.\n- Use LED torches instead of candles to avoid fire hazards.`;
  }

  if (msg.includes('emergency') || msg.includes('number') || msg.includes('phone') || msg.includes('contact') || msg.includes('sos')) {
    return `Here are key emergency helplines:\n- National Emergency Response: 112\n- Disaster Management (NDRF): 011-23438082\n- Municipal Corporation: 1916\n- Power Spark Outages: 19121\n\nGo to the 'SOS Dashboard' tab for one-click copy options and numbers for animal rescue and fire departments.`;
  }

  if (msg.includes('translate') || msg.includes('alert')) {
    return `You can switch languages instantly at the top right header. I support English, Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati, and Bengali. All warnings will translate to your preferred language.`;
  }

  if (msg.includes('prepare') || msg.includes('what should i do')) {
    return `Monsoon preparation checklist for ${city}:\n- Clear balconies of pooling water.\n- Fix loose window panes.\n- Charge power banks.\n- Fill up water bottles.\n\nOpen 'Preparedness Plan' to check off tasks in Before, During, and After rain categories.`;
  }

  return currentT;
}
