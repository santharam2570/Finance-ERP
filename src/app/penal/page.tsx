"use client";

import { PageHeader, Card, TableWrap, Th, Td, StatCard } from "@/components/ui";
import { LOANS, EMI_SCHEDULES, CHARGES } from "@/lib/seed";
import { customerById } from "@/lib/lookups";
import { inr, inrExact } from "@/lib/format";
import { penalInterest } from "@/lib/calculations";

export default function PenalPage() {
  const overdueEmis = EMI_SCHEDULES.filter((r) => r.status === "overdue");
  const book = LOANS.filter((l) => l.penalOutstanding > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Servicing"
        title="Penal Charges Management"
        description="2% per month on overdue EMI after product grace. Does not compound unless flagged. Waiver only by MD / Branch Manager per charge master."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Penal outstanding" value={inr(book.reduce((s, l) => s + l.penalOutstanding, 0))} tone="rose" />
        <StatCard label="Overdue instalments" value={`${overdueEmis.length}`} />
        <StatCard label="GST on penal" value="Not applied" tone="gold" />
      </div>
      <Card className="mt-4 p-5 text-sm">
        <p>
          Worked rule: Due 10 Aug, grace 3 days, penalty from 14 Aug at 2% / month. Example on ₹50,720 overdue for 42 days:
          {" "}
          <strong>
            {inrExact(penalInterest({ overdueAmount: 50720, overdueDays: 42, graceDays: 3, monthlyRate: 2 }))}
          </strong>
        </p>
        <p className="mt-2 text-ink-soft">Waiver permission: {CHARGES.find((c) => c.id === "CH-PEN")?.waiverApprover.replace("_", " ")}</p>
      </Card>
      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr><Th>Loan</Th><Th>Customer</Th><Th>DPD</Th><Th>Grace</Th><Th>Penal OS</Th><Th>Instalment penal</Th></tr>
          </thead>
          <tbody>
            {book.map((l) => (
              <tr key={l.id}>
                <Td className="font-semibold">{l.loanId}</Td>
                <Td>{customerById(l.customerId)?.name}</Td>
                <Td>{l.overdueDays}</Td>
                <Td>3–7 days (product)</Td>
                <Td>{inr(l.penalOutstanding)}</Td>
                <Td>{inrExact(overdueEmis.filter((e) => e.loanId === l.id).reduce((s, e) => s + e.penal, 0))}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
