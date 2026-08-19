"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader, Card, StatusBadge, TableWrap, Th, Td, Field, StatCard, Button } from "@/components/ui";
import { MEDIATORS, COMMISSIONS, LOANS } from "@/lib/seed";
import { useERP } from "@/lib/store";
import { branchById, customerById } from "@/lib/lookups";
import { formatDate, inr, percent } from "@/lib/format";

export default function MediatorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const m = MEDIATORS.find((x) => x.id === id);
  const loans = useERP((s) => s.loans);
  if (!m) return <p className="text-sm text-ink-soft">Mediator not found.</p>;
  const linked = loans.filter((l) => l.mediatorId === m.id);
  const comms = COMMISSIONS.filter((c) => c.mediatorId === m.id);

  return (
    <div>
      <PageHeader
        eyebrow={m.mediatorId}
        title={m.name}
        description={`${branchById(m.branchId)?.name} · ${percent(m.commissionPercent)} of ${m.commissionBasis.replaceAll("_", " ")} · ${m.commissionModel.replace("_", " ")}`}
        actions={<><StatusBadge value={m.status} /><Link href="/mediators"><Button variant="ghost">All mediators</Button></Link></>}
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Linked loans" value={`${linked.length}`} />
        <StatCard label="Book sourced" value={inr(linked.reduce((s, l) => s + l.sanctionedAmount, 0), true)} tone="gold" />
        <StatCard label="Commission accrued" value={inr(comms.reduce((s, c) => s + c.amount, 0))} tone="teal" />
        <StatCard label="Clawback" value={inr(comms.filter((c) => c.status === "clawed_back").reduce((s, c) => s + c.amount, 0))} tone="rose" />
      </div>
      <Card className="mt-4 p-5">
        <h2 className="font-display mb-3 text-lg">Master</h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          <Field label="Mobile" value={m.mobile} />
          <Field label="Email" value={m.email} />
          <Field label="PAN" value={m.pan} />
          <Field label="Bank" value={`${m.bankName} · ${m.ifsc}`} />
          <Field label="Account" value={m.accountNumber} />
          <Field label="Effective" value={`${formatDate(m.effectiveFrom)}${m.expiryDate ? ` → ${formatDate(m.expiryDate)}` : ""}`} />
        </dl>
        <p className="mt-3 text-sm text-ink-soft">Models in force: upfront, trail, hybrid, milestone, recovery-linked. Clawback on default for recovery-linked deals.</p>
      </Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="px-4 py-3 font-display text-lg">Sourced loans</div>
          <TableWrap>
            <thead><tr><Th>Loan</Th><Th>Customer</Th><Th>Amount</Th><Th>Status</Th></tr></thead>
            <tbody>
              {linked.map((l) => (
                <tr key={l.id}>
                  <Td><Link className="font-semibold text-navy" href={`/loans/${l.id}`}>{l.loanId}</Link></Td>
                  <Td>{customerById(l.customerId)?.name}</Td>
                  <Td>{inr(l.sanctionedAmount, true)}</Td>
                  <Td><StatusBadge value={l.status} /></Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
        <Card>
          <div className="px-4 py-3 font-display text-lg">Commission ledger</div>
          <TableWrap>
            <thead><tr><Th>Date</Th><Th>Type</Th><Th>Amount</Th><Th>Status</Th></tr></thead>
            <tbody>
              {comms.map((c) => (
                <tr key={c.id}>
                  <Td>{formatDate(c.date)}</Td>
                  <Td className="capitalize">{c.type.replace("_", " ")}</Td>
                  <Td>{inr(c.amount)}</Td>
                  <Td><StatusBadge value={c.status} /></Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      </div>
    </div>
  );
}
