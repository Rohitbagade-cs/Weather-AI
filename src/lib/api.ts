import { UserProfile, TravelAdvisorLog } from './storage';
import { AIResponseJSON, WeatherInfo } from './mock-data';

export interface WeatherParams {
  city: string;
  lat?: number;
  lng?: number;
}

export const api = {
  getWeatherAndRisk: async (params: WeatherParams, profile: UserProfile | null): Promise<AIResponseJSON> => {
    try {
      const query = new URLSearchParams();
      query.set('city', params.city);
      if (params.lat) query.set('lat', params.lat.toString());
      if (params.lng) query.set('lng', params.lng.toString());
      
      const res = await fetch(`/api/weather?${query.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile })
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch weather data');
      }
      return await res.json();
    } catch (error) {
      console.warn('Weather API failed, utilizing client-side mock-data fallback:', error);
      // Client-side fallback if route is broken or offline
      const { generateAIResponse } = await import('./mock-data');
      return generateAIResponse(profile);
    }
  },

  getTravelAdvice: async (source: string, destination: string, travelTime: string, vehicle: string, profile: UserProfile | null): Promise<AIResponseJSON['travelAdvice']> => {
    try {
      const res = await fetch('/api/travel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, destination, travelTime, vehicle, profile })
      });
      if (!res.ok) {
        throw new Error('Failed to fetch travel advice');
      }
      const data = await res.json();
      return data.travelAdvice;
    } catch (error) {
      console.warn('Travel API failed, utilizing client-side mock-data fallback:', error);
      const { generateAIResponse } = await import('./mock-data');
      return generateAIResponse(profile, { source, dest: destination, vehicle }).travelAdvice;
    }
  },

  sendChatMessage: async (message: string, profile: UserProfile | null, language: string): Promise<string> => {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, profile, language })
      });
      if (!res.ok) {
        throw new Error('Failed to send message');
      }
      const data = await res.json();
      return data.reply;
    } catch (error) {
      console.warn('Chat API failed, utilizing client-side mock-data fallback:', error);
      const { generateChatResponse } = await import('./mock-data');
      return generateChatResponse(message, profile, language);
    }
  }
};
