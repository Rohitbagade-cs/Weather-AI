import { NextRequest, NextResponse } from 'next/server';
import { generateChatResponse } from '@/lib/mock-data';

export async function POST(req: NextRequest) {
  try {
    const { message, profile, language } = await req.json();
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const systemPrompt = `
          You are MonsoonShield AI, a conversational preparedness and emergency assistant.
          The user's current city is ${profile?.city || 'not specified'}.
          Their profile: ${JSON.stringify(profile)}.
          The user is messaging you in language: ${language || 'English'}.
          Provide short, actionable, structured safety recommendations.
          Keep your response brief (maximum 3-4 paragraphs or clear bullet points).
          Always reply in the user's selected language: ${language}.
        `;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }] }
              ]
            })
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return NextResponse.json({ reply: reply.trim() });
          }
        }
      } catch (err) {
        console.error('Failed to call Gemini API in Chat, falling back to mock:', err);
      }
    }

    const fallbackReply = generateChatResponse(message, profile, language);
    return NextResponse.json({ reply: fallbackReply });
  } catch (error: any) {
    console.error('Error in Chat route:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}
