"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  PageHeader, Card, StatusBadge, TableWrap, Th, Td, StatCard, Tabs, Field, Pill, Button,
} from "@/components/ui";
import { useERP } from "@/lib/store";
import { EMI_SCHEDULES, JOURNALS, COMMISSIONS, MEDIATORS, PRODUCTS, CHARGES } from "@/lib/seed";
import { customerById, branchById, productById, mediatorById } from "@/lib/lookups";
import { formatDate, formatDateTime, inr, inrExact } from "@/lib/format";

const TABS = ["Summary", "Disbursement", "Schedule", "Collections", "Cheques", "Accounting", "Commissions"];

export default function LoanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const allLoans = useERP((s) => s.loans);
  const allCollections = useERP((s) => s.collections);
  const allCheques = useERP((s) => s.cheques);
  const allNotes = useERP((s) => s.notifications);
  const applications = useERP((s) => s.applications);
  const [tab, setTab] = useState(TABS[0]);

  const loan = useMemo(() => allLoans.find((l) => l.id === id), [allLoans, id]);
  const collections = useMemo(() => allCollections.filter((c) => c.loanId === id), [allCollections, id]);
  const cheques = useMemo(() => allCheques.filter((c) => c.loanId === id), [allCheques, id]);
  const notes = useMemo(() => allNotes.filter((n) => n.loanId === id), [allNotes, id]);
  const schedule = useMemo(() => EMI_SCHEDULES.filter((e) => e.loanId === id), [id]);

  if (!loan) return <p className="text-sm text-ink-soft">Loan not found.</p>;

  const customer = customerById(loan.customerId);
  const product = productById(loan.productId);
  const application = applications.find((a) => a.id === loan.applicationId);
  const os = loan.outstandingPrincipal + loan.outstandingInterest + loan.penalOutstanding;
  const chargeTotal = loan.charges.reduce((s, c) => s + c.amount + c.gst, 0);

  return (
    <div>
      <PageHeader
        eyebrow={product?.name}
        title={loan.loanId}
        description={`${customer?.name} · ${branchById(loan.branchId)?.name} · Sanctioned ${formatDate(loan.sanctionedAt)} by ${loan.sanctionedBy}`}
        actions={
          <div className="flex gap-2">
            <StatusBadge value={loan.status} />
            <Link href="/loans"><Button variant="ghost">Loan book</Button></Link>
          </div>
        }
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Sanctioned" value={inr(loan.sanctionedAmount, true)} />
        <StatCard label="Net disbursed" value={inr(loan.netDisbursed, true)} tone="gold" />
        <StatCard label="EMI" value={inr(loan.emiAmount)} hint={`${loan.repaymentFrequency} · start ${formatDate(loan.emiStartDate)}`} />
        <StatCard label="Total outstanding" value={inr(os, true)} tone={loan.overdueDays ? "rose" : "navy"} />
        <StatCard label="Collected" value={inr(loan.totalCollected, true)} tone="teal" />
      </div>

      <div className="mt-5">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />

        {tab === "Summary" && (
          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="p-5 xl:col-span-2">
              <h2 className="font-display mb-3 text-lg">Account terms</h2>
              <dl className="grid gap-3 sm:grid-cols-3">
                <Field label="Customer" value={<Link className="text-navy underline" href={`/customers/${loan.customerId}`}>{customer?.name}</Link>} />
                <Field label="Application" value={application ? <Link className="text-navy underline" href={`/applications/${application.id}`}>{application.applicationId}</Link> : loan.applicationId} />
                <Field label="Product" value={`${product?.code} · ${product?.kind}`} />
                <Field label="Interest" value={`${loan.interestRate}% ${loan.interestType}`} />
                <Field label="Tenure" value={`${loan.tenureMonths} months · ${loan.repaymentFrequency}`} />
                <Field label="First / next due" value={`${formatDate(loan.firstDueDate)} · ${loan.nextDueDate ? formatDate(loan.nextDueDate) : "—"}`} />
                <Field label="OS principal" value={inr(loan.outstandingPrincipal)} />
                <Field label="OS interest" value={inr(loan.outstandingInterest)} />
                <Field label="Penal OS" value={inr(loan.penalOutstanding)} />
                <Field label="Overdue days" value={String(loan.overdueDays)} />
                <Field label="Mediator" value={mediatorById(loan.mediatorId ?? "")?.name ?? "Direct"} />
                <Field label="Closed on" value={loan.closedAt ? formatDate(loan.closedAt) : "—"} />
              </dl>
            </Card>
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Product rules applied</h2>
              <dl className="space-y-2">
                <Field label="Processing fee" value={`${product?.processingFeePercent}% + GST`} />
                <Field label="Penal" value={`${product?.penalRatePercent}% / month after ${product?.graceDays}d grace`} />
                <Field label="Foreclosure" value={`${product?.foreclosurePercent}%`} />
                <Field label="Security" value={product?.securityType.replace("_", " ")} />
                <Field label="Interest treatment" value={product?.interestTreatment.replace("_", " ")} />
              </dl>
              <p className="mt-3 text-xs text-ink-soft">Charge master waiver of penal sits with {CHARGES.find((c) => c.id === "CH-PEN")?.waiverApprover.replace("_", " ")}.</p>
            </Card>
          </div>
        )}

        {tab === "Disbursement" && (
          <Card className="p-5">
            <h2 className="font-display mb-3 text-lg">Netting sheet</h2>
            <TableWrap>
              <thead><tr><Th>Line</Th><Th>Amount</Th><Th>GST</Th><Th>Total</Th></tr></thead>
              <tbody>
                <tr><Td>Sanction amount</Td><Td>{inrExact(loan.sanctionedAmount)}</Td><Td>—</Td><Td>{inrExact(loan.sanctionedAmount)}</Td></tr>
                {loan.charges.map((c) => (
                  <tr key={c.name}><Td>{c.name}</Td><Td>{inrExact(c.amount)}</Td><Td>{inrExact(c.gst)}</Td><Td>{inrExact(c.amount + c.gst)}</Td></tr>
                ))}
                <tr><Td>Advance interest</Td><Td>{inrExact(loan.advanceInterest)}</Td><Td>—</Td><Td>{inrExact(loan.advanceInterest)}</Td></tr>
                <tr>
                  <Td className="font-semibold">Net credited to customer</Td>
                  <Td /><Td />
                  <Td className="font-semibold">{inrExact(loan.netDisbursed)}</Td>
                </tr>
              </tbody>
            </TableWrap>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <Field label="Mode" value={loan.disbursementMode?.replace("_", " ") ?? "Pending"} />
              <Field label="UTR / reference" value={loan.utr ?? "—"} />
              <Field label="Disbursed on" value={loan.disbursedAt ? formatDate(loan.disbursedAt) : "Not yet"} />
              <Field label="Charges deducted" value={inrExact(chargeTotal)} />
            </dl>
          </Card>
        )}

        {tab === "Schedule" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>#</Th><Th>Due date</Th><Th>Principal</Th><Th>Interest</Th><Th>Penal</Th><Th>EMI</Th><Th>Paid on</Th><Th>Status</Th></tr></thead>
              <tbody>
                {schedule.map((r) => (
                  <tr key={r.id}>
                    <Td>{r.installmentNo}</Td>
                    <Td>{formatDate(r.dueDate)}</Td>
                    <Td>{inrExact(r.principal)}</Td>
                    <Td>{inrExact(r.interest)}</Td>
                    <Td>{r.penal ? inrExact(r.penal) : "—"}</Td>
                    <Td>{inrExact(r.emi)}</Td>
                    <Td>{r.paidOn ? formatDate(r.paidOn) : "—"}</Td>
                    <Td><StatusBadge value={r.status} /></Td>
                  </tr>
                ))}
                {schedule.length === 0 && <tr><Td className="text-ink-soft">Schedule generates after disbursement. Gold / interest-only accounts may not amortise principal monthly.</Td></tr>}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Collections" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>Receipt</Th><Th>Date</Th><Th>Mode</Th><Th>Amount</Th><Th>Allocation P / Ch / I / Pr</Th><Th>Status</Th><Th>Remarks</Th></tr></thead>
              <tbody>
                {collections.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-semibold">{c.receiptNo}</Td>
                    <Td>{formatDate(c.date)}</Td>
                    <Td className="capitalize">{c.mode.replace("_", " ")}</Td>
                    <Td>{inr(c.amount)}</Td>
                    <Td className="text-xs">{inr(c.allocatedPenal)} / {inr(c.allocatedCharges)} / {inr(c.allocatedInterest)} / {inr(c.allocatedPrincipal)}</Td>
                    <Td><StatusBadge value={c.status} /></Td>
                    <Td className="text-xs text-ink-soft">{c.remarks ?? c.reference ?? "—"}</Td>
                  </tr>
                ))}
                {collections.length === 0 && <tr><Td>No receipts posted.</Td></tr>}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Cheques" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>No</Th><Th>Bank / IFSC</Th><Th>Account</Th><Th>Date</Th><Th>Amount</Th><Th>Reminders</Th><Th>Status</Th></tr></thead>
              <tbody>
                {cheques.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-semibold">{c.chequeNo}</Td>
                    <Td>{c.bankName} {c.bankBranch}<p className="text-xs text-ink-soft">{c.ifsc}</p></Td>
                    <Td className="font-mono text-xs">{c.accountNumber}</Td>
                    <Td>{formatDate(c.chequeDate)}</Td>
                    <Td>{inr(c.amount)}</Td>
                    <Td className="space-x-1">{c.reminder15 && <Pill>15</Pill>}{c.reminder7 && <Pill>7</Pill>}{c.reminder3 && <Pill>3</Pill>}</Td>
                    <Td><StatusBadge value={c.status} />{c.bounceReason && <p className="text-xs text-rose">{c.bounceReason}</p>}</Td>
                  </tr>
                ))}
                {cheques.length === 0 && <tr><Td>No PDC on this account.</Td></tr>}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Accounting" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Journals</h2>
              {JOURNALS.filter((j) => j.loanId === id).map((j) => (
                <div key={j.id} className="mb-3 rounded-xl border border-line p-3 text-sm">
                  <p className="font-semibold">{j.voucherNo} · {formatDate(j.date)}</p>
                  <p className="text-xs text-ink-soft">{j.event} · {j.narration}</p>
                  {j.lines.map((l, i) => (
                    <p key={i} className="mt-1 flex justify-between"><span>{l.account}</span><span>Dr {inr(l.debit)} Cr {inr(l.credit)}</span></p>
                  ))}
                </div>
              ))}
              {JOURNALS.filter((j) => j.loanId === id).length === 0 && <p className="text-sm text-ink-soft">No voucher tagged yet.</p>}
            </Card>
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Messages</h2>
              {notes.map((n) => (
                <div key={n.id} className="mb-2 rounded-xl border border-line p-3 text-sm">
                  <p className="font-semibold">{n.event}</p>
                  <p className="text-xs text-ink-soft">{formatDateTime(n.createdAt)} · {n.channels.join(", ")}</p>
                  <p>{n.body}</p>
                </div>
              ))}
              {notes.length === 0 && <p className="text-sm text-ink-soft">No notifications.</p>}
            </Card>
          </div>
        )}

        {tab === "Commissions" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>Date</Th><Th>Mediator</Th><Th>Basis</Th><Th>%</Th><Th>Amount</Th><Th>Type</Th><Th>Status</Th></tr></thead>
              <tbody>
                {COMMISSIONS.filter((c) => c.loanId === id).map((c) => (
                  <tr key={c.id}>
                    <Td>{formatDate(c.date)}</Td>
                    <Td>{MEDIATORS.find((m) => m.id === c.mediatorId)?.name}</Td>
                    <Td>{inr(c.basisAmount, true)}</Td>
                    <Td>{c.percent}%</Td>
                    <Td>{inr(c.amount)}</Td>
                    <Td className="capitalize">{c.type.replace("_", " ")}</Td>
                    <Td><StatusBadge value={c.status} /></Td>
                  </tr>
                ))}
                {COMMISSIONS.filter((c) => c.loanId === id).length === 0 && <tr><Td>No mediator commission on this loan.</Td></tr>}
              </tbody>
            </TableWrap>
          </Card>
        )}
      </div>
    </div>
  );
}
