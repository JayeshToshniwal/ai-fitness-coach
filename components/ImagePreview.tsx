"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function ImagePreview() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setImageBase64(null);

    try {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();
      console.log("🔍 API Response:", data);

      if (!data.success) throw new Error(data.message);

      setImageBase64(data.imageBase64);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center mt-10 space-y-6">
      <h2 className="text-2xl font-semibold text-white">🖼️ Nano Banana Image Generator</h2>

      <div className="flex space-x-2">
        <input
          type="text"
          placeholder="e.g. Barbell Squat or Grilled Chicken Salad"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-80 px-3 py-2 rounded bg-gray-800 text-white outline-none focus:ring-2 focus:ring-green-400"
        />
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate"}
        </button>
      </div>

      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="w-8 h-8 border-4 border-t-transparent border-green-400 rounded-full"
        />
      )}

      {error && <p className="text-red-400">{error}</p>}

     {imageBase64 && (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3 }}
    className="mt-6 bg-gray-900 border border-gray-700 rounded-xl p-4 shadow-lg"
  >
    <img
      src={`data:image/png;base64,${imageBase64}`}
      alt="Generated AI Illustration"
      onError={(e) => {
        console.error("❌ Image failed to render");
        (e.target as HTMLImageElement).style.display = "none";
      }}
      className="rounded-lg w-80 h-80 object-contain"
    />

    <div className="flex justify-center gap-3 mt-3">
      <a
        href={`data:image/png;base64,${imageBase64}`}
        download={`ai-${query.replace(/\s+/g, "-")}.png`}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
      >
        ⤓ Download
      </a>
      <a
        href={`data:image/png;base64,${imageBase64}`}
        target="_blank"
        rel="noreferrer"
        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded"
      >
        🔍 View Full
      </a>
    </div>
  </motion.div>
)}

    </div>
  );
}
