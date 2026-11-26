import { getStorageMode } from "../../../lib/store";
import { isJwtSecretConfigured } from "../../../lib/auth";
import ChangePasswordForm from "./components/ChangePasswordForm";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function AdminSettingsPage() {
  const storageMode = getStorageMode();
  const hasJwtSecret = isJwtSecretConfigured();
  const hasEmailForwarding = Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.CONTACT_EMAIL?.trim()
  );

  const checks = [
    {
      label: "Storage Backend",
      ok: storageMode !== "ephemeral-tmp",
      detail:
        storageMode === "redis"
          ? "Upstash Redis / Vercel KV connected (persistent)"
          : storageMode === "local-fs"
          ? "Local JSON files in data/ (development mode)"
          : "Temporary /tmp fallback — connect Redis/KV on Vercel for persistence",
    },
    {
      label: "Session Signing Secret (JWT_SECRET)",
      ok: hasJwtSecret || storageMode !== "ephemeral-tmp",
      detail: hasJwtSecret
        ? "JWT_SECRET configured via environment variable"
        : storageMode === "redis"
        ? "Auto-generated persistent secret stored in Redis/KV"
        : storageMode === "local-fs"
        ? "Local secret stored in data/.jwt-secret"
        : "Set JWT_SECRET in Vercel env vars so sessions survive cold starts",
    },
    {
      label: "Email Notifications (Resend)",
      ok: hasEmailForwarding,
      detail: hasEmailForwarding
        ? `Forwarding new inquiries to ${process.env.CONTACT_EMAIL}`
        : "Optional: set RESEND_API_KEY + CONTACT_EMAIL to also receive inquiries by email (all messages are still saved in /admin/messages)",
    },
  ];

  return (
    <div className="pt-14 md:pt-0 space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Settings</h1>
        <p className="text-sm text-[#808080] mt-1">
          Security settings and deployment status.
        </p>
      </div>

      <ChangePasswordForm />

      <div className="bg-[#111111] border border-white/8 rounded-2xl p-6 max-w-xl space-y-4">
        <h2 className="text-base font-bold text-white">Environment Status</h2>
        <div className="space-y-3">
          {checks.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0D0D0D] border border-white/5"
            >
              {item.ok ? (
                <CheckCircle2 className="w-4 h-4 text-[#4CC9F0] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-semibold text-white">{item.label}</p>
                <p className="text-xs text-[#808080] mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

