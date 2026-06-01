import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/login", form);
      onLogin(data.user);
      navigate("/supplier");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={submit}
        className="bg-white p-6 rounded w-full max-w-sm border"
      >
        <h1 className="text-2xl font-bold text-center text-slate-800">SCMS Login</h1>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <input
          className="w-full border p-2 rounded mt-2"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          type="password"
          className="w-full border p-2 rounded mt-2"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="w-full bg-slate-800 text-white py-2 rounded mt-3">
          Login
        </button>
        <p className="text-xs text-center text-slate-500 mt-2">
          Default account: admin / admin123
        </p>
      </form>
    </div>
  );
}
