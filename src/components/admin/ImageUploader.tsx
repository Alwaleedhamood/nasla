"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { PlusIcon, TrashIcon } from "@/components/icons";

export default function ImageUploader({
  value,
  onChange,
  multiple = true,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل الرفع");
      const next = multiple ? [...value, ...data.urls] : data.urls.slice(0, 1);
      onChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الرفع");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const addUrl = () => {
    if (!urlInput.trim()) return;
    onChange(multiple ? [...value, urlInput.trim()] : [urlInput.trim()]);
    setUrlInput("");
  };

  const remove = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div
            key={i}
            className="relative h-20 w-20 overflow-hidden rounded-xl border border-navy-950/15 bg-navy-50"
          >
            <Image src={src} alt={`صورة ${i + 1}`} fill sizes="80px" className="object-cover" />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white hover:bg-red-500"
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-navy-950/20 text-navy-400 hover:border-gold/50 hover:text-gold-dark"
        >
          {uploading ? (
            <span className="text-xs">جارٍ...</span>
          ) : (
            <PlusIcon className="h-6 w-6" />
          )}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="mt-3 flex gap-2">
        <input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="أو ألصق رابط صورة..."
          className="input !py-2 text-xs"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addUrl();
            }
          }}
        />
        <button type="button" onClick={addUrl} className="btn-outline !py-2 text-xs whitespace-nowrap">
          إضافة رابط
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
