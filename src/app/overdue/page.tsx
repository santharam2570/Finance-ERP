"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, StatCard, Button, Field, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { customerById, branchById, productById } from "@/lib/lookups";
import { inr, formatDate } from "@/lib/format";
import { EMI_SCHEDULES } from "@/lib/seed";

function bucket(days: number) {
  if (days <= 30) return "1–30";
  if (days <= 60) return "31–60";
  if (days <= 90) return "61–90";
  return "90+";
}

export default function OverduePage() {
  const allLoans = useERP((s) => s.loans);
  const [ptp, setPtp] = useState<Record<string, string>>({});
  const loans = useMemo(() => allLoans.filter((l) => l.status === "overdue"), [allLoans]);
  const total = loans.reduce((s, l) => s + l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Servicing"
        title="Overdue & Recovery"
        description="Collection executive assignment, ageing buckets, overdue EMI lines and promised-to-pay. NPA watch from 90 dpd."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Overdue accounts" value={`${loans.length}`} tone="rose" />
        <StatCard label="Overdue amount" value={inr(total, true)} tone="rose" />
        <StatCard label="31–60 bucket" value={`${loans.filter((l) => bucket(l.overdueDays) === "31–60").length}`} />
        <StatCard label="Assigned to Divya" value="Field recovery" tone="gold" />
      </div>
      <div className="mt-4 space-y-4">
        {loans.map((l) => {
          const overdueEmi = EMI_SCHEDULES.filter((e) => e.loanId === l.id && e.status === "overdue");
          return (
            <Card key={l.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/loans/${l.id}`} className="font-display text-xl text-navy">{l.loanId}</Link>
                  <p className="text-sm">
                    <Link href={`/customers/${l.customerId}`} className="underline">{customerById(l.customerId)?.name}</Link>
                    {" · "}{branchById(l.branchId)?.name} · {productById(l.productId)?.name}
                  </p>
                </div>
                <StatusBadge value="overdue" />
              </div>
              <dl className="mt-3 grid gap-3 sm:grid-cols-5">
                <Field label="DPD" value={`${l.overdueDays} days · bucket ${bucket(l.overdueDays)}`} />
                <Field label="Principal OS" value={inr(l.outstandingPrincipal)} />
                <Field label="Interest OS" value={inr(l.outstandingInterest)} />
                <Field label="Penal OS" value={inr(l.penalOutstanding)} />
                <Field label="Total demand" value={inr(l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding)} />
              </dl>
              {overdueEmi.length > 0 && (
                <TableWrap>
                  <thead><tr><Th>#</Th><Th>Due</Th><Th>EMI</Th><Th>Penal</Th><Th>Status</Th></tr></thead>
                  <tbody>
                    {overdueEmi.map((e) => (
                      <tr key={e.id}>
                        <Td>{e.installmentNo}</Td>
                        <Td>{formatDate(e.dueDate)}</Td>
                        <Td>{inr(e.emi)}</Td>
                        <Td>{inr(e.penal)}</Td>
                        <Td><StatusBadge value={e.status} /></Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button variant="gold" onClick={() => setPtp((s) => ({ ...s, [l.id]: "2026-08-25" }))}>Log PTP 25 Aug</Button>
                <Link href="/collections"><Button variant="ghost">Post collection</Button></Link>
                {ptp[l.id] && <Pill>PTP {ptp[l.id]} · Divya Selvam</Pill>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
