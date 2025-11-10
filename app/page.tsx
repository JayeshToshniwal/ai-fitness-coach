"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ImageModal from "../components/ImageModal";
import {
  Loader2,
  Brain,
  Dumbbell,
  Salad,
  HeartPulse,
  Image as ImageIcon,
} from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [gender, setGender] = useState("");
  const [level, setLevel] = useState("");
  const [diet, setDiet] = useState("");
  const [goal, setGoal] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);

  const [modalQuery, setModalQuery] = useState<string | null>(null);
  const [modalImage, setModalImage] = useState<string | undefined>();
  const [showModal, setShowModal] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (plan) console.log("🧠 Rendered Plan:", plan);
  }, [plan]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!gender || !goal || !level || !diet) {
      alert("Please select Gender, Goal, Level, and Diet Type before generating your plan.");
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const profile = {
      name: data.name,
      age: Number(data.age),
      height_cm: Number(data.height),
      weight_kg: Number(data.weight),
      gender,
      goal,
      level,
      diet_pref: diet,
    };

    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile }),
      });

      const json = await res.json();
      if (json.data) setPlan(json.data);
      else alert("Unexpected API response");
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateImage(query: string) {
    try {
      const res = await fetch("/api/generate-fitness-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: query }),
      });

      const data = await res.json();
      if (data.imageBase64) {
        setModalQuery(query);
        setModalImage(data.imageBase64);
        setShowModal(true);
      } else {
        alert("Failed to load image.");
      }
    } catch (err) {
      console.error("Image fetch error:", err);
      alert("Error generating image.");
    }
  }

  function handleCloseModal() {
    setShowModal(false);
    setModalQuery(null);
    setModalImage(undefined);
  }

  // --- TTS Handlers (unchanged) ---
  const handleVoicePlayback = async () => {
    if (!plan) return alert("Generate a plan first!");

    const text = `
      Summary: ${plan.summary || "No summary"}
      Workout: ${plan.workout_plan
        ?.map((d: any) => `${d.day}: ${d.exercises?.map((e: any) => e.name).join(", ")}`)
        .join("; ") || "N/A"}
      Diet: ${plan.diet_plan
        ? `Breakfast - ${plan.diet_plan.breakfast?.join(", ")}, Lunch - ${plan.diet_plan.lunch?.join(", ")}, Dinner - ${plan.diet_plan.dinner?.join(", ")}`
        : "No diet"}
      Motivation: ${plan.motivation || "Keep pushing forward!"}
    `;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }

    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.play();
    setIsPlaying(true);
    audio.addEventListener("ended", () => {
      setIsPlaying(false);
      audioRef.current = null;
    });
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
      setIsPlaying(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-10">
      <motion.h1
        className="text-4xl font-bold text-center text-green-400"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        💪 AI Fitness Coach
      </motion.h1>

      {/* --- Form Section --- */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 gap-4 bg-gray-900 p-6 rounded-2xl shadow-lg w-full max-w-3xl"
      >
        <input name="name" placeholder="Name" className="input" required />
        <input name="age" type="number" placeholder="Age" className="input" required />
        <input name="height" type="number" placeholder="Height (cm)" className="input" required />
        <input name="weight" type="number" placeholder="Weight (kg)" className="input" required />

        {/* Dropdowns */}
        <Select value={gender} onValueChange={setGender}>
          <SelectTrigger className="bg-gray-800 text-white border border-gray-700 rounded-lg">
            <SelectValue placeholder="Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>

        <Select value={goal} onValueChange={setGoal}>
          <SelectTrigger className="bg-gray-800 text-white border border-gray-700 rounded-lg">
            <SelectValue placeholder="Goal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="muscle-gain">Muscle Gain</SelectItem>
            <SelectItem value="weight-loss">Weight Loss</SelectItem>
          </SelectContent>
        </Select>

        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="bg-gray-800 text-white border border-gray-700 rounded-lg">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
          </SelectContent>
        </Select>

        <Select value={diet} onValueChange={setDiet}>
          <SelectTrigger className="bg-gray-800 text-white border border-gray-700 rounded-lg">
            <SelectValue placeholder="Diet Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="veg">Vegetarian</SelectItem>
            <SelectItem value="non-veg">Non-Vegetarian</SelectItem>
          </SelectContent>
        </Select>

        <button
          type="submit"
          disabled={loading}
          className="col-span-2 bg-green-600 text-white py-2 rounded-xl hover:bg-green-700"
        >
          {loading ? <Loader2 className="animate-spin inline-block" /> : "Generate Plan"}
        </button>
      </form>

      {/* --- Generated Plan --- */}
      {plan && (
        <div className="bg-gray-800 rounded-2xl p-6 max-w-3xl w-full shadow-md">
          <h2 className="text-2xl font-semibold text-green-400 flex items-center gap-2">
            <Brain size={22} /> Summary
          </h2>
          <p className="text-gray-300 mt-2">{plan.summary}</p>

          <h3 className="text-xl font-semibold mt-4 flex items-center gap-2">
            <Dumbbell size={22} /> Workout Plan
          </h3>
          <ul className="list-disc list-inside text-gray-300">
            {plan.workout_plan?.map((day: any, idx: number) => (
              <li key={idx}>
                <b>{day.day}</b>:
                {day.exercises?.map((ex: any, i: number) => (
                  <span key={i} className="ml-3">
                    {ex.name}{" "}
                    <button
                      onClick={() => handleGenerateImage(ex.name)}
                      className="text-blue-400 hover:text-blue-300"
                    >
                      <ImageIcon size={16} />
                    </button>
                  </span>
                ))}
              </li>
            ))}
          </ul>

          <h3 className="text-xl font-semibold mt-4 flex items-center gap-2">
            <Salad size={22} /> Diet Plan
          </h3>
          {["breakfast", "lunch", "dinner"].map((meal) => (
            <div key={meal}>
              <b className="capitalize">{meal}:</b>
              <ul className="ml-6 list-disc">
                {plan.diet_plan[meal]?.map((item: string, i: number) => (
                  <li key={i} className="flex items-center gap-2">
                    {item}
                    <button
                      onClick={() => handleGenerateImage(item)}
                      className="text-blue-400 hover:text-blue-300"
                    >
                      <ImageIcon size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p className="mt-4 text-green-400 italic flex items-center gap-2">
            <HeartPulse size={20} /> {plan.motivation}
          </p>

          <div className="mt-4 flex gap-3">
            <button
              onClick={handleVoicePlayback}
              className="bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700"
            >
              🔊 Read My Plan
            </button>
            {isPlaying && (
              <button
                onClick={handleStop}
                className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700"
              >
                ⏹ Stop
              </button>
            )}
          </div>
        </div>
      )}

      {/* --- Image Modal --- */}
      {showModal && (
        <ImageModal
          query={modalQuery || ""}
          imageBase64={modalImage}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
