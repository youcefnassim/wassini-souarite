import Link from "next/link";
import { getSpeeches } from "../../../lib/store";
import { Plus, Pencil, MapPin, Calendar } from "lucide-react";
import ConfirmDeleteButton from "../components/ConfirmDeleteButton";

export default async function AdminSpeechesPage() {
  const speeches = await getSpeeches();

  return (
    <div className="pt-14 md:pt-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Speeches</h1>
          <p className="text-sm text-[#808080] mt-1">
            {speeches.length} keynote{speeches.length !== 1 ? "s" : ""} shown in Public Speaking.
          </p>
        </div>
        <Link
          href="/admin/speeches/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E63946] hover:bg-[#d02c39] text-white text-sm font-semibold transition-all shadow-[0_0_15px_rgba(230,57,70,0.3)] shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Speech
        </Link>
      </div>

      {speeches.length === 0 ? (
        <div className="text-center py-24 bg-[#111111] border border-white/8 rounded-2xl">
          <p className="text-[#555] text-sm">No speeches configured.</p>
          <Link
            href="/admin/speeches/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-[#E63946] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add first speech
          </Link>
        </div>
      ) : (
        <div className="bg-[#111111] border border-white/8 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-xs font-mono uppercase tracking-wider text-[#555]">
                <th className="text-left px-5 py-3">Title &amp; Event</th>
                <th className="hidden sm:table-cell text-left px-4 py-3">Location</th>
                <th className="hidden md:table-cell text-left px-4 py-3">Date</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {speeches.map((sp) => (
                <tr key={sp.id} className="hover:bg-white/3 transition-colors group">
                  <td className="px-5 py-4">
                    <p className="font-medium text-white line-clamp-1 max-w-xs sm:max-w-md">
                      {sp.title}
                    </p>
                    <p className="text-xs text-[#4CC9F0] font-mono mt-0.5">{sp.event}</p>
                  </td>
                  <td className="hidden sm:table-cell px-4 py-4 text-xs text-[#B5B5B5]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#4CC9F0]" />
                      {sp.location}
                    </span>
                  </td>
                  <td className="hidden md:table-cell px-4 py-4 text-xs text-[#808080]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#E63946]" />
                      {sp.date}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/speeches/${sp.id}/edit`}
                        className="p-2 rounded-lg text-[#808080] hover:text-white hover:bg-white/8 transition-all"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <ConfirmDeleteButton
                        endpoint={`/api/speeches/${sp.id}`}
                        itemLabel={sp.title}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
