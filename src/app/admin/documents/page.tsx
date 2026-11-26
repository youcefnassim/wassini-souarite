import Link from "next/link";
import { getDocuments } from "../../../lib/store";
import { Plus, Pencil } from "lucide-react";
import DeleteDocumentButton from "./components/DeleteDocumentButton";

export default async function AdminDocumentsPage() {
  const docs = await getDocuments();

  return (
    <div className="pt-14 md:pt-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Documents</h1>
          <p className="text-sm text-[#808080] mt-1">
            {docs.length} video{docs.length !== 1 ? "s" : ""} in the archive
          </p>
        </div>
        <Link
          href="/admin/documents/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E63946] hover:bg-[#d02c39] text-white text-sm font-semibold transition-all shadow-[0_0_15px_rgba(230,57,70,0.3)] shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Document
        </Link>
      </div>

      {docs.length === 0 ? (
        <div className="text-center py-24 bg-[#111111] border border-white/8 rounded-2xl">
          <p className="text-[#555] text-sm">No documents yet.</p>
          <Link
            href="/admin/documents/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-[#E63946] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add first document
          </Link>
        </div>
      ) : (
        <div className="bg-[#111111] border border-white/8 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-xs font-mono uppercase tracking-wider text-[#555]">
                <th className="text-left px-5 py-3">Title</th>
                <th className="hidden sm:table-cell text-left px-4 py-3">Category</th>
                <th className="hidden md:table-cell text-left px-4 py-3">Platform</th>
                <th className="hidden md:table-cell text-left px-4 py-3">Featured</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-white/3 transition-colors group">
                  <td className="px-5 py-4">
                    <p className="font-medium text-white line-clamp-1 max-w-[200px] sm:max-w-xs">
                      {doc.title}
                    </p>
                    <p className="text-xs text-[#555] mt-0.5">{doc.date} · {doc.views}</p>
                  </td>
                  <td className="hidden sm:table-cell px-4 py-4">
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#4CC9F0] text-xs font-mono">
                      {doc.category}
                    </span>
                  </td>
                  <td className="hidden md:table-cell px-4 py-4 text-[#808080] text-xs">
                    {doc.platform}
                  </td>
                  <td className="hidden md:table-cell px-4 py-4">
                    {doc.isFeatured ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] text-xs font-mono">
                        Yes
                      </span>
                    ) : (
                      <span className="text-[#444] text-xs">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/documents/${doc.id}/edit`}
                        className="p-2 rounded-lg text-[#808080] hover:text-white hover:bg-white/8 transition-all"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <DeleteDocumentButton id={doc.id} title={doc.title} />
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

