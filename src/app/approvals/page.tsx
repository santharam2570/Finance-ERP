"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Button, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { SANCTION_RULES, ROLE_LABELS, PRODUCTS } from "@/lib/seed";
import { customerById } from "@/lib/lookups";
import { inr, formatDate } from "@/lib/format";

function authorityFor(amount: number) {
  return SANCTION_RULES.find((r) => amount >= r.minAmount && amount <= r.maxAmount);
}

export default function ApprovalsPage() {
  const all = useERP((s) => s.applications);
  const currentUser = useERP((s) => s.currentUser);
  const advance = useERP((s) => s.advanceApplication);
  const reject = useERP((s) => s.rejectApplication);
  const applications = useMemo(
    () => all.filter((a) => ["accountant_review", "md_approval", "credit_review", "sanctioned"].includes(a.status)),
    [all],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Credit"
        title="Approval & Sanction Management"
        description="Amount-based matrix: Branch Manager to ₹5L, MD to ₹25L, MD + additional above ₹25L. Sanction validity 30 days; rate override always needs MD."
      />
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {SANCTION_RULES.map((r) => (
          <Card key={r.label} className="p-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-gold">{r.label}</p>
            <p className="font-display mt-1 text-xl">{ROLE_LABELS[r.authority]}</p>
            <p className="text-xs text-ink-soft">Deviation and rate override still require MD. Re-approval if sanction expires.</p>
          </Card>
        ))}
      </div>
      <Card>
        <TableWrap>
          <thead>
            <tr>
              <Th>File</Th>
              <Th>Amount / tenure</Th>
              <Th>Required authority</Th>
              <Th>Stage</Th>
              <Th>Acting as</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => {
              const rule = authorityFor(a.requestedAmount);
              const can = currentUser.role === "super_admin" || currentUser.role === rule?.authority || (a.requestedAmount > 25_00_000 && currentUser.role === "md");
              return (
                <tr key={a.id}>
                  <Td>
                    <Link href={`/applications/${a.id}`} className="font-semibold text-navy">{customerById(a.customerId)?.name}</Link>
                    <p className="text-xs text-ink-soft">{a.applicationId} · {PRODUCTS.find((p) => p.id === a.productId)?.code} · {a.purpose}</p>
                    {a.deviation && <Pill>Rate deviation</Pill>}
                  </Td>
                  <Td>
                    {inr(a.requestedAmount, true)}
                    <p className="text-xs text-ink-soft">{a.tenureMonths}m @ {a.proposedRate}% · {formatDate(a.updatedAt)}</p>
                  </Td>
                  <Td>{rule ? ROLE_LABELS[rule.authority] : "—"}{a.requestedAmount > 25_00_000 ? " + Board" : ""}</Td>
                  <Td><StatusBadge value={a.status} /><p className="text-xs text-ink-soft">{a.currentStage}</p></Td>
                  <Td className="text-xs">{ROLE_LABELS[currentUser.role]}</Td>
                  <Td>
                    <div className="flex gap-2">
                      <Button variant={can ? "gold" : "ghost"} onClick={() => can && advance(a.id, "sanctioned", "Loan Sanction")}>
                        {can ? "Sanction" : "No authority"}
                      </Button>
                      <Button variant="ghost" onClick={() => reject(a.id, "Returned by sanctioning authority")}>Return</Button>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
