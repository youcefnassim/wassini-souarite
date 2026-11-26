import DocumentForm from "../components/DocumentForm";

export default function NewDocumentPage() {
  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">New Document</h1>
        <p className="text-sm text-[#808080] mt-1">Add a new video to the Life in America archive.</p>
      </div>
      <DocumentForm mode="create" />
    </div>
  );
}

