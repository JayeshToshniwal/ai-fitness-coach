import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { profile } = await req.json();

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
    });

    const prompt = `
      Generate a detailed personalized fitness plan as valid JSON for the following profile:
      Name: ${profile.name}
      Age: ${profile.age}
      Height (cm): ${profile.height_cm}
      Weight (kg): ${profile.weight_kg}
      Gender: ${profile.gender}
      Fitness Level: ${profile.level}
      Fitness Goal: ${profile.goal}
      Diet Preference: ${profile.diet_pref}

      The JSON must include:
      {
        "summary": "...",
        "workout_plan": [
          { "day": "Day 1", "exercises": [ { "name": "...", "sets": 3, "reps": 10 } ] },
          ...
        ],
        "diet_plan": {
          "breakfast": ["..."],
          "lunch": ["..."],
          "dinner": ["..."]
        },
        "motivation": "..."
      }

      Return *only* JSON without Markdown formatting or backticks.
    `;

    // 🧠 Call Gemini model
    const result = await model.generateContent(prompt);

    // 🧩 Extract text safely
    let text: string =
      (result as any)?.response?.text?.() ||
      (result as any)?.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      JSON.stringify(result);

    // 🧹 Clean text (remove markdown fences if any)
    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // ✅ Try to parse JSON
    try {
      const data = JSON.parse(cleanedText);
      return NextResponse.json({ success: true, data });
    } catch (err) {
      console.error("⚠️ Failed to parse JSON:", err);
      console.warn("Raw model output:", cleanedText);

      // Fallback for debugging
      return NextResponse.json({ success: false, raw: cleanedText });
    }
  } catch (error) {
    console.error("❌ API /generate error:", error);
    return NextResponse.json({ success: false, error: String(error) });
  }
}
