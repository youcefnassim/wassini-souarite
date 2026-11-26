import { notFound } from "next/navigation";
import { getSpeeches } from "../../../../../lib/store";
import SpeechForm from "../../components/SpeechForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditSpeechPage({ params }: PageProps) {
  const { id } = await params;
  const speeches = await getSpeeches();
  const speech = speeches.find((s) => s.id === id);

  if (!speech) notFound();

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Edit Speech</h1>
        <p className="text-sm text-[#808080] mt-1 truncate max-w-lg">{speech.title}</p>
      </div>
      <SpeechForm mode="edit" speech={speech} />
    </div>
  );
}

