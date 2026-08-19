export function inr(value: number, compact = false): string {
  if (compact && Math.abs(value) >= 10_00_00_000) {
    return `₹${(value / 10_00_00_000).toFixed(2)} Cr`;
  }
  if (compact && Math.abs(value) >= 1_00_000) {
    return `₹${(value / 1_00_000).toFixed(2)} L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function inrExact(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function daysUntil(iso: string, today = new Date("2026-08-18")): number {
  const due = new Date(iso);
  const t = new Date(today);
  t.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - t.getTime()) / 86_400_000);
}

export function maskAadhaar(value: string): string {
  return value.replace(/^(\d{4})\d{4}(\d{4})$/, "$1 **** $2");
}

export function maskPan(value: string): string {
  return value.slice(0, 2) + "***** " + value.slice(-1);
}

export function percent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export const TODAY = "2026-08-18";
