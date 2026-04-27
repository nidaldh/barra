"use client";

import { useState, useTransition, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createListing, updateListing } from "@/app/actions/listings";
import { PinPicker, PolygonDraw } from "@/components/Map";
import AmenityPicker from "./AmenityPicker";
import PhotoUploader from "./PhotoUploader";
import type { Database } from "@/lib/supabase/types";

type Listing = Database["public"]["Tables"]["listings"]["Row"];
type Photo = Database["public"]["Tables"]["listing_photos"]["Row"];

interface ListingFormProps {
  listing?: Listing | null;
  locale: string;
  photos?: Photo[];
  ownerId?: string;
}

export default function ListingForm({
  listing,
  photos = [],
  ownerId = "",
}: ListingFormProps) {
  const t = useTranslations("ListingForm");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isEdit = !!listing;

  // Form state
  const [name, setName] = useState(listing?.name ?? "");
  const [city, setCity] = useState(listing?.city ?? "");
  const [dailyPrice, setDailyPrice] = useState(
    listing?.daily_price_jod?.toString() ?? "",
  );
  const [areaValue, setAreaValue] = useState(
    listing?.area_value?.toString() ?? "",
  );
  const [areaUnit, setAreaUnit] = useState<"dunum" | "m2">(
    listing?.area_unit ?? "dunum",
  );
  const [maxPersons, setMaxPersons] = useState(
    listing?.max_persons?.toString() ?? "",
  );
  const [description, setDescription] = useState(listing?.description ?? "");
  const [rules, setRules] = useState(listing?.rules ?? "");
  const [amenities, setAmenities] = useState<string[]>(listing?.amenities ?? []);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(
    listing ? { lat: listing.pin_lat, lng: listing.pin_lng } : null,
  );
  const [boundary, setBoundary] = useState<Array<{ lat: number; lng: number }> | null>(
    listing?.boundary_points ?? null,
  );
  const [photoList, setPhotoList] = useState<Photo[]>(photos);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (status: "draft" | "published") => {
      setError(null);
      startTransition(async () => {
        try {
          const fd = new FormData();
          fd.append("name", name);
          fd.append("city", city);
          fd.append("daily_price_jod", dailyPrice);
          fd.append("area_value", areaValue);
          fd.append("area_unit", areaUnit);
          fd.append("max_persons", maxPersons);
          fd.append("description", description);
          fd.append("rules", rules);
          amenities.forEach((a) => fd.append("amenities", a));
          if (pin) {
            fd.append("pin_lat", pin.lat.toString());
            fd.append("pin_lng", pin.lng.toString());
          }
          fd.append(
            "boundary_points",
            boundary && boundary.length > 0 ? JSON.stringify(boundary) : "",
          );
          fd.append("status", status);

          if (isEdit && listing) {
            await updateListing(listing.id, fd);
          } else {
            await createListing(fd);
          }

          router.push("/dashboard");
        } catch (err) {
          setError(err instanceof Error ? err.message : "An error occurred");
        }
      });
    },
    [
      name,
      city,
      dailyPrice,
      areaValue,
      areaUnit,
      maxPersons,
      description,
      rules,
      amenities,
      pin,
      boundary,
      isEdit,
      listing,
      router,
    ],
  );

  const labelClass = "block text-sm font-medium text-stone-700 mb-1";
  const inputClass =
    "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500";

  return (
    <div className="mx-auto max-w-2xl space-y-8 pb-16">
      <h1 className="text-2xl font-bold text-stone-900">
        {isEdit ? t("edit") : t("create")}
      </h1>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* Name */}
      <div>
        <label className={labelClass}>{t("name")} *</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* City */}
      <div>
        <label className={labelClass}>{t("city")}</label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Daily price */}
      <div>
        <label className={labelClass}>{t("dailyPrice")} *</label>
        <input
          type="number"
          min="0"
          step="0.01"
          required
          value={dailyPrice}
          onChange={(e) => setDailyPrice(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Area */}
      <div className="flex gap-3">
        <div className="flex-1">
          <label className={labelClass}>{t("areaValue")}</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={areaValue}
            onChange={(e) => setAreaValue(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="w-32">
          <label className={labelClass}>{t("areaUnit")}</label>
          <select
            value={areaUnit}
            onChange={(e) => setAreaUnit(e.target.value as "dunum" | "m2")}
            className={inputClass}
          >
            <option value="dunum">dunum</option>
            <option value="m2">m²</option>
          </select>
        </div>
      </div>

      {/* Max persons */}
      <div>
        <label className={labelClass}>{t("maxPersons")}</label>
        <input
          type="number"
          min="1"
          value={maxPersons}
          onChange={(e) => setMaxPersons(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Description */}
      <div>
        <label className={labelClass}>{t("description")}</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Rules */}
      <div>
        <label className={labelClass}>{t("rules")}</label>
        <textarea
          rows={3}
          value={rules}
          onChange={(e) => setRules(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Amenities */}
      <div>
        <label className={labelClass}>{t("amenities")}</label>
        <AmenityPicker value={amenities} onChange={setAmenities} />
      </div>

      {/* Pin picker */}
      <div>
        <label className={labelClass}>{t("pin")}</label>
        <PinPicker value={pin} onChange={setPin} />
        {pin && (
          <p className="mt-1 text-xs text-stone-500">
            {pin.lat.toFixed(6)}, {pin.lng.toFixed(6)}
          </p>
        )}
      </div>

      {/* Polygon draw */}
      <div>
        <label className={labelClass}>{t("polygon")}</label>
        <PolygonDraw
          value={boundary}
          onChange={setBoundary}
          center={pin ?? undefined}
        />
      </div>

      {/* Photos — only when editing */}
      {isEdit && listing && ownerId && (
        <div>
          <label className={labelClass}>{t("photos")}</label>
          <PhotoUploader
            listingId={listing.id}
            ownerId={ownerId}
            photos={photoList}
            onUpdate={() => {
              // Re-fetch is handled server-side; local state already updated in PhotoUploader
              setPhotoList((prev) => [...prev]);
            }}
          />
        </div>
      )}

      {/* Submit buttons */}
      <div className="flex flex-wrap gap-3 pt-2">
        {isEdit ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              handleSubmit(listing?.status === "published" ? "published" : "draft")
            }
            className="rounded-md bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {isPending ? t("saving") : tCommon("save")}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSubmit("published")}
              className="rounded-md bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {isPending ? t("saving") : t("publish")}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSubmit("draft")}
              className="rounded-md border border-stone-300 bg-white px-5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              {isPending ? t("saving") : t("saveDraft")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
