import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    // ✅ Use the correct Imagen model
    const model = genAI.getGenerativeModel({ model: "imagen-3.0" });

    // Gemini image generation requires just the text — no role property
    const result = await model.generateContent(prompt);

    // ✅ Safely extract Base64 image data
    const imageData =
      result?.response?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!imageData) {
      throw new Error("No image data returned from Gemini Imagen model");
    }

    return NextResponse.json({ imageBase64: imageData });
  } catch (error: any) {
    console.error("❌ Image generation error:", error);
    return NextResponse.json(
      { error: "Image generation failed", details: String(error) },
      { status: 500 }
    );
  }
}
