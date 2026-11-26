"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, MailOpen, Reply } from "lucide-react";
import ConfirmDeleteButton from "../../components/ConfirmDeleteButton";

interface MessageActionsProps {
  id: string;
  read: boolean;
  senderName: string;
  senderEmail: string;
  subject: string;
}

export default function MessageActions({
  id,
  read,
  senderName,
  senderEmail,
  subject,
}: MessageActionsProps) {
  const router = useRouter();
  const [pending, startToggle] = useTransition();

  const toggleRead = () => {
    startToggle(async () => {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: !read }),
      });
      if (res.ok) {
        router.refresh();
      }
    });
  };

  const mailtoHref = `mailto:${encodeURIComponent(senderEmail)}?subject=${encodeURIComponent(
    `Re: ${subject}`
  )}`;

  return (
    <div className="flex items-center gap-1.5">
      <a
        href={mailtoHref}
        title={`Reply to ${senderEmail}`}
        className="p-2 rounded-lg text-[#4CC9F0] hover:bg-[#4CC9F0]/10 transition-all"
      >
        <Reply className="w-4 h-4" />
      </a>
      <button
        type="button"
        onClick={toggleRead}
        disabled={pending}
        title={read ? "Mark as unread" : "Mark as read"}
        className="p-2 rounded-lg text-[#808080] hover:text-white hover:bg-white/8 transition-all disabled:opacity-40"
      >
        {read ? <MailOpen className="w-4 h-4" /> : <Check className="w-4 h-4 text-[#4CC9F0]" />}
      </button>
      <ConfirmDeleteButton
        endpoint={`/api/messages/${id}`}
        itemLabel={`message from ${senderName}`}
      />
    </div>
  );
}

