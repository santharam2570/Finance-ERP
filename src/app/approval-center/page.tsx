"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader, Card, StatusBadge, Button, Pill, Field } from "@/components/ui";
import { useERP } from "@/lib/store";
import { customerById } from "@/lib/lookups";
import { inr, formatDate } from "@/lib/format";
import { ROLE_LABELS, SANCTION_RULES } from "@/lib/seed";

export default function ApprovalCenterPage() {
  const allApps = useERP((s) => s.applications);
  const allCols = useERP((s) => s.collections);
  const advance = useERP((s) => s.advanceApplication);
  const currentUser = useERP((s) => s.currentUser);
  const applications = useMemo(
    () => allApps.filter((a) => ["accountant_review", "md_approval", "kyc_pending", "credit_review"].includes(a.status)),
    [allApps],
  );
  const collections = useMemo(() => allCols.filter((c) => c.status === "pending_approval"), [allCols]);

  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Approval Center"
        description="Single inbox for KYC, credit, sanction, disbursement, waiver and cash-handover. Acting as the role selected in the header."
      />
      <p className="mb-4 text-sm text-ink-soft">Signed in as {ROLE_LABELS[currentUser.role]} · {currentUser.name}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Loan files awaiting action</h2>
          <div className="space-y-3">
            {applications.map((a) => {
              const rule = SANCTION_RULES.find((r) => a.requestedAmount >= r.minAmount && a.requestedAmount <= r.maxAmount);
              return (
                <div key={a.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link href={`/applications/${a.id}`} className="font-semibold text-navy">{customerById(a.customerId)?.name}</Link>
                      <p className="text-xs text-ink-soft">{a.applicationId} · {inr(a.requestedAmount, true)} · {a.purpose}</p>
                      <p className="text-xs text-ink-soft">Needs {rule ? ROLE_LABELS[rule.authority] : "—"} · {a.currentStage}</p>
                    </div>
                    <StatusBadge value={a.status} />
                  </div>
                  {a.deviation && <Pill>Deviation</Pill>}
                  <div className="mt-2 flex gap-2">
                    <Button variant="gold" onClick={() => advance(a.id, "sanctioned", "Loan Sanction")}>Approve</Button>
                    <Link href={`/applications/${a.id}`}><Button variant="ghost">Open file</Button></Link>
                  </div>
                </div>
              );
            })}
            {applications.length === 0 && <p className="text-sm text-ink-soft">Queue empty.</p>}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Cash & exceptions</h2>
          {collections.map((c) => (
            <div key={c.id} className="mb-3 rounded-xl border border-line p-3">
              <p className="font-semibold">{c.receiptNo}</p>
              <dl className="mt-2 grid grid-cols-2 gap-2">
                <Field label="Amount" value={inr(c.amount)} />
                <Field label="Date" value={formatDate(c.date)} />
                <Field label="Collector" value={c.collectedBy} />
                <Field label="Mode" value={c.mode.replace("_", " ")} />
              </dl>
              <p className="mt-2 text-sm text-ink-soft">{c.remarks}</p>
              <StatusBadge value={c.status} />
            </div>
          ))}
          {collections.length === 0 && <p className="text-sm text-ink-soft">No pending cash handovers.</p>}
        </Card>
      </div>
    </div>
  );
}
