import { getMessages } from "../../../lib/store";
import { Mail, Building2 } from "lucide-react";
import MessageActions from "./components/MessageActions";

export default async function AdminMessagesPage() {
  const messages = await getMessages();
  const unread = messages.filter((m) => !m.read).length;

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Messages</h1>
        <p className="text-sm text-[#808080] mt-1">
          {messages.length} inquiry message{messages.length !== 1 ? "s" : ""}
          {unread > 0 ? ` · ${unread} unread` : ""}
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="text-center py-24 bg-[#111111] border border-white/8 rounded-2xl">
          <Mail className="w-10 h-10 text-[#444] mx-auto mb-3" />
          <p className="text-[#808080] text-sm">No inquiries received yet.</p>
          <p className="text-xs text-[#555] mt-1">
            Submissions from the Contact form on your homepage will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-6 transition-colors ${
                msg.read
                  ? "bg-[#111111] border-white/8"
                  : "bg-[#151518] border-[#4CC9F0]/35"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {!msg.read && (
                      <span className="px-2 py-0.5 rounded-full bg-[#4CC9F0]/20 text-[#4CC9F0] text-[10px] font-mono uppercase font-bold">
                        New
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] text-[10px] font-mono uppercase font-bold">
                      {msg.subject}
                    </span>
                    <span className="text-xs text-[#555] font-mono">
                      {new Date(msg.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white">
                    {msg.name}{" "}
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs font-mono font-normal text-[#4CC9F0] hover:underline ml-1"
                    >
                      &lt;{msg.email}&gt;
                    </a>
                  </h2>
                  {msg.company && (
                    <p className="text-xs text-[#808080] flex items-center gap-1 mt-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {msg.company}
                    </p>
                  )}
                </div>

                <MessageActions
                  id={msg.id}
                  read={msg.read}
                  senderName={msg.name}
                  senderEmail={msg.email}
                  subject={msg.subject}
                />
              </div>

              <p className="text-sm text-[#B5B5B5] whitespace-pre-wrap leading-relaxed bg-[#0B0B0B] border border-white/5 rounded-xl p-4">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

