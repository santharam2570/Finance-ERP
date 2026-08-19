"use client";

import Link from "next/link";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, StatCard } from "@/components/ui";
import { MEDIATORS, COMMISSIONS } from "@/lib/seed";
import { branchById } from "@/lib/lookups";
import { inr, percent } from "@/lib/format";

export default function MediatorsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Partners"
        title="Mediator / Agent Management"
        description="Referral partners with commission basis, model, clawback on default and branch tagging."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Active mediators" value={`${MEDIATORS.filter((m) => m.status === "active").length}`} tone="teal" />
        <StatCard label="Accrued / payable" value={inr(COMMISSIONS.filter((c) => c.status !== "paid" && c.status !== "clawed_back").reduce((s, c) => s + c.amount, 0))} tone="gold" />
        <StatCard label="Clawbacks" value={inr(COMMISSIONS.filter((c) => c.status === "clawed_back").reduce((s, c) => s + c.amount, 0))} tone="rose" />
      </div>
      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Mediator</Th>
              <Th>Branch</Th>
              <Th>PAN / Bank</Th>
              <Th>Commission</Th>
              <Th>Model</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {MEDIATORS.map((m) => (
              <tr key={m.id}>
                <Td>
                  <p className="font-semibold"><Link href={`/mediators/${m.id}`} className="text-navy">{m.name}</Link></p>
                  <p className="text-xs text-ink-soft">{m.mediatorId} · {m.mobile}</p>
                </Td>
                <Td>{branchById(m.branchId)?.name}</Td>
                <Td>
                  <p>{m.pan}</p>
                  <p className="text-xs text-ink-soft">{m.bankName} · {m.ifsc}</p>
                </Td>
                <Td>
                  {percent(m.commissionPercent)} of {m.commissionBasis.replaceAll("_", " ")}
                </Td>
                <Td className="capitalize">{m.commissionModel.replace("_", " ")}</Td>
                <Td><StatusBadge value={m.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <p className="mt-3 text-sm">
        <Link href="/commissions" className="font-semibold text-teal">Open commission ledger →</Link>
      </p>
    </div>
  );
}
