import { NextRequest, NextResponse } from 'next/server';
import { generateAIResponse } from '@/lib/mock-data';

export async function POST(req: NextRequest) {
  try {
    const { source, destination, travelTime, vehicle, profile } = await req.json();
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const prompt = `
          Perform a weather-aware travel safety risk assessment for a trip during monsoon season.
          
          Route Details:
          - Source: ${source}
          - Destination: ${destination}
          - Estimated Time: ${travelTime}
          - Mode of Transport: ${vehicle}
          - User Home City: ${profile?.city || 'not specified'}

          Current Weather Risk:
          - User Profile context: ${JSON.stringify(profile)}

          Return a JSON object indicating travel risk. Do not output markdown code blocks or wrapper text, just the raw JSON object conforming to this schema:
          {
            "travelAdvice": {
              "riskLevel": "Go" | "Delay" | "Avoid",
              "reasoning": "Detailed explanation of weather hazards, waterlogging hotspots, or safety precautions.",
              "alternateRoutes": ["Route Option 1", "Route Option 2"],
              "alternateTimings": "Recommended time slot to start travel",
              "trafficStatus": "Low" | "Medium" | "Heavy" | "Gridlocked"
            }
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
          const data = await geminiRes.json();
          const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (jsonText) {
            const parsed = JSON.parse(jsonText.trim());
            return NextResponse.json(parsed);
          }
        }
      } catch (err) {
        console.error('Failed to call Gemini API in Travel Route, falling back to mock:', err);
      }
    }

    // Use mock generator
    const mockFull = generateAIResponse(profile, { source, dest: destination, vehicle });
    return NextResponse.json({ travelAdvice: mockFull.travelAdvice });
  } catch (error: any) {
    console.error('Error in Travel route:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}
