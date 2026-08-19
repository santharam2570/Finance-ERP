"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Select, StatCard, Button } from "@/components/ui";
import { EMI_SCHEDULES, LOANS } from "@/lib/seed";
import { customerById } from "@/lib/lookups";
import { inr, inrExact, formatDate } from "@/lib/format";

export default function EmiPage() {
  const [loanId, setLoanId] = useState("L01");
  const loan = LOANS.find((l) => l.id === loanId)!;
  const rows = useMemo(() => EMI_SCHEDULES.filter((r) => r.loanId === loanId), [loanId]);
  const paid = rows.filter((r) => r.status === "paid");
  const overdue = rows.filter((r) => r.status === "overdue");

  return (
    <div>
      <PageHeader
        eyebrow="Servicing"
        title="EMI & Repayment Schedule"
        description="Rounding to nearest rupee, first EMI from start date, last installment absorbs residual principal. Holidays roll to next working day in production."
      />
      <div className="mb-4 max-w-md">
        <Select label="Loan account" value={loanId} onChange={(e) => setLoanId(e.target.value)}>
          {LOANS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.loanId} · {customerById(l.customerId)?.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="EMI" value={inr(loan.emiAmount)} tone="gold" />
        <StatCard label="Tenure" value={`${loan.tenureMonths} m`} />
        <StatCard label="Paid" value={`${paid.length}`} tone="teal" />
        <StatCard label="Overdue inst." value={`${overdue.length}`} tone="rose" />
      </div>
      <Card className="mt-4 p-4 text-sm text-ink-soft">
        First due {formatDate(loan.firstDueDate)} · Rate {loan.interestRate}% {loan.interestType} · Frequency {loan.repaymentFrequency}.
        Prepayment is allocated principal-only after dues. Foreclosure applies product charge.
        <div className="mt-2"><Link href={`/loans/${loan.id}`}><Button variant="gold">Open loan 360</Button></Link></div>
      </Card>
      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr><Th>#</Th><Th>Due date</Th><Th>Principal</Th><Th>Interest</Th><Th>Penal</Th><Th>EMI</Th><Th>Status</Th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>{r.installmentNo}</Td>
                <Td>{formatDate(r.dueDate)}</Td>
                <Td>{inrExact(r.principal)}</Td>
                <Td>{inrExact(r.interest)}</Td>
                <Td>{r.penal ? inrExact(r.penal) : "—"}</Td>
                <Td>{inrExact(r.emi)}</Td>
                <Td><StatusBadge value={r.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
