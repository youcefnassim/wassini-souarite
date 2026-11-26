"use client";

import React, { useState, useRef, FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

function getSafeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/admin";
  }
  return raw;
}

export default function LoginAdminPage() {
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirectPath(searchParams.get("from"));

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const usernameRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Please fill in both fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Login failed.");
        setPassword("");
        setLoading(false);
        usernameRef.current?.focus();
      } else {
        // Full browser navigation ensures the new HttpOnly session cookie is sent
        // cleanly without hitting stale Next.js Client Router redirect caches.
        window.location.assign(redirectTo);
      }
    } catch {
      setError("Network error – please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] flex items-center justify-center px-4">
      {/* Subtle radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(230,57,70,0.10) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#E63946]/15 border border-[#E63946]/30 mb-4">
            <ShieldCheck className="w-7 h-7 text-[#E63946]" />
          </div>
          <h1 className="text-2xl font-extrabold font-heading text-white tracking-tight">
            Admin Access
          </h1>
          <p className="text-sm text-[#808080] mt-1">Restricted area – authorised users only</p>
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-[#111111] border border-white/10 rounded-2xl p-8 shadow-2xl space-y-5"
        >
          {error && (
            <div className="text-sm text-white bg-[#E63946]/20 border border-[#E63946]/50 rounded-xl px-4 py-3 text-center">
              {error}
            </div>
          )}

          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2"
            >
              Username
            </label>
            <input
              ref={usernameRef}
              id="username"
              type="text"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full px-4 py-3 bg-[#1B1B1B] border border-white/10 rounded-xl text-white placeholder-[#555] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all text-sm"
              required
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 pr-11 bg-[#1B1B1B] border border-white/10 rounded-xl text-white placeholder-[#555] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all text-sm"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#808080] hover:text-white transition-colors p-1"
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#E63946] hover:bg-[#d02c39] disabled:opacity-50 text-white font-bold tracking-wide transition-all duration-300 shadow-[0_0_20px_rgba(230,57,70,0.4)] hover:shadow-[0_0_30px_rgba(230,57,70,0.6)] flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating…</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[#444] mt-6">
          americanadz.com · Admin Panel
        </p>
      </div>
    </div>
  );
}

