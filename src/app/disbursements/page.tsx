"use client";

import Link from "next/link";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, StatCard, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { customerById } from "@/lib/lookups";
import { formatDate, inr, inrExact } from "@/lib/format";
import { gstOn, netDisbursement } from "@/lib/calculations";

export default function DisbursementsPage() {
  const loans = useERP((s) => s.loans);

  const sample = {
    sanction: 10_00_000,
    pf: 20_000,
    gst: gstOn(20_000),
    advance: 15_000,
  };

  return (
    <div>
      <PageHeader
        eyebrow="Credit"
        title="Disbursement Management"
        description="Bank / cash / cheque / split disbursement. Net amount = sanction − charges − advance interest."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Disbursed book" value={inr(loans.reduce((s, l) => s + l.disbursedAmount, 0), true)} tone="navy" />
        <StatCard label="Net credited" value={inr(loans.reduce((s, l) => s + l.netDisbursed, 0), true)} tone="gold" />
        <StatCard label="Awaiting disbursal" value={`${loans.filter((l) => l.status === "sanctioned").length}`} />
        <StatCard label="Modes" value="NEFT · Cash · Chq" tone="teal" />
      </div>

      <Card className="mt-4 p-5">
        <h2 className="font-display mb-2 text-lg">Worked example</h2>
        <p className="text-sm text-ink-soft">
          Sanction ₹{sample.sanction.toLocaleString("en-IN")} − Processing ₹{sample.pf.toLocaleString("en-IN")} − GST ₹{sample.gst.toLocaleString("en-IN")} − Advance interest ₹{sample.advance.toLocaleString("en-IN")} ={" "}
          <strong className="text-navy">{inr(netDisbursement(sample.sanction, sample.pf + sample.gst, sample.advance))}</strong>
        </p>
      </Card>

      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr>
              <Th>Loan</Th>
              <Th>Customer</Th>
              <Th>Sanctioned</Th>
              <Th>Charges</Th>
              <Th>Advance int.</Th>
              <Th>Net</Th>
              <Th>Mode / UTR</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {loans.map((l) => (
              <tr key={l.id}>
                <Td className="font-semibold"><Link href={`/loans/${l.id}`} className="text-navy">{l.loanId}</Link></Td>
                <Td><Link href={`/customers/${l.customerId}`}>{customerById(l.customerId)?.name}</Link></Td>
                <Td>{inr(l.sanctionedAmount, true)}</Td>
                <Td>{inrExact(l.charges.reduce((s, c) => s + c.amount + c.gst, 0))}</Td>
                <Td>{inrExact(l.advanceInterest)}</Td>
                <Td>{l.netDisbursed ? inr(l.netDisbursed, true) : "—"}</Td>
                <Td>
                  <p className="capitalize">{l.disbursementMode?.replace("_", " ") ?? "Pending"}</p>
                  <p className="text-xs text-ink-soft">{l.utr ?? formatDate(l.sanctionedAt)}</p>
                  {l.disbursementMode === "multiple" && <Pill>Split</Pill>}
                </Td>
                <Td><StatusBadge value={l.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
