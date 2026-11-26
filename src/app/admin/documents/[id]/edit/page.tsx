import { notFound } from "next/navigation";
import { getDocuments } from "../../../../../lib/store";
import DocumentForm from "../../components/DocumentForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditDocumentPage({ params }: PageProps) {
  const { id } = await params;
  const docs = await getDocuments();
  const doc = docs.find((d) => d.id === id);

  if (!doc) notFound();

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Edit Document</h1>
        <p className="text-sm text-[#808080] mt-1 truncate max-w-lg">{doc.title}</p>
      </div>
      <DocumentForm mode="edit" document={doc} />
    </div>
  );
}

