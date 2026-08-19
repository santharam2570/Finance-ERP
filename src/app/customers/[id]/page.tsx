"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  PageHeader, Card, StatusBadge, TableWrap, Th, Td, Pill, StatCard, Tabs, Field, Button,
} from "@/components/ui";
import { useERP } from "@/lib/store";
import { PRODUCTS, EMI_SCHEDULES, AUDIT_LOGS, COMMISSIONS, MEDIATORS } from "@/lib/seed";
import { branchById, mediatorById } from "@/lib/lookups";
import { formatDate, formatDateTime, inr, inrExact, maskAadhaar, maskPan } from "@/lib/format";

const TABS = ["Overview", "Identity", "Parties", "Documents", "Loans", "Collections", "Cheques", "Communications"];

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const customers = useERP((s) => s.customers);
  const allLoans = useERP((s) => s.loans);
  const allApplications = useERP((s) => s.applications);
  const allCollections = useERP((s) => s.collections);
  const allCheques = useERP((s) => s.cheques);
  const allNotes = useERP((s) => s.notifications);
  const [tab, setTab] = useState(TABS[0]);

  const customer = useMemo(() => customers.find((c) => c.id === id), [customers, id]);
  const loans = useMemo(() => allLoans.filter((l) => l.customerId === id), [allLoans, id]);
  const applications = useMemo(() => allApplications.filter((a) => a.customerId === id), [allApplications, id]);
  const collections = useMemo(() => allCollections.filter((c) => c.customerId === id), [allCollections, id]);
  const cheques = useMemo(() => allCheques.filter((c) => c.customerId === id), [allCheques, id]);
  const notes = useMemo(() => allNotes.filter((n) => n.customerId === id), [allNotes, id]);

  if (!customer) return <p className="text-sm text-ink-soft">Customer not found.</p>;

  const live = loans.filter((l) => l.status !== "closed" && l.status !== "sanctioned");
  const outstanding = live.reduce((s, l) => s + l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding, 0);
  const collected = collections.filter((c) => c.status === "posted").reduce((s, c) => s + c.amount, 0);
  const mediator = mediatorById(customer.mediatorId ?? "");
  const branch = branchById(customer.branchId);
  const schedules = EMI_SCHEDULES.filter((e) => loans.some((l) => l.id === e.loanId));

  return (
    <div>
      <PageHeader
        eyebrow={`${customer.customerId} · ${branch?.name}`}
        title={customer.name}
        description={`${customer.occupation} · ${customer.category.replace("_", " ")} · Risk grade ${customer.riskGrade} · Onboarded ${formatDate(customer.createdAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge value={customer.kycStatus} />
            <Link href="/customers"><Button variant="ghost">All customers</Button></Link>
          </div>
        }
      />

      <div className="mb-4 flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy font-display text-xl text-gold-soft">
          {customer.photoInitials}
        </span>
        <div className="text-sm text-ink-soft">
          <p>{customer.mobile} · {customer.email}</p>
          <p>PAN {maskPan(customer.pan)} · Aadhaar {maskAadhaar(customer.aadhaar)}</p>
          <p>{customer.address.line1}, {customer.address.city}, {customer.address.state} {customer.address.pincode}</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Monthly income" value={inr(customer.monthlyIncome)} />
        <StatCard label="Live exposure" value={inr(outstanding, true)} tone="gold" />
        <StatCard label="Lifetime collection" value={inr(collected, true)} tone="teal" />
        <StatCard label="Live / closed loans" value={`${live.length} / ${loans.filter((l) => l.status === "closed").length}`} />
        <StatCard label="Pipeline files" value={`${applications.filter((a) => !["closed", "rejected", "active", "overdue"].includes(a.status)).length}`} />
      </div>

      <div className="mt-5">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />

        {tab === "Overview" && (
          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="p-5 xl:col-span-2">
              <h2 className="font-display mb-3 text-lg">Relationship snapshot</h2>
              <dl className="grid gap-3 sm:grid-cols-3">
                <Field label="Customer ID" value={customer.customerId} />
                <Field label="Branch" value={`${branch?.name} (${branch?.code})`} />
                <Field label="Mediator" value={mediator?.name ?? "Direct sourcing"} />
                <Field label="Gender / DOB" value={`${customer.gender} · ${formatDate(customer.dob)}`} />
                <Field label="Occupation" value={customer.occupation} />
                <Field label="Risk / KYC" value={`Grade ${customer.riskGrade} · ${customer.kycStatus}`} />
              </dl>
              <h3 className="mt-5 text-sm font-semibold">Linked loans</h3>
              <TableWrap>
                <thead><tr><Th>Loan</Th><Th>Product</Th><Th>Sanction</Th><Th>OS</Th><Th>Next due</Th><Th>Status</Th></tr></thead>
                <tbody>
                  {loans.map((l) => (
                    <tr key={l.id}>
                      <Td><Link className="font-semibold text-navy" href={`/loans/${l.id}`}>{l.loanId}</Link></Td>
                      <Td>{PRODUCTS.find((p) => p.id === l.productId)?.name}</Td>
                      <Td>{inr(l.sanctionedAmount, true)}</Td>
                      <Td>{inr(l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding, true)}</Td>
                      <Td>{l.nextDueDate ? formatDate(l.nextDueDate) : "—"}</Td>
                      <Td><StatusBadge value={l.status} /></Td>
                    </tr>
                  ))}
                  {loans.length === 0 && <tr><Td className="text-ink-soft">No disbursed loan yet</Td></tr>}
                </tbody>
              </TableWrap>
            </Card>
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Open applications</h2>
              <div className="space-y-3">
                {applications.map((a) => (
                  <Link key={a.id} href={`/applications/${a.id}`} className="block rounded-xl border border-line p-3 hover:bg-[#faf6ee]">
                    <p className="text-xs text-ink-soft">{a.applicationId}</p>
                    <p className="font-semibold">{PRODUCTS.find((p) => p.id === a.productId)?.name}</p>
                    <p className="text-sm">{inr(a.requestedAmount, true)} · {a.tenureMonths}m @ {a.proposedRate}%</p>
                    <StatusBadge value={a.status} />
                    <p className="mt-1 text-xs text-ink-soft">{a.currentStage} · {a.purpose}</p>
                  </Link>
                ))}
                {applications.length === 0 && <p className="text-sm text-ink-soft">No applications.</p>}
              </div>
            </Card>
          </div>
        )}

        {tab === "Identity" && (
          <Card className="p-5">
            <dl className="grid gap-4 sm:grid-cols-3">
              <Field label="Legal / trade name" value={customer.name} />
              <Field label="Mobile" value={customer.mobile} />
              <Field label="Email" value={customer.email} />
              <Field label="PAN (masked)" value={maskPan(customer.pan)} />
              <Field label="Aadhaar (masked)" value={maskAadhaar(customer.aadhaar)} />
              <Field label="Date of birth" value={formatDate(customer.dob)} />
              <Field label="Gender" value={customer.gender} />
              <Field label="Category" value={customer.category.replace("_", " ")} />
              <Field label="Occupation" value={customer.occupation} />
              <Field label="Declared monthly income" value={inr(customer.monthlyIncome)} />
              <Field label="Address line 1" value={customer.address.line1} />
              <Field label="City / District" value={`${customer.address.city} / ${customer.address.district}`} />
              <Field label="State / PIN" value={`${customer.address.state} ${customer.address.pincode}`} />
              <Field label="Branch manager" value={branch?.manager} />
              <Field label="Mediator" value={mediator ? `${mediator.name} (${mediator.mediatorId})` : "Direct"} />
            </dl>
          </Card>
        )}

        {tab === "Parties" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>Type</Th><Th>Name</Th><Th>Relation</Th><Th>Mobile</Th><Th>PAN</Th><Th>Share</Th></tr></thead>
              <tbody>
                {customer.relatedParties.map((r) => (
                  <tr key={r.id}>
                    <Td className="capitalize">{r.type.replace("_", " ")}</Td>
                    <Td className="font-semibold">{r.name}</Td>
                    <Td>{r.relation}</Td>
                    <Td>{r.mobile}</Td>
                    <Td>{r.pan ?? "—"}</Td>
                    <Td>{r.sharePercent ? `${r.sharePercent}%` : "—"}</Td>
                  </tr>
                ))}
                {customer.relatedParties.length === 0 && (
                  <tr><Td className="text-ink-soft">No co-applicant, guarantor, nominee or reference captured.</Td></tr>
                )}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Documents" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>Document</Th><Th>Type</Th><Th>Mandatory</Th><Th>Uploaded</Th><Th>Expiry</Th><Th>Status</Th></tr></thead>
              <tbody>
                {customer.documents.map((d) => (
                  <tr key={d.id}>
                    <Td className="font-semibold">{d.name}</Td>
                    <Td className="capitalize">{d.type}</Td>
                    <Td>{d.mandatory ? <Pill>Mandatory</Pill> : "Optional"}</Td>
                    <Td>{d.uploadedAt ? formatDate(d.uploadedAt) : "—"}</Td>
                    <Td>{d.expiryDate ? formatDate(d.expiryDate) : "—"}</Td>
                    <Td>
                      <StatusBadge value={d.status} />
                      {d.rejectionReason && <p className="text-xs text-rose">{d.rejectionReason}</p>}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Loans" && (
          <div className="space-y-4">
            {loans.map((l) => {
              const emi = schedules.filter((s) => s.loanId === l.id);
              return (
                <Card key={l.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link href={`/loans/${l.id}`} className="font-display text-xl text-navy">{l.loanId}</Link>
                      <p className="text-sm text-ink-soft">{PRODUCTS.find((p) => p.id === l.productId)?.name} · {l.interestRate}% {l.interestType} · {l.tenureMonths} months</p>
                    </div>
                    <StatusBadge value={l.status} />
                  </div>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-4">
                    <Field label="Sanctioned" value={inr(l.sanctionedAmount)} />
                    <Field label="Net disbursed" value={inr(l.netDisbursed)} />
                    <Field label="EMI" value={inr(l.emiAmount)} />
                    <Field label="Outstanding" value={inr(l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding)} />
                  </dl>
                  {emi.length > 0 && (
                    <TableWrap>
                      <thead><tr><Th>#</Th><Th>Due</Th><Th>EMI</Th><Th>Principal</Th><Th>Interest</Th><Th>Penal</Th><Th>Status</Th></tr></thead>
                      <tbody>
                        {emi.slice(0, 8).map((r) => (
                          <tr key={r.id}>
                            <Td>{r.installmentNo}</Td>
                            <Td>{formatDate(r.dueDate)}</Td>
                            <Td>{inrExact(r.emi)}</Td>
                            <Td>{inrExact(r.principal)}</Td>
                            <Td>{inrExact(r.interest)}</Td>
                            <Td>{r.penal ? inrExact(r.penal) : "—"}</Td>
                            <Td><StatusBadge value={r.status} /></Td>
                          </tr>
                        ))}
                      </tbody>
                    </TableWrap>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {tab === "Collections" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>Receipt</Th><Th>Date</Th><Th>Mode</Th><Th>Amount</Th><Th>Penal</Th><Th>Interest</Th><Th>Principal</Th><Th>Status</Th></tr></thead>
              <tbody>
                {collections.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-semibold">{c.receiptNo}</Td>
                    <Td>{formatDate(c.date)}</Td>
                    <Td className="capitalize">{c.mode.replace("_", " ")}</Td>
                    <Td>{inr(c.amount)}</Td>
                    <Td>{inr(c.allocatedPenal)}</Td>
                    <Td>{inr(c.allocatedInterest)}</Td>
                    <Td>{inr(c.allocatedPrincipal)}</Td>
                    <Td><StatusBadge value={c.status} /></Td>
                  </tr>
                ))}
                {collections.length === 0 && <tr><Td className="text-ink-soft">No receipts yet.</Td></tr>}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Cheques" && (
          <Card>
            <TableWrap>
              <thead><tr><Th>Cheque</Th><Th>Bank</Th><Th>Date</Th><Th>Amount</Th><Th>Reminders</Th><Th>Status</Th></tr></thead>
              <tbody>
                {cheques.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-semibold">{c.chequeNo}</Td>
                    <Td>{c.bankName} · {c.ifsc}</Td>
                    <Td>{formatDate(c.chequeDate)}</Td>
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
                  </tr>
                ))}
                {cheques.length === 0 && <tr><Td className="text-ink-soft">No PDC instruments.</Td></tr>}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {tab === "Communications" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="px-4 py-3 font-display text-lg">Notifications</div>
              <div className="space-y-2 p-4">
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-line p-3 text-sm">
                    <div className="flex justify-between gap-2">
                      <p className="font-semibold">{n.event}</p>
                      <StatusBadge value={n.status} />
                    </div>
                    <p className="text-xs text-ink-soft">{formatDateTime(n.createdAt)} · {n.channels.join(", ")}</p>
                    <p className="mt-1">{n.subject}</p>
                    <p className="mt-1 text-ink-soft">{n.body}</p>
                  </div>
                ))}
                {notes.length === 0 && <p className="text-sm text-ink-soft">No messages logged.</p>}
              </div>
            </Card>
            <Card>
              <div className="px-4 py-3 font-display text-lg">Audit touching this customer</div>
              <div className="space-y-2 p-4 text-sm">
                {AUDIT_LOGS.filter((a) => a.details.toLowerCase().includes(customer.name.split(" ")[0].toLowerCase()) || applications.some((x) => x.id === a.entityId) || loans.some((x) => x.id === a.entityId) || customer.id === a.entityId).map((a) => (
                  <div key={a.id} className="rounded-xl border border-line p-3">
                    <p className="text-xs text-ink-soft">{formatDateTime(a.at)} · {a.actor}</p>
                    <p><span className="font-semibold">{a.action}</span> · {a.module}</p>
                    <p className="text-ink-soft">{a.details}</p>
                  </div>
                ))}
              </div>
              {mediator && (
                <div className="border-t border-line p-4 text-sm">
                  <p className="font-semibold">Mediator commission on linked loans</p>
                  {COMMISSIONS.filter((c) => loans.some((l) => l.id === c.loanId)).map((c) => (
                    <p key={c.id} className="mt-1">{MEDIATORS.find((m) => m.id === c.mediatorId)?.name} · {inr(c.amount)} · {c.type} · {c.status}</p>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
