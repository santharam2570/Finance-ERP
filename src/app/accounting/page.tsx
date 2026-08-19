"use client";

import { PageHeader, Card, TableWrap, Th, Td, StatCard, Pill } from "@/components/ui";
import { LEDGER, JOURNALS } from "@/lib/seed";
import { formatDate, inr, inrExact } from "@/lib/format";

const EVENTS = [
  "Loan disbursement",
  "Interest accrual",
  "Interest collection",
  "Principal collection",
  "Charge collection",
  "Penal charge",
  "Cheque bounce",
  "Commission payment",
  "Foreclosure",
  "Loan closure",
];

export default function AccountingPage() {
  const byType = (t: string) => LEDGER.filter((a) => a.type === t);
  return (
    <div>
      <PageHeader
        eyebrow="Finance"
        title="Finance & Accounting"
        description="Chart of accounts and event-driven journals. Designed so Tally / Ind AS posting can attach later without UI change."
      />
      <div className="grid gap-3 md:grid-cols-5">
        {(["asset", "liability", "income", "expense", "equity"] as const).map((t) => (
          <StatCard key={t} label={t} value={`${byType(t).length} ledgers`} />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {EVENTS.map((e) => <Pill key={e}>{e}</Pill>)}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="px-4 py-3"><h2 className="font-display text-lg">Chart of accounts</h2></div>
          <TableWrap>
            <thead><tr><Th>Code</Th><Th>Ledger</Th><Th>Type</Th><Th>Group</Th></tr></thead>
            <tbody>
              {LEDGER.map((a) => (
                <tr key={a.code}>
                  <Td className="font-mono text-xs">{a.code}</Td>
                  <Td>{a.name}</Td>
                  <Td className="capitalize">{a.type}</Td>
                  <Td>{a.group}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
        <Card>
          <div className="px-4 py-3"><h2 className="font-display text-lg">Recent journals</h2></div>
          <div className="space-y-4 p-4">
            {JOURNALS.map((j) => (
              <div key={j.id} className="rounded-xl border border-line p-3">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{j.voucherNo}</span>
                  <span className="text-ink-soft">{formatDate(j.date)}</span>
                </div>
                <p className="text-xs text-ink-soft">{j.narration}</p>
                <table className="mt-2 w-full text-xs">
                  <tbody>
                    {j.lines.map((l, i) => (
                      <tr key={i}>
                        <td>{l.account}</td>
                        <td className="text-right">{l.debit ? inrExact(l.debit) : ""}</td>
                        <td className="text-right">{l.credit ? inrExact(l.credit) : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
