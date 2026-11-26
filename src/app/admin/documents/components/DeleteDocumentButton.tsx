"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface DeleteDocumentButtonProps {
  id: string;
  title: string;
}

export default function DeleteDocumentButton({ id, title }: DeleteDocumentButtonProps) {
  const router = useRouter();
  const [pending, startDelete] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    startDelete(async () => {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      title={confirming ? "Click again to confirm deletion" : `Delete "${title}"`}
      className={`p-2 rounded-lg transition-all disabled:opacity-40 ${
        confirming
          ? "bg-[#E63946]/20 text-[#E63946] border border-[#E63946]/40"
          : "text-[#808080] hover:text-[#E63946] hover:bg-[#E63946]/10"
      }`}
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

