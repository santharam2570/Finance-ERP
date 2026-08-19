"use client";

import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, StatCard } from "@/components/ui";
import { COMMISSIONS, MEDIATORS, LOANS } from "@/lib/seed";
import { inr, formatDate } from "@/lib/format";

export default function CommissionsPage() {
  const paid = COMMISSIONS.filter((c) => c.status === "paid").reduce((s, c) => s + c.amount, 0);
  return (
    <div>
      <PageHeader
        eyebrow="Partners"
        title="Commission Management"
        description="Upfront, trail, hybrid, milestone and recovery-linked. Clawback fires when the linked loan defaults."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Paid" value={inr(paid)} tone="teal" />
        <StatCard label="Payable" value={inr(COMMISSIONS.filter((c) => c.status === "payable").reduce((s, c) => s + c.amount, 0))} tone="gold" />
        <StatCard label="Accrued" value={inr(COMMISSIONS.filter((c) => c.status === "accrued").reduce((s, c) => s + c.amount, 0))} />
        <StatCard label="Clawed back" value={inr(COMMISSIONS.filter((c) => c.status === "clawed_back").reduce((s, c) => s + c.amount, 0))} tone="rose" />
      </div>
      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Mediator</Th>
              <Th>Loan</Th>
              <Th>Basis</Th>
              <Th>%</Th>
              <Th>Amount</Th>
              <Th>Type</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {COMMISSIONS.map((c) => (
              <tr key={c.id}>
                <Td>{formatDate(c.date)}</Td>
                <Td>{MEDIATORS.find((m) => m.id === c.mediatorId)?.name}</Td>
                <Td>{LOANS.find((l) => l.id === c.loanId)?.loanId}</Td>
                <Td>{inr(c.basisAmount, true)}</Td>
                <Td>{c.percent}%</Td>
                <Td className="font-semibold">{inr(c.amount)}</Td>
                <Td className="capitalize">{c.type.replace("_", " ")}</Td>
                <Td><StatusBadge value={c.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
