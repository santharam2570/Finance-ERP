import type { EmiInstallment, InterestType, Collection } from "./types";

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function roundNearest(n: number): number {
  return Math.round(n);
}

/** Reducing-balance EMI: P * r * (1+r)^n / ((1+r)^n - 1) */
export function reducingEmi(principal: number, annualRate: number, tenureMonths: number): number {
  if (annualRate === 0) return roundNearest(principal / tenureMonths);
  const r = annualRate / 12 / 100;
  const pow = Math.pow(1 + r, tenureMonths);
  return roundNearest((principal * r * pow) / (pow - 1));
}

/** Flat interest: Interest = P × Rate × Tenure(years); EMI = (P + I) / n */
export function flatInterest(principal: number, annualRate: number, tenureMonths: number): number {
  return round2(principal * (annualRate / 100) * (tenureMonths / 12));
}

export function flatEmi(principal: number, annualRate: number, tenureMonths: number): number {
  const interest = flatInterest(principal, annualRate, tenureMonths);
  return roundNearest((principal + interest) / tenureMonths);
}

export function computeEmi(
  principal: number,
  annualRate: number,
  tenureMonths: number,
  interestType: InterestType,
): number {
  return interestType === "flat"
    ? flatEmi(principal, annualRate, tenureMonths)
    : reducingEmi(principal, annualRate, tenureMonths);
}

export function addMonths(iso: string, months: number): string {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export function generateSchedule(params: {
  loanId: string;
  principal: number;
  annualRate: number;
  tenureMonths: number;
  startDate: string;
  interestType: InterestType;
}): EmiInstallment[] {
  const { loanId, principal, annualRate, tenureMonths, startDate, interestType } = params;
  const emi = computeEmi(principal, annualRate, tenureMonths, interestType);
  const monthlyRate = annualRate / 12 / 100;
  const rows: EmiInstallment[] = [];
  let balance = principal;
  const today = new Date("2026-08-18");

  for (let i = 1; i <= tenureMonths; i++) {
    const dueDate = addMonths(startDate, i - 1);
    let interest: number;
    let principalComp: number;

    if (interestType === "flat") {
      const totalInterest = flatInterest(principal, annualRate, tenureMonths);
      interest = round2(totalInterest / tenureMonths);
      principalComp = round2(emi - interest);
    } else {
      interest = round2(balance * monthlyRate);
      principalComp = round2(Math.min(balance, emi - interest));
    }

    if (i === tenureMonths) {
      principalComp = round2(balance);
    }

    balance = round2(Math.max(0, balance - principalComp));
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const t = new Date(today);
    t.setHours(0, 0, 0, 0);
    const overdueDays = Math.max(0, Math.round((t.getTime() - due.getTime()) / 86_400_000));

    let status: EmiInstallment["status"] = "upcoming";
    if (overdueDays > 0) status = "overdue";
    else if (dueDate === "2026-08-18") status = "due";

    rows.push({
      id: `${loanId}-EMI-${String(i).padStart(2, "0")}`,
      loanId,
      installmentNo: i,
      dueDate,
      principal: principalComp,
      interest,
      emi: round2(principalComp + interest),
      penal: 0,
      paidPrincipal: 0,
      paidInterest: 0,
      paidPenal: 0,
      status,
    });
  }

  return rows;
}

/** Penal starts after grace days. Default 2% per month on overdue EMI. */
export function penalInterest(params: {
  overdueAmount: number;
  overdueDays: number;
  graceDays: number;
  monthlyRate: number;
  compounding?: boolean;
}): number {
  const chargeableDays = Math.max(0, params.overdueDays - params.graceDays);
  if (chargeableDays === 0 || params.overdueAmount <= 0) return 0;
  const daily = params.monthlyRate / 100 / 30;
  if (params.compounding) {
    return round2(params.overdueAmount * (Math.pow(1 + daily, chargeableDays) - 1));
  }
  return round2(params.overdueAmount * daily * chargeableDays);
}

export const ALLOCATION_ORDER = ["penal", "charges", "interest", "principal"] as const;

export function allocatePayment(amount: number, dues: {
  penal: number;
  charges: number;
  interest: number;
  principal: number;
}): { allocatedPenal: number; allocatedCharges: number; allocatedInterest: number; allocatedPrincipal: number; excess: number } {
  let remaining = amount;
  const take = (due: number) => {
    const paid = Math.min(remaining, due);
    remaining = round2(remaining - paid);
    return round2(paid);
  };
  const allocatedPenal = take(dues.penal);
  const allocatedCharges = take(dues.charges);
  const allocatedInterest = take(dues.interest);
  const allocatedPrincipal = take(dues.principal);
  return {
    allocatedPenal,
    allocatedCharges,
    allocatedInterest,
    allocatedPrincipal,
    excess: remaining,
  };
}

export function netDisbursement(sanctioned: number, charges: number, advanceInterest: number): number {
  return round2(sanctioned - charges - advanceInterest);
}

export function gstOn(amount: number, rate = 18): number {
  return round2(amount * (rate / 100));
}

export function collectionEfficiency(collected: number, due: number): number {
  if (due <= 0) return 100;
  return round2((collected / due) * 100);
}

export function summariseCollections(rows: Collection[]) {
  return rows
    .filter((c) => c.status === "posted")
    .reduce(
      (acc, c) => {
        acc.amount += c.amount;
        acc.principal += c.allocatedPrincipal;
        acc.interest += c.allocatedInterest;
        acc.penal += c.allocatedPenal;
        acc.charges += c.allocatedCharges;
        return acc;
      },
      { amount: 0, principal: 0, interest: 0, penal: 0, charges: 0 },
    );
}
