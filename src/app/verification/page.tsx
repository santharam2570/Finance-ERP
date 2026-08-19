"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader, Card, StatusBadge, Pill, Button, CheckRow, Field } from "@/components/ui";
import { useERP } from "@/lib/store";
import { PRODUCTS, KYC_CHECKLISTS } from "@/lib/seed";
import { customerById } from "@/lib/lookups";
import { inr } from "@/lib/format";
import { computeEmi } from "@/lib/calculations";

export default function VerificationPage() {
  const all = useERP((s) => s.applications);
  const customers = useERP((s) => s.customers);
  const advance = useERP((s) => s.advanceApplication);
  const applications = useMemo(
    () => all.filter((a) => ["kyc_verified", "credit_review", "documents_uploaded", "kyc_pending"].includes(a.status)),
    [all],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Origination"
        title="Verification & Credit Assessment"
        description="Document authenticity, FOIR, security, related-party and product-fit checks before accountant review."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {applications.map((a) => {
          const c = customerById(a.customerId) ?? customers.find((x) => x.id === a.customerId);
          const p = PRODUCTS.find((x) => x.id === a.productId);
          const kyc = KYC_CHECKLISTS.find((k) => k.productId === a.productId);
          const emi = p ? computeEmi(a.requestedAmount, a.proposedRate, a.tenureMonths, p.interestType) : 0;
          return (
            <Card key={a.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-ink-soft">{a.applicationId}</p>
                  <h2 className="font-display text-xl">{c?.name}</h2>
                  <p className="text-sm text-ink-soft">{p?.name} · {inr(a.requestedAmount, true)} · {a.tenureMonths} months · {a.purpose}</p>
                </div>
                <StatusBadge value={a.status} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2">
                <Field label="Income" value={c ? inr(c.monthlyIncome) : "—"} />
                <Field label="Indicative EMI" value={inr(emi)} />
                <Field label="Risk" value={c?.riskGrade} />
                <Field label="KYC" value={c?.kycStatus} />
              </dl>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <CheckRow ok={c?.kycStatus === "verified"} label="KYC complete" />
                <CheckRow ok={(c?.monthlyIncome ?? 0) * 0.4 >= emi} label="FOIR cover" detail="EMI vs 40% of declared income" />
                <CheckRow ok={!!c?.relatedParties.find((r) => r.type === "guarantor")} label="Guarantor present" />
                <CheckRow ok={!a.deviation} label="No pricing deviation" />
                <CheckRow ok={kyc ? kyc.mandatoryDocs.every((d) => c?.documents.some((x) => x.status === "verified" || x.status === "uploaded")) : false} label="Mandatory docs on file" />
                <CheckRow ok={p?.eligibleCategories.includes(c?.category ?? "salaried") ?? false} label="Product eligibility" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {c?.documents.map((d) => <Pill key={d.id}>{d.name}: {d.status}</Pill>)}
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="gold" onClick={() => advance(a.id, "accountant_review", "Accountant Review")}>Clear to accountant</Button>
                <Link href={`/applications/${a.id}`}><Button variant="ghost">Full file</Button></Link>
              </div>
            </Card>
          );
        })}
        {applications.length === 0 && <p className="text-sm text-ink-soft">No files in verification.</p>}
      </div>
    </div>
  );
}
