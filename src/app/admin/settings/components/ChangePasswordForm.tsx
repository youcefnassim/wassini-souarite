"use client";

import React, { useState, FormEvent } from "react";
import { Eye, EyeOff, Loader2, KeyRound } from "lucide-react";

const FIELD_CLASS =
  "w-full px-4 py-3 pr-11 bg-[#0D0D0D] border border-white/10 rounded-xl text-white placeholder-[#444] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all text-sm";
const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-wider text-[#808080] mb-1.5 font-semibold";

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update password.");
      } else {
        setSuccess("Password updated successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setError("Network error – please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[#111111] border border-white/8 rounded-2xl p-6 md:p-8 space-y-5 max-w-xl"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E63946]/15 flex items-center justify-center">
            <KeyRound className="w-4 h-4 text-[#E63946]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Change Admin Password</h2>
            <p className="text-xs text-[#808080]">Minimum 8 characters</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowPasswords((v) => !v)}
          className="p-2 rounded-lg text-[#808080] hover:text-white hover:bg-white/5 transition-colors"
          aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
        >
          {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#E63946]/15 border border-[#E63946]/40 text-sm text-white">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-xl bg-[#4CC9F0]/15 border border-[#4CC9F0]/40 text-sm text-white">
          {success}
        </div>
      )}

      <div>
        <label htmlFor="current-password" className={LABEL_CLASS}>Current Password</label>
        <input
          id="current-password"
          type={showPasswords ? "text" : "password"}
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className={FIELD_CLASS}
          required
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="new-password" className={LABEL_CLASS}>New Password</label>
        <input
          id="new-password"
          type={showPasswords ? "text" : "password"}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className={FIELD_CLASS}
          required
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className={LABEL_CLASS}>Confirm New Password</label>
        <input
          id="confirm-password"
          type={showPasswords ? "text" : "password"}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={FIELD_CLASS}
          required
          disabled={loading}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E63946] hover:bg-[#d02c39] disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-[0_0_15px_rgba(230,57,70,0.3)]"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Update Password
      </button>
    </form>
  );
}

