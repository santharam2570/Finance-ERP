"use client";

import { PageHeader, Card, TableWrap, Th, Td, StatCard, StatusBadge } from "@/components/ui";
import { COMPANY } from "@/lib/seed";
import { useERP } from "@/lib/store";
import { inr, formatDate } from "@/lib/format";

export default function CashPage() {
  const collections = useERP((s) => s.collections);
  const cash = collections.filter((c) => c.mode === "cash");
  const bank = collections.filter((c) => c.mode === "bank_transfer" || c.mode === "upi" || c.mode === "online");

  return (
    <div>
      <PageHeader
        eyebrow="Finance"
        title="Cash & Bank Management"
        description="Company accounts, cash book, bank book and cashier handover. Trichy cash still awaits BM approval."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Cash receipts (sample)" value={inr(cash.filter((c) => c.status === "posted").reduce((s, c) => s + c.amount, 0))} tone="gold" />
        <StatCard label="Bank / UPI" value={inr(bank.filter((c) => c.status === "posted").reduce((s, c) => s + c.amount, 0), true)} tone="teal" />
        <StatCard label="Pending cash handover" value={`${collections.filter((c) => c.status === "pending_approval").length}`} tone="rose" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {COMPANY.bankAccounts.map((a) => (
          <Card key={a.id} className="p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-gold">{a.type}</p>
            <h2 className="font-display text-xl">{a.bank}</h2>
            <p className="text-sm text-ink-soft">{a.branch}</p>
            <p className="mt-2 font-mono text-sm">{a.accountNumber}</p>
            <p className="text-xs text-ink-soft">{a.ifsc}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <div className="px-4 py-3"><h2 className="font-display text-lg">Cash book</h2></div>
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Receipt</Th><Th>Particulars</Th><Th>Amount</Th><Th>Status</Th></tr></thead>
          <tbody>
            {cash.map((c) => (
              <tr key={c.id}>
                <Td>{formatDate(c.date)}</Td>
                <Td>{c.receiptNo}</Td>
                <Td>{c.collectedBy} · {c.remarks ?? "Cash collection"}</Td>
                <Td>{inr(c.amount)}</Td>
                <Td><StatusBadge value={c.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
