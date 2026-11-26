"use client";

import ConfirmDeleteButton from "../../components/ConfirmDeleteButton";

interface DeleteDocumentButtonProps {
  id: string;
  title: string;
}

export default function DeleteDocumentButton({ id, title }: DeleteDocumentButtonProps) {
  return <ConfirmDeleteButton endpoint={`/api/documents/${id}`} itemLabel={title} />;
}
