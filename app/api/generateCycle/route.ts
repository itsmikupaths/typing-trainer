import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(request: Request) {
  try {
    // Get your API key from env (keep it secret)
    const apiKey = process.env.GEMINI_API_KEY!;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing API key" }, { status: 500 });
    }

    // Parse prompt from body
    const { prompt } = await request.json();

    // Initialize Google Gemini client
    const ai = new GoogleGenAI({ apiKey });

    // Generate text
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // use free‑tier compatible model
      contents: [prompt],
    });

    // Gemini returns text in response structure
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

    return NextResponse.json({ text });
  } catch (err) {
    console.error("Gemini error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
