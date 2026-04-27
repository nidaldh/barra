"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { getPhotoUrl } from "@/lib/storage/photo-url";

interface Photo {
  id: string;
  storage_path: string;
  position: number;
}

interface PhotoUploaderProps {
  listingId: string;
  ownerId: string;
  photos: Photo[];
  onUpdate: () => void;
}

export default function PhotoUploader({
  listingId,
  photos: initialPhotos,
  onUpdate,
}: PhotoUploaderProps) {
  const t = useTranslations("ListingForm");
  const inputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<Photo[]>(
    [...initialPhotos].sort((a, b) => a.position - b.position),
  );
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function handleFiles(files: FileList) {
    if (!files.length) return;
    if (photos.length >= 10) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (photos.length >= 10) break;
        const fd = new FormData();
        fd.append("file", file);
        fd.append("listing_id", listingId);

        const res = await fetch("/api/photos", { method: "POST", body: fd });
        if (!res.ok) {
          const err = await res.json();
          console.error("Upload failed:", err.error);
          continue;
        }
        const { photo } = await res.json();
        setPhotos((prev) => [...prev, photo]);
      }
      onUpdate();
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(photoId: string) {
    const res = await fetch("/api/photos", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId }),
    });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      onUpdate();
    }
  }

  function handleDragStart(index: number) {
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;

    const newPhotos = [...photos];
    const [moved] = newPhotos.splice(dragIndex, 1);
    newPhotos.splice(index, 0, moved);
    setDragIndex(index);
    setPhotos(newPhotos);
  }

  function handleDragEnd() {
    setDragIndex(null);
    // Update positions after reorder
    // This is optimistic — positions are updated locally
    // In a production app, you'd persist the new order to the server
    onUpdate();
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-500">{t("photosHint")}</p>
      <div className="flex flex-wrap gap-3">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`relative h-24 w-24 cursor-grab overflow-hidden rounded-lg border border-stone-200 ${
              dragIndex === index ? "opacity-50" : ""
            }`}
          >
            <Image
              src={getPhotoUrl(photo.storage_path)}
              alt=""
              fill
              className="object-cover"
              sizes="96px"
            />
            <button
              type="button"
              onClick={() => handleDelete(photo.id)}
              className="absolute end-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white hover:bg-red-700"
              aria-label="Delete photo"
            >
              ×
            </button>
          </div>
        ))}

        {photos.length < 10 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-24 w-24 flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 text-stone-400 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-50"
          >
            {uploading ? (
              <span className="text-xs">{t("saving")}</span>
            ) : (
              <>
                <span className="text-2xl">+</span>
                <span className="text-xs">{t("uploadPhoto")}</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />
    </div>
  );
}
