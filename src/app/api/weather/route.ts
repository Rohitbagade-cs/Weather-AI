import { NextRequest, NextResponse } from 'next/server';
import { generateAIResponse } from '@/lib/mock-data';

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get('city') || 'Mumbai';
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const { profile } = await req.json();

    const openWeatherKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    let weatherData: any = null;

    // 1. Try to fetch weather if key is present
    if (openWeatherKey) {
      try {
        let weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${openWeatherKey}&units=metric`;
        if (lat && lng) {
          weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${openWeatherKey}&units=metric`;
        }
        const weatherRes = await fetch(weatherUrl);
        if (weatherRes.ok) {
          weatherData = await weatherRes.json();
        }
      } catch (err) {
        console.error('Failed fetching live weather from OpenWeatherMap:', err);
      }
    }

    // 2. Generate initial fallback/mock output
    const mockOutput = generateAIResponse(profile);

    // If we have live weather, patch it in
    if (weatherData) {
      mockOutput.weather.temp = Math.round(weatherData.main.temp);
      mockOutput.weather.tempMin = Math.round(weatherData.main.temp_min);
      mockOutput.weather.tempMax = Math.round(weatherData.main.temp_max);
      mockOutput.weather.humidity = weatherData.main.humidity;
      mockOutput.weather.windSpeed = Math.round(weatherData.wind.speed * 3.6); // convert m/s to km/h
      mockOutput.weather.visibility = (weatherData.visibility || 10000) / 1000; // convert m to km
      
      const mainCond = weatherData.weather[0]?.main?.toLowerCase() || '';
      if (mainCond.includes('thunder') || mainCond.includes('storm')) {
        mockOutput.weather.condition = 'Thunderstorm';
        mockOutput.weather.rainProbability = 95;
        mockOutput.weather.lightningChance = 80;
        mockOutput.riskAssessment.riskLevel = 'Extreme';
        mockOutput.riskAssessment.riskScore = 90;
      } else if (mainCond.includes('rain') && weatherData.rain?.['1h'] > 10) {
        mockOutput.weather.condition = 'Heavy Rain';
        mockOutput.weather.rainProbability = 90;
        mockOutput.weather.lightningChance = 50;
        mockOutput.riskAssessment.riskLevel = 'High';
        mockOutput.riskAssessment.riskScore = 75;
      } else if (mainCond.includes('rain')) {
        mockOutput.weather.condition = 'Rain';
        mockOutput.weather.rainProbability = 70;
        mockOutput.weather.lightningChance = 20;
        mockOutput.riskAssessment.riskLevel = 'Moderate';
        mockOutput.riskAssessment.riskScore = 48;
      } else if (mainCond.includes('drizzle')) {
        mockOutput.weather.condition = 'Drizzle';
        mockOutput.weather.rainProbability = 50;
        mockOutput.weather.lightningChance = 5;
        mockOutput.riskAssessment.riskLevel = 'Moderate';
        mockOutput.riskAssessment.riskScore = 35;
      } else {
        mockOutput.weather.condition = 'Clear';
        mockOutput.weather.rainProbability = 15;
        mockOutput.weather.lightningChance = 0;
        mockOutput.riskAssessment.riskLevel = 'Safe';
        mockOutput.riskAssessment.riskScore = 15;
      }
      
      mockOutput.riskAssessment.headline = `Live weather for ${city}: Temp is ${mockOutput.weather.temp}°C with ${mockOutput.weather.condition.toLowerCase()}. Risk level is evaluated as ${mockOutput.riskAssessment.riskLevel}.`;
    }

    // 3. Try to use Gemini to personalize recommendations if key is set
    if (geminiKey) {
      try {
        const prompt = `
          Analyze the following weather details and user demographic information to generate a personalized monsoon preparedness report.
          
          Weather Details for ${city}:
          - Temp: ${mockOutput.weather.temp}°C
          - Condition: ${mockOutput.weather.condition}
          - Rain Probability: ${mockOutput.weather.rainProbability}%
          - Wind Speed: ${mockOutput.weather.windSpeed} km/h
          - Risk Level: ${mockOutput.riskAssessment.riskLevel}

          User Profile:
          ${JSON.stringify(profile)}

          Generate an emergency plan and return a response in JSON format. Do not return any text before or after the JSON. Follow this exact JSON schema:
          {
            "weather": {
              "temp": number, "tempMin": number, "tempMax": number, "condition": string,
              "humidity": number, "windSpeed": number, "visibility": number, "uvIndex": number,
              "aqi": number, "rainProbability": number, "lightningChance": number
            },
            "riskAssessment": {
              "riskScore": number (0-100),
              "riskLevel": "Safe" | "Moderate" | "High" | "Extreme",
              "headline": string,
              "chartsData": [{"time": string, "risk": number, "rainChance": number}]
            },
            "preparednessPlan": {
              "beforeRain": [{"id": string, "text": string, "priority": "low"|"medium"|"high"}],
              "duringRain": [{"id": string, "text": string, "priority": "low"|"medium"|"high"}],
              "afterRain": [{"id": string, "text": string, "priority": "low"|"medium"|"high"}]
            },
            "emergencyKit": [{"id": string, "name": string, "category": string, "price": number, "priority": "essential"|"recommended"|"optional"}],
            "travelAdvice": {
              "riskLevel": "Go" | "Delay" | "Avoid",
              "reasoning": string,
              "alternateRoutes": [string],
              "alternateTimings": string,
              "trafficStatus": string
            },
            "shoppingList": [{"id": string, "name": string, "category": string, "price": number, "status": "essential"|"recommended"|"optional"}],
            "familySafety": [string],
            "homeInspection": [{"id": string, "text": string, "priority": "low"|"medium"|"high"}],
            "emergencyContacts": [{"name": string, "phone": string, "category": string}],
            "dailySummary": {"morning": string, "evening": string, "tomorrow": string},
            "alerts": [string],
            "tips": [string]
          }
        `;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' }
            })
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const jsonText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (jsonText) {
            const parsed = JSON.parse(jsonText.trim());
            return NextResponse.json(parsed);
          }
        }
      } catch (err) {
        console.error('Failed calling Gemini API. Falling back to mock generator:', err);
      }
    }

    // Default response using local mock-data engine
    return NextResponse.json(mockOutput);
  } catch (error: any) {
    console.error('Error in Weather route:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}
