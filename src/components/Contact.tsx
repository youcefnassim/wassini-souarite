"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle, Loader2, Sparkles } from "lucide-react";

const INITIAL_FORM = {
  name: "",
  email: "",
  company: "",
  subject: "",
  message: "",
  website: "",
};

export default function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    if (errorMessage) setErrorMessage("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject ||
      !formData.message.trim()
    ) {
      setErrorMessage(
        "Please fill in all required fields (Name, Email, Inquiry Type, Message)."
      );
      return;
    }

    setErrorMessage("");
    setStatus("submitting");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error ?? "Unable to send message right now. Please try again.");
        setStatus("idle");
        return;
      }

      setStatus("success");
      setFormData(INITIAL_FORM);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setStatus("idle"), 6000);
    } catch {
      setErrorMessage("Network error — please check your connection and try again.");
      setStatus("idle");
    }
  };

  return (
    <section id="contact" className="py-28 px-6 md:px-12 relative overflow-hidden">
      {/* Lightweight Radial Glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(230,57,70,0.10) 0%, rgba(76,201,240,0.08) 45%, transparent 70%)",
        }}
      />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Centered Glassmorphism Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="glass-panel p-8 sm:p-12 md:p-16 rounded-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden"
        >
          {/* Decorative Corner Glow */}
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-56 h-56 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle, rgba(230,57,70,0.28) 0%, transparent 70%)" }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-24 w-56 h-56 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle, rgba(76,201,240,0.22) 0%, transparent 70%)" }}
          />

          {/* Section Headers */}
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono uppercase tracking-widest text-[#4CC9F0] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{"// Direct Inquiries"}</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold font-heading tracking-tight text-white mb-4">
              Let&apos;s Work{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E63946] to-[#4CC9F0]">
                Together.
              </span>
            </h2>
            <p className="text-base sm:text-lg text-[#B5B5B5] max-w-2xl mx-auto font-light leading-relaxed">
              Interested in collaborations, keynote speaking events, brand sponsorships, or media appearances? Send a message directly to Wassini Souarite&apos;s team.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-[#E63946]/20 border border-[#E63946] text-white text-sm text-center font-medium">
              {errorMessage}
            </div>
          )}

          {/* Success Notification */}
          <AnimatePresence>
            {status === "success" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-[#111111] to-[#1B1B1B] border border-[#4CC9F0] text-center flex flex-col items-center shadow-[0_0_30px_rgba(76,201,240,0.3)]"
              >
                <CheckCircle className="w-12 h-12 text-[#4CC9F0] mb-3 animate-bounce" />
                <h3 className="text-xl font-bold font-heading text-white">Message Sent Successfully!</h3>
                <p className="text-sm text-[#B5B5B5] mt-1 max-w-md">
                  Thank you for reaching out. Wassini Souarite&apos;s management team will review your inquiry and respond within 24–48 hours.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Honeypot anti-spam field */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2 font-semibold">
                  Your Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full px-5 py-4 bg-[#111111] border border-white/10 rounded-2xl text-white placeholder-[#808080] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2 font-semibold">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. sarah@company.com"
                  className="w-full px-5 py-4 bg-[#111111] border border-white/10 rounded-2xl text-white placeholder-[#808080] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Company / Organization */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2 font-semibold">
                  Company / University
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="e.g. Harvard University / Nike"
                  className="w-full px-5 py-4 bg-[#111111] border border-white/10 rounded-2xl text-white placeholder-[#808080] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2 font-semibold">
                  Inquiry Type *
                </label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 bg-[#111111] border border-white/10 rounded-2xl text-white focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all cursor-pointer"
                >
                  <option value="" disabled className="bg-[#111111] text-[#808080]">
                    Select subject...
                  </option>
                  <option value="Keynote Speaking" className="bg-[#111111]">
                    Keynote Speaking / Panel
                  </option>
                  <option value="Brand Collaboration" className="bg-[#111111]">
                    Brand Collaboration / Sponsorship
                  </option>
                  <option value="Media & Press" className="bg-[#111111]">
                    Media Appearance / Documentary Interview
                  </option>
                  <option value="General Inquiry" className="bg-[#111111]">
                    General Inquiry / Fan Message
                  </option>
                </select>
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#B5B5B5] mb-2 font-semibold">
                Your Message *
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                minLength={10}
                placeholder="Share details about your event, dates, project goals, or ideas..."
                className="w-full px-5 py-4 bg-[#111111] border border-white/10 rounded-2xl text-white placeholder-[#808080] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all resize-none"
                required
              />
            </div>

            {/* Large Submit Button */}
            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full py-5 rounded-2xl bg-[#E63946] hover:bg-[#d02c39] disabled:opacity-50 text-white font-bold text-lg tracking-wide transition-all duration-300 shadow-[0_0_30px_rgba(230,57,70,0.5)] hover:shadow-[0_0_45px_rgba(230,57,70,0.8)] flex items-center justify-center gap-3 active:scale-[0.99]"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin text-white" />
                  <span>Sending Inquiry...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 text-white" />
                  <span>Transmit Inquiry to Team</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
