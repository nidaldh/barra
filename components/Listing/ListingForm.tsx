'use client';

import { useState, useTransition, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { createListing, updateListing } from '@/app/actions/listings';
import { CombinedMapPicker } from '@/components/Map';
import AmenityPicker from './AmenityPicker';
import PhotoUploader from './PhotoUploader';
import Btn from '@/components/UI/Btn';
import Icon from '@/components/UI/Icon';
import type { Database } from '@/lib/supabase/types';

type Listing = Database['public']['Tables']['listings']['Row'];
type Photo   = Database['public']['Tables']['listing_photos']['Row'];

interface ListingFormProps {
  listing?: Listing | null;
  locale: string;
  photos?: Photo[];
  ownerId?: string;
}

const TOTAL_STEPS = 4;

const inputStyle: React.CSSProperties = {
  background: 'var(--cream)',
  border: '1px solid var(--line-2)',
  borderRadius: 'var(--r-sm)',
  color: 'var(--ink)',
};

export default function ListingForm({ listing, photos = [], ownerId = '' }: ListingFormProps) {
  const t = useTranslations('ListingForm');
  const tCommon = useTranslations('Common');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEdit = !!listing;

  // Wizard step (edit mode shows all fields at once — no wizard)
  const [step, setStep] = useState(1);

  // Form state (unchanged — same as before)
  const [name,        setName]        = useState(listing?.name ?? '');
  const [city,        setCity]        = useState(listing?.city ?? '');
  const [dailyPrice,  setDailyPrice]  = useState(listing?.daily_price_jod?.toString() ?? '');
  const [areaValue,   setAreaValue]   = useState(listing?.area_value?.toString() ?? '');
  const [areaUnit,    setAreaUnit]    = useState<'dunum' | 'm2'>(listing?.area_unit ?? 'dunum');
  const [maxPersons,  setMaxPersons]  = useState(listing?.max_persons?.toString() ?? '');
  const [description, setDescription] = useState(listing?.description ?? '');
  const [rules,       setRules]       = useState(listing?.rules ?? '');
  const [amenities,   setAmenities]   = useState<string[]>(listing?.amenities ?? []);
  const [pin,         setPin]         = useState<{ lat: number; lng: number } | null>(
    listing ? { lat: listing.pin_lat, lng: listing.pin_lng } : null,
  );
  const [boundary, setBoundary] = useState<Array<{ lat: number; lng: number }> | null>(
    listing?.boundary_points ?? null,
  );
  const [photoList, setPhotoList] = useState<Photo[]>(photos);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (status: 'draft' | 'published') => {
      setError(null);
      startTransition(async () => {
        try {
          const fd = new FormData();
          fd.append('name', name);
          fd.append('city', city);
          fd.append('daily_price_jod', dailyPrice);
          fd.append('area_value', areaValue);
          fd.append('area_unit', areaUnit);
          fd.append('max_persons', maxPersons);
          fd.append('description', description);
          fd.append('rules', rules);
          amenities.forEach((a) => fd.append('amenities', a));
          if (pin) {
            fd.append('pin_lat', pin.lat.toString());
            fd.append('pin_lng', pin.lng.toString());
          }
          fd.append('boundary_points', boundary && boundary.length > 0 ? JSON.stringify(boundary) : '');
          fd.append('status', status);

          if (isEdit && listing) {
            await updateListing(listing.id, fd);
          } else {
            await createListing(fd);
          }
          router.push('/dashboard');
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        }
      });
    },
    [name, city, dailyPrice, areaValue, areaUnit, maxPersons, description, rules, amenities, pin, boundary, isEdit, listing, router],
  );

  const labelStyle: React.CSSProperties = { color: 'var(--ink-2)', fontWeight: 500 };
  const inputCls = 'w-full px-3 py-2.5 text-sm';

  // ─── Edit mode: flat form (no wizard) ────────────────────────────────────
  if (isEdit) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 pb-16">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>{t('edit')}</h1>

        {error && (
          <div className="rounded-md p-3 text-sm" style={{ background: 'var(--clay-tint)', color: 'var(--clay-deep)' }}>{error}</div>
        )}

        {[
          { label: t('name'), node: <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} style={inputStyle} /> },
          { label: t('city'), node: <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} style={inputStyle} /> },
          { label: t('dailyPrice'), node: <input type="number" min="0" step="0.01" required value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} className={`${inputCls} num`} style={inputStyle} /> },
        ].map(({ label, node }) => (
          <div key={label}><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{label}</label>{node}</div>
        ))}

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('areaValue')}</label>
            <input type="number" min="0" step="0.01" value={areaValue} onChange={(e) => setAreaValue(e.target.value)} className={`${inputCls} num`} style={inputStyle} />
          </div>
          <div className="w-28">
            <label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('areaUnit')}</label>
            <select value={areaUnit} onChange={(e) => setAreaUnit(e.target.value as 'dunum' | 'm2')} className={inputCls} style={inputStyle}>
              <option value="dunum">dunum</option>
              <option value="m2">m²</option>
            </select>
          </div>
        </div>

        <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('maxPersons')}</label><input type="number" min="1" value={maxPersons} onChange={(e) => setMaxPersons(e.target.value)} className={`${inputCls} num`} style={inputStyle} /></div>
        <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('description')}</label><textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} /></div>
        <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('rules')}</label><textarea rows={3} value={rules} onChange={(e) => setRules(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} /></div>

        <div>
          <label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('amenities')}</label>
          <AmenityPicker value={amenities} onChange={setAmenities} />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('pin')}</label>
          <CombinedMapPicker pin={pin} onPinChange={setPin} boundary={boundary} onBoundaryChange={setBoundary} />
        </div>

        {isEdit && listing && ownerId && (
          <div>
            <label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('photos')}</label>
            <PhotoUploader listingId={listing.id} ownerId={ownerId} photos={photoList} onUpdate={() => setPhotoList((prev) => [...prev])} />
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Btn
            type="button"
            variant="olive"
            disabled={isPending}
            loading={isPending}
            onClick={() => handleSubmit(listing?.status === 'published' ? 'published' : 'draft')}
          >
            {isPending ? t('saving') : tCommon('save')}
          </Btn>
          {listing?.status === 'published' && (
            <Btn type="button" variant="secondary" disabled={isPending} onClick={() => handleSubmit('draft')}>
              {t('unpublish')}
            </Btn>
          )}
        </div>
      </div>
    );
  }

  // ─── New listing: 4-step wizard ───────────────────────────────────────────
  const stepLabels = [t('wizard.basics'), t('wizard.amenitiesArea'), t('wizard.location'), t('wizard.publish')];

  return (
    <div className="mx-auto max-w-3xl pb-16">
      {/* Stepper */}
      <div className="flex items-center gap-1 mb-6">
        {stepLabels.map((label, i) => {
          const n = i + 1;
          const reached = n <= step;
          return (
            <div key={i} className="flex-1">
              <div className="text-[10px] uppercase tracking-widest mb-1.5" style={{ fontFamily: 'var(--font-mono)', color: n === step ? 'var(--olive-deep)' : 'var(--stone)', opacity: reached ? 1 : 0.5 }}>
                {n === step ? `${String(n).padStart(2, '0')} · ${label}` : String(n).padStart(2, '0')}
              </div>
              <div className="h-1 rounded-full" style={{ background: reached ? 'var(--olive)' : 'var(--line-2)' }} />
            </div>
          );
        })}
      </div>

      {error && (
        <div className="rounded-md p-3 text-sm mb-4" style={{ background: 'var(--clay-tint)', color: 'var(--clay-deep)' }}>{error}</div>
      )}

      {/* Step content */}
      <div className="rounded-xl p-6" style={{ background: 'var(--paper)', border: '1px solid var(--line)' }}>
        {step === 1 && (
          <div className="space-y-4">
            <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('name')} *</label><input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} style={inputStyle} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('city')}</label><input type="text" value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} style={inputStyle} /></div>
              <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('dailyPrice')} *</label><input type="number" min="0" step="0.01" required value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} className={`${inputCls} num`} style={inputStyle} /></div>
            </div>
            <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('description')}</label><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} /></div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1"><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('areaValue')}</label><input type="number" min="0" step="0.01" value={areaValue} onChange={(e) => setAreaValue(e.target.value)} className={`${inputCls} num`} style={inputStyle} /></div>
              <div className="w-28"><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('areaUnit')}</label><select value={areaUnit} onChange={(e) => setAreaUnit(e.target.value as 'dunum' | 'm2')} className={inputCls} style={inputStyle}><option value="dunum">dunum</option><option value="m2">m²</option></select></div>
              <div className="w-28"><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('maxPersons')}</label><input type="number" min="1" value={maxPersons} onChange={(e) => setMaxPersons(e.target.value)} className={`${inputCls} num`} style={inputStyle} /></div>
            </div>
            <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('amenities')}</label><AmenityPicker value={amenities} onChange={setAmenities} /></div>
            <div><label className="block text-xs font-medium mb-1.5" style={labelStyle}>{t('rules')}</label><textarea rows={2} value={rules} onChange={(e) => setRules(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} /></div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <div className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{t('pinLocation')}</div>
            <p className="text-xs" style={{ color: 'var(--stone)' }}>{t('pinHint')}</p>
            <CombinedMapPicker pin={pin} onPinChange={setPin} boundary={boundary} onBoundaryChange={setBoundary} />
            {/* Photos note for new listings */}
            <div className="rounded-md p-3 flex items-center gap-2 text-xs" style={{ background: 'var(--sand)', color: 'var(--stone)' }}>
              <Icon name="camera" size={14} />
              {t('photosAfterPublish')}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-lg p-4 flex items-center gap-3" style={{ background: 'var(--moss-tint)' }}>
              <div className="w-10 h-10 rounded-full inline-flex items-center justify-center" style={{ background: 'var(--moss)', color: '#fff' }}>
                <Icon name="check" size={18} strokeWidth={2.5} />
              </div>
              <div>
                <div className="font-semibold" style={{ color: 'var(--ink)' }}>{t('readyToPublish')}</div>
                <div className="text-xs" style={{ color: 'var(--stone)' }}>{t('editLater')}</div>
              </div>
            </div>
            <div className="rounded-lg p-4" style={{ background: 'var(--sand)' }}>
              <div className="text-[10px] uppercase tracking-widest mb-2" style={{ fontFamily: 'var(--font-mono)', color: 'var(--stone)' }}>{t('summary')}</div>
              <ul className="text-sm space-y-1" style={{ color: 'var(--ink-2)' }}>
                {name && <li>{t('name')}: {name}</li>}
                {dailyPrice && <li>{t('dailyPrice')}: <span className="num">{dailyPrice}</span> JOD</li>}
                {areaValue && <li>{t('areaValue')}: <span className="num">{areaValue}</span> {areaUnit}</li>}
                {amenities.length > 0 && <li>{t('amenities')}: {amenities.length}</li>}
                {pin && <li className="num text-xs" dir="ltr">{pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}</li>}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-5">
        <Btn variant="ghost" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
          {t('previous')}
        </Btn>
        <div className="flex items-center gap-2">
          {step === TOTAL_STEPS ? (
            <>
              <Btn variant="secondary" disabled={isPending} onClick={() => handleSubmit('draft')}>{t('saveDraft')}</Btn>
              <Btn variant="olive" icon="check" disabled={isPending} loading={isPending} onClick={() => handleSubmit('published')}>{t('publish')}</Btn>
            </>
          ) : (
            <Btn variant="primary" iconEnd="arrow-fwd" onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}>{t('next')}</Btn>
          )}
        </div>
      </div>
    </div>
  );
}
