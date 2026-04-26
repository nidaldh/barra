import "server-only";

/**
 * WhatsApp message templates in Arabic and English.
 * Keep messages short so they render well on small phone screens.
 */

type Locale = "ar" | "en";

export function otpMessage(locale: Locale, code: string): string {
  if (locale === "en") {
    return `Your Barra verification code: ${code}\nIt expires in 10 minutes.`;
  }
  return `كود تحقق بَرّة: ${code}\nصالح لمدة 10 دقائق.`;
}

interface NewRequestArgs {
  locale: Locale;
  listingName: string;
  startDate: string;
  endDate: string;
  renterName: string;
  renterPhone: string;
  note?: string | null;
  dashboardUrl: string;
}

export function newRequestToOwner(args: NewRequestArgs): string {
  const { locale, listingName, startDate, endDate, renterName, renterPhone, note, dashboardUrl } = args;
  if (locale === "en") {
    return [
      `New booking request — Barra`,
      `Land: ${listingName}`,
      `Dates: ${startDate} → ${endDate}`,
      `Renter: ${renterName} (${renterPhone})`,
      note ? `Note: ${note}` : null,
      `Approve or reject: ${dashboardUrl}`,
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `طلب حجز جديد — بَرّة`,
    `الأرض: ${listingName}`,
    `التواريخ: ${startDate} ← ${endDate}`,
    `المستأجر: ${renterName} (${renterPhone})`,
    note ? `ملاحظة: ${note}` : null,
    `للموافقة أو الرفض: ${dashboardUrl}`,
  ]
    .filter(Boolean)
    .join("\n");
}

interface RequestSentArgs {
  locale: Locale;
  listingName: string;
  startDate: string;
  endDate: string;
  statusUrl: string;
}

export function requestSentToRenter(args: RequestSentArgs): string {
  const { locale, listingName, startDate, endDate, statusUrl } = args;
  if (locale === "en") {
    return [
      `Booking request sent — Barra`,
      `Land: ${listingName}`,
      `Dates: ${startDate} → ${endDate}`,
      `We notified the owner. Track your request: ${statusUrl}`,
    ].join("\n");
  }
  return [
    `تم إرسال طلب الحجز — بَرّة`,
    `الأرض: ${listingName}`,
    `التواريخ: ${startDate} ← ${endDate}`,
    `تم إخطار المالك. لمتابعة الطلب: ${statusUrl}`,
  ].join("\n");
}

interface DecisionArgs {
  locale: Locale;
  listingName: string;
  startDate: string;
  endDate: string;
  ownerPhone?: string | null;
  statusUrl: string;
}

export function approvedToRenter(args: DecisionArgs): string {
  const { locale, listingName, startDate, endDate, ownerPhone, statusUrl } = args;
  if (locale === "en") {
    return [
      `✅ Booking approved — Barra`,
      `Land: ${listingName}`,
      `Dates: ${startDate} → ${endDate}`,
      ownerPhone ? `Contact owner on WhatsApp: +${ownerPhone}` : null,
      `Details: ${statusUrl}`,
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `✅ تم قبول طلب الحجز — بَرّة`,
    `الأرض: ${listingName}`,
    `التواريخ: ${startDate} ← ${endDate}`,
    ownerPhone ? `تواصل مع المالك على واتساب: +${ownerPhone}` : null,
    `التفاصيل: ${statusUrl}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function rejectedToRenter(args: DecisionArgs): string {
  const { locale, listingName, startDate, endDate, statusUrl } = args;
  if (locale === "en") {
    return [
      `Booking declined — Barra`,
      `Land: ${listingName}`,
      `Dates: ${startDate} → ${endDate}`,
      `You can pick another date or another land. ${statusUrl}`,
    ].join("\n");
  }
  return [
    `طلب الحجز لم يُقبل — بَرّة`,
    `الأرض: ${listingName}`,
    `التواريخ: ${startDate} ← ${endDate}`,
    `يمكنك اختيار تاريخ آخر أو أرض أخرى. ${statusUrl}`,
  ].join("\n");
}
