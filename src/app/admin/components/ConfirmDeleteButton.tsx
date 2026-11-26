"use client";

import React, { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface ConfirmDeleteButtonProps {
  endpoint: string;
  itemLabel: string;
}

export default function ConfirmDeleteButton({
  endpoint,
  itemLabel,
}: ConfirmDeleteButtonProps) {
  const router = useRouter();
  const [pending, startDelete] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setConfirming(false), 3000);
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    startDelete(async () => {
      const res = await fetch(endpoint, { method: "DELETE" });
      if (res.ok) {
        setConfirming(false);
        router.refresh();
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      title={confirming ? "Click again to confirm deletion" : `Delete "${itemLabel}"`}
      aria-label={confirming ? `Confirm delete ${itemLabel}` : `Delete ${itemLabel}`}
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

