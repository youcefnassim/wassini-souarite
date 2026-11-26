import SpeechForm from "../components/SpeechForm";

export default function NewSpeechPage() {
  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">New Speech</h1>
        <p className="text-sm text-[#808080] mt-1">
          Add a keynote, panel, or university talk to Public Speaking.
        </p>
      </div>
      <SpeechForm mode="create" />
    </div>
  );
}

