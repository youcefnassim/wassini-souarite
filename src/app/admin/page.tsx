import { getDocuments, getMessages, getSpeeches, getStorageMode } from "../../lib/store";
import { isJwtSecretConfigured } from "../../lib/auth";
import { Film, Mic, Mail, ExternalLink, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const [docs, speeches, messages] = await Promise.all([
    getDocuments(),
    getSpeeches(),
    getMessages(),
  ]);

  const featured = docs.filter((d) => d.isFeatured).length;
  const unread = messages.filter((m) => !m.read).length;
  const storageMode = getStorageMode();
  const hasJwtSecret = isJwtSecretConfigured();

  return (
    <div className="pt-14 md:pt-0">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Dashboard</h1>
        <p className="text-sm text-[#808080] mt-1">Overview of your americanadz content.</p>
      </div>

      {storageMode === "ephemeral-tmp" && (
        <div className="mb-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200/90 space-y-1">
            <p className="font-semibold text-amber-300">
              Temporary storage active (Vercel without Redis/KV)
            </p>
            <p>
              Connect an Upstash Redis / Vercel KV database in Vercel Storage and add{" "}
              <code className="text-white">UPSTASH_REDIS_REST_URL</code> +{" "}
              <code className="text-white">UPSTASH_REDIS_REST_TOKEN</code>
              {!hasJwtSecret && (
                <>
                  {" "}
                  and <code className="text-white">JWT_SECRET</code>
                </>
              )}{" "}
              so documents and sessions persist across deployments.
            </p>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#111111] border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-[#E63946]/15 flex items-center justify-center">
              <Film className="w-4 h-4 text-[#E63946]" />
            </div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#808080]">
              Documents
            </span>
          </div>
          <p className="text-4xl font-extrabold font-heading text-white">{docs.length}</p>
          <p className="text-xs text-[#555] mt-1">videos in archive</p>
        </div>

        <div className="bg-[#111111] border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-[#4CC9F0]/15 flex items-center justify-center">
              <Film className="w-4 h-4 text-[#4CC9F0]" />
            </div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#808080]">
              Featured
            </span>
          </div>
          <p className="text-4xl font-extrabold font-heading text-white">{featured}</p>
          <p className="text-xs text-[#555] mt-1">pinned to highlights</p>
        </div>

        <div className="bg-[#111111] border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-[#E63946]/15 flex items-center justify-center">
              <Mic className="w-4 h-4 text-[#E63946]" />
            </div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#808080]">
              Speeches
            </span>
          </div>
          <p className="text-4xl font-extrabold font-heading text-white">{speeches.length}</p>
          <p className="text-xs text-[#555] mt-1">keynotes &amp; panels</p>
        </div>

        <div className="bg-[#111111] border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-[#4CC9F0]/15 flex items-center justify-center">
              <Mail className="w-4 h-4 text-[#4CC9F0]" />
            </div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#808080]">
              Messages
            </span>
          </div>
          <p className="text-4xl font-extrabold font-heading text-white">{unread}</p>
          <p className="text-xs text-[#555] mt-1">
            unread ({messages.length} total)
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-[#111111] border border-white/8 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/documents/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E63946] hover:bg-[#d02c39] text-white text-sm font-semibold transition-all shadow-[0_0_15px_rgba(230,57,70,0.3)]"
          >
            <Film className="w-4 h-4" />
            Add Document
          </Link>
          <Link
            href="/admin/speeches/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-medium border border-white/10 transition-all"
          >
            <Mic className="w-4 h-4 text-[#4CC9F0]" />
            Add Speech
          </Link>
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-medium border border-white/10 transition-all"
          >
            <Mail className="w-4 h-4" />
            Inbox {unread > 0 ? `(${unread})` : ""}
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#B5B5B5] hover:text-white text-sm font-medium border border-white/10 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Site
          </a>
        </div>
      </div>
    </div>
  );
}
