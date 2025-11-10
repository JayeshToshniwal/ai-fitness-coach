"use client";
import React from "react";

interface ImageModalProps {
  imageBase64?: string;
  query?: string;
  onClose: () => void;
}

export default function ImageModal({ imageBase64, query, onClose }: ImageModalProps) {
  if (!imageBase64) return null;

  const imageSrc = `data:image/png;base64,${imageBase64}`;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50">
      <div className="relative bg-gray-800 p-4 rounded-xl shadow-lg max-w-3xl">
        <button
          className="absolute top-2 right-2 text-white text-lg hover:text-red-500"
          onClick={onClose}
        >
          ✖
        </button>

        {query && (
          <p className="text-gray-300 mb-2 text-center italic">“{query}”</p>
        )}

        <img
          src={imageSrc}
          alt={query || "Generated Image"}
          className="max-w-full max-h-[80vh] rounded-lg"
        />
      </div>
    </div>
  );
}
