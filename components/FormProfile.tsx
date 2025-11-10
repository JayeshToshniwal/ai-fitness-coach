'use client'

import { useState } from 'react'

export default function FormProfile({ onGenerate }: { onGenerate: (profile: any) => void }) {
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'male',
    height: '',
    weight: '',
    goal: 'Weight Loss',
    level: 'Beginner',
    diet: 'Veg',
    location: 'Home',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onGenerate(form)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white shadow p-4 rounded-lg space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} className="border p-2 rounded" />
        <input name="age" type="number" placeholder="Age" value={form.age} onChange={handleChange} className="border p-2 rounded" />
        <select name="gender" value={form.gender} onChange={handleChange} className="border p-2 rounded">
          <option>male</option>
          <option>female</option>
          <option>other</option>
        </select>
        <input name="height" type="number" placeholder="Height (cm)" value={form.height} onChange={handleChange} className="border p-2 rounded" />
        <input name="weight" type="number" placeholder="Weight (kg)" value={form.weight} onChange={handleChange} className="border p-2 rounded" />
        <select name="goal" value={form.goal} onChange={handleChange} className="border p-2 rounded">
          <option>Weight Loss</option>
          <option>Muscle Gain</option>
          <option>Maintain</option>
        </select>
        <select name="level" value={form.level} onChange={handleChange} className="border p-2 rounded">
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        <select name="diet" value={form.diet} onChange={handleChange} className="border p-2 rounded">
          <option>Veg</option>
          <option>Non-Veg</option>
          <option>Vegan</option>
          <option>Keto</option>
        </select>
      </div>

      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        Generate Plan
      </button>
    </form>
  )
}
