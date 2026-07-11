export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  city: string;
  lat?: number;
  lng?: number;
  familySize: number;
  hasChildren: boolean;
  hasSeniors: boolean;
  hasPets: boolean;
  medicalConditions: string[];
  vehicleType: 'bike' | 'car' | 'public' | 'walking';
  residenceType: 'apartment' | 'house' | 'village' | 'hostel';
  occupation: string;
  preferredLanguage: string;
  emergencyContact: string;
  bloodGroup: string;
  specialNeeds: string;
}

export interface TravelAdvisorLog {
  id: string;
  timestamp: string;
  source: string;
  destination: string;
  travelTime: string;
  vehicle: string;
  riskLevel: 'Go' | 'Delay' | 'Avoid';
  advice: string;
  routeDetails?: string;
}

export interface PreparednessPlanState {
  completedItems: string[]; // List of task IDs checked off
}

export interface EmergencyKitState {
  purchasedItems: string[]; // List of item IDs checked off
}

export interface CommunityPost {
  id: string;
  type: 'request' | 'offer';
  author: string;
  contact: string;
  itemCategory: 'food' | 'medicine' | 'shelter' | 'volunteer' | 'other';
  details: string;
  location: string;
  timestamp: string;
}

const isClient = () => typeof window !== 'undefined';

export const storage = {
  getProfile: (): UserProfile | null => {
    if (!isClient()) return null;
    const data = localStorage.getItem('ms_user_profile');
    return data ? JSON.parse(data) : null;
  },

  saveProfile: (profile: UserProfile): void => {
    if (!isClient()) return;
    localStorage.setItem('ms_user_profile', JSON.stringify(profile));
  },

  getPreparedness: (): PreparednessPlanState => {
    if (!isClient()) return { completedItems: [] };
    const data = localStorage.getItem('ms_preparedness_plan');
    return data ? JSON.parse(data) : { completedItems: [] };
  },

  savePreparedness: (state: PreparednessPlanState): void => {
    if (!isClient()) return;
    localStorage.setItem('ms_preparedness_plan', JSON.stringify(state));
  },

  getEmergencyKit: (): EmergencyKitState => {
    if (!isClient()) return { purchasedItems: [] };
    const data = localStorage.getItem('ms_emergency_kit');
    return data ? JSON.parse(data) : { purchasedItems: [] };
  },

  saveEmergencyKit: (state: EmergencyKitState): void => {
    if (!isClient()) return;
    localStorage.setItem('ms_emergency_kit', JSON.stringify(state));
  },

  getTravelHistory: (): TravelAdvisorLog[] => {
    if (!isClient()) return [];
    const data = localStorage.getItem('ms_travel_history');
    return data ? JSON.parse(data) : [];
  },

  addTravelLog: (log: Omit<TravelAdvisorLog, 'id' | 'timestamp'>): TravelAdvisorLog => {
    const fullLog: TravelAdvisorLog = {
      ...log,
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toISOString()
    };
    if (isClient()) {
      const logs = storage.getTravelHistory();
      localStorage.setItem('ms_travel_history', JSON.stringify([fullLog, ...logs]));
    }
    return fullLog;
  },

  deleteTravelLog: (id: string): void => {
    if (!isClient()) return;
    const logs = storage.getTravelHistory().filter(l => l.id !== id);
    localStorage.setItem('ms_travel_history', JSON.stringify(logs));
  },

  getCommunityPosts: (): CommunityPost[] => {
    if (!isClient()) return [];
    const data = localStorage.getItem('ms_community_posts');
    if (!data) {
      // Seed default community help entries if empty
      const defaultPosts: CommunityPost[] = [
        {
          id: 'seed-1',
          type: 'offer',
          author: 'Amit Sharma',
          contact: '+91 98765 43210',
          itemCategory: 'food',
          details: 'Have packed dry food items (biscuits, energy bars, water bottles) for 10 families. Available for pickup in Sector 4.',
          location: 'Sector 4, Community Hall',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
        },
        {
          id: 'seed-2',
          type: 'request',
          author: 'Priya Patil',
          contact: '+91 87654 32109',
          itemCategory: 'medicine',
          details: 'Need insulin and blood pressure medicines for my grandmother. Nearby roads are waterlogged.',
          location: 'Block C-12, Green Glen Layout',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
        },
        {
          id: 'seed-3',
          type: 'offer',
          author: 'Vikram Singh',
          contact: '+91 76543 21098',
          itemCategory: 'volunteer',
          details: 'Have a 4x4 SUV. Can assist in rescue operations or delivering items to flooded parts of the city.',
          location: 'Indiranagar Main Road',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
        }
      ];
      localStorage.setItem('ms_community_posts', JSON.stringify(defaultPosts));
      return defaultPosts;
    }
    return JSON.parse(data);
  },

  addCommunityPost: (post: Omit<CommunityPost, 'id' | 'timestamp'>): CommunityPost => {
    const fullPost: CommunityPost = {
      ...post,
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toISOString()
    };
    if (isClient()) {
      const posts = storage.getCommunityPosts();
      localStorage.setItem('ms_community_posts', JSON.stringify([fullPost, ...posts]));
    }
    return fullPost;
  },

  deleteCommunityPost: (id: string): void => {
    if (!isClient()) return;
    const posts = storage.getCommunityPosts().filter(p => p.id !== id);
    localStorage.setItem('ms_community_posts', JSON.stringify(posts));
  },

  clearAll: (): void => {
    if (!isClient()) return;
    localStorage.removeItem('ms_user_profile');
    localStorage.removeItem('ms_preparedness_plan');
    localStorage.removeItem('ms_emergency_kit');
    localStorage.removeItem('ms_travel_history');
    localStorage.removeItem('ms_community_posts');
  }
};
