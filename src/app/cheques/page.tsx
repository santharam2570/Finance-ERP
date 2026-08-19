"use client";

import Link from "next/link";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Button, StatCard, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { customerById } from "@/lib/lookups";
import { daysUntil, formatDate, inr } from "@/lib/format";
import type { ChequeStatus } from "@/lib/types";

const FLOW: ChequeStatus[] = ["received", "deposited", "cleared"];

export default function ChequesPage() {
  const cheques = useERP((s) => s.cheques);
  const update = useERP((s) => s.updateChequeStatus);
  const bounce = cheques.filter((c) => c.status === "bounced").length;

  return (
    <div>
      <PageHeader
        eyebrow="Servicing"
        title="Cheque / PDC Management"
        description="Status flow: Received → Deposited → Cleared, or Bounced → Re-presented. Reminders at 15 / 7 / 3 days via Email, WhatsApp and SMS."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="In hand" value={`${cheques.filter((c) => c.status === "received").length}`} />
        <StatCard label="Deposited / re-present" value={`${cheques.filter((c) => c.status === "deposited" || c.status === "re_presented").length}`} tone="gold" />
        <StatCard label="Cleared" value={`${cheques.filter((c) => c.status === "cleared").length}`} tone="teal" />
        <StatCard label="Bounced" value={`${bounce}`} tone="rose" />
      </div>
      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Cheque</Th>
              <Th>Customer / Loan</Th>
              <Th>Date</Th>
              <Th>Amount</Th>
              <Th>Reminders</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {cheques.map((c) => {
              const d = daysUntil(c.chequeDate);
              const next = c.status === "received" ? "deposited" : c.status === "deposited" || c.status === "re_presented" ? "cleared" : null;
              return (
                <tr key={c.id}>
                  <Td>
                    <p className="font-semibold">{c.chequeNo}</p>
                    <p className="text-xs text-ink-soft">{c.bankName} · {c.ifsc}</p>
                  </Td>
                  <Td>
                    <p><Link href={`/customers/${c.customerId}`} className="font-medium text-navy">{customerById(c.customerId)?.name}</Link></p>
                    <p className="text-xs text-ink-soft"><Link href={`/loans/${c.loanId}`}>{c.loanId}</Link></p>
                  </Td>
                  <Td>
                    {formatDate(c.chequeDate)}
                    <p className="text-xs text-ink-soft">{d >= 0 ? `${d}d to present` : `${Math.abs(d)}d ago`}</p>
                  </Td>
                  <Td>{inr(c.amount)}</Td>
                  <Td className="space-x-1">
                    {c.reminder15 && <Pill>15d</Pill>}
                    {c.reminder7 && <Pill>7d</Pill>}
                    {c.reminder3 && <Pill>3d</Pill>}
                  </Td>
                  <Td>
                    <StatusBadge value={c.status} />
                    {c.bounceReason && <p className="text-xs text-rose">{c.bounceReason}</p>}
                  </Td>
                  <Td className="space-x-1">
                    {next && <Button variant="gold" onClick={() => update(c.id, next)}>Mark {next.replace("_", " ")}</Button>}
                    {c.status === "deposited" && <Button variant="ghost" onClick={() => update(c.id, "bounced")}>Bounce</Button>}
                    {c.status === "bounced" && <Button variant="ghost" onClick={() => update(c.id, "re_presented")}>Re-present</Button>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      <p className="mt-3 text-xs text-ink-soft">Flow also includes {FLOW.join(" → ")}. Bounce charges ₹750 + GST from charge master.</p>
    </div>
  );
}
