"use client";

import Link from "next/link";
import { PageHeader, Card, Pill, StatusBadge, Field, Button } from "@/components/ui";
import { PRODUCTS } from "@/lib/seed";
import { inr, percent } from "@/lib/format";

export default function ProductsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Credit"
        title="Loan Product Master"
        description="Amount bands, interest treatment, repayment frequency, penal, foreclosure and mandatory security for each product. Open a product for the full configuration sheet."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {PRODUCTS.map((p) => (
          <Card key={p.id} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-gold">{p.code} · {p.kind}</p>
                <h2 className="font-display text-2xl">{p.name}</h2>
              </div>
              <StatusBadge value={p.status} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <Field label="Amount" value={`${inr(p.minAmount, true)} – ${inr(p.maxAmount, true)}`} />
              <Field label="Tenure" value={`${p.minTenureMonths}–${p.maxTenureMonths} months`} />
              <Field label="Interest" value={`${percent(p.interestRate)} ${p.rateType} / ${p.interestType}`} />
              <Field label="Band" value={`${p.minInterest}% – ${p.maxInterest}%`} />
              <Field label="Repayment" value={`${p.repaymentFrequency.replace("_", " ")} · ${p.emiType.replace("_", " ")}`} />
              <Field label="Treatment" value={p.interestTreatment.replace("_", " ")} />
              <Field label="Security" value={p.securityType.replace("_", " ")} />
              <Field label="Penal / grace" value={`${p.penalRatePercent}% / month · ${p.graceDays}d`} />
              <Field label="Processing fee" value={`${p.processingFeePercent}% + GST`} />
              <Field label="Foreclosure" value={`${p.foreclosurePercent}%`} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.eligibleCategories.map((c) => <Pill key={c}>{c.replace("_", " ")}</Pill>)}
            </div>
            <p className="mt-3 text-xs text-ink-soft">Docs: {p.mandatoryDocs.join(" · ")}</p>
            <div className="mt-4">
              <Link href={`/products/${p.id}`}><Button variant="gold">Open full configuration</Button></Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
