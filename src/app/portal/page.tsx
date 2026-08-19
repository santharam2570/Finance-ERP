"use client";

import Link from "next/link";
import { CUSTOMERS, LOANS, EMI_SCHEDULES, COMPANY } from "@/lib/seed";
import { formatDate, inr } from "@/lib/format";
import { StatusBadge, Card, StatCard } from "@/components/ui";

const demo = CUSTOMERS.find((c) => c.id === "C02")!;
const loans = LOANS.filter((l) => l.customerId === "C02");
const schedule = EMI_SCHEDULES.filter((e) => e.loanId === "L02").slice(0, 8);

export default function PortalPage() {
  return (
    <div className="min-h-screen bg-[#f3eee4]">
      <header className="border-b border-line bg-navy-deep text-cream">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <p className="font-display text-xl">{COMPANY.name}</p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-gold-soft">Customer portal · simulation</p>
          </div>
          <Link href="/" className="rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-navy-deep">Back to ERP</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Welcome back</p>
        <h1 className="font-display text-4xl text-navy-deep">{demo.name}</h1>
        <p className="text-sm text-ink-soft">{demo.customerId} · {demo.email}</p>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <StatCard label="Outstanding" value={inr(loans.reduce((s, l) => s + l.outstandingPrincipal, 0), true)} />
          <StatCard label="Next EMI" value={inr(loans[0]?.emiAmount ?? 0)} tone="gold" />
          <StatCard label="KYC" value={demo.kycStatus} tone="teal" />
        </div>
        {loans.map((l) => (
          <Card key={l.id} className="mt-6 p-5">
            <div className="flex justify-between">
              <div>
                <p className="text-xs text-ink-soft">{l.loanId}</p>
                <h2 className="font-display text-2xl">Personal loan</h2>
              </div>
              <StatusBadge value={l.status} />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-4 text-sm">
              <div>Sanctioned {inr(l.sanctionedAmount, true)}</div>
              <div>Rate {l.interestRate}%</div>
              <div>EMI {inr(l.emiAmount)}</div>
              <div>Next {formatDate(l.nextDueDate)}</div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-ink-soft">
                    <th className="py-2">#</th><th>Due</th><th>EMI</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((r) => (
                    <tr key={r.id} className="border-t border-line">
                      <td className="py-2">{r.installmentNo}</td>
                      <td>{formatDate(r.dueDate)}</td>
                      <td>{inr(r.emi)}</td>
                      <td><StatusBadge value={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="mt-4 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream">Pay EMI (simulated UPI)</button>
          </Card>
        ))}
      </main>
    </div>
  );
}
