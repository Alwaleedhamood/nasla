"use client";

import { CloseIcon } from "@/components/icons";

export default function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="card relative my-8 w-full max-w-lg p-6 shadow-luxe">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-950">{title}</h2>
          <button
            onClick={onClose}
            className="text-navy-400 hover:text-navy-900"
            aria-label="إغلاق"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
