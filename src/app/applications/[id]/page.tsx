"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  PageHeader, Card, StatusBadge, Button, Field, Timeline, CheckRow, Pill, TableWrap, Th, Td, StatCard, Tabs,
} from "@/components/ui";
import { useERP } from "@/lib/store";
import { PRODUCTS, KYC_CHECKLISTS, SANCTION_RULES, WORKFLOW_STAGES, ROLE_LABELS } from "@/lib/seed";
import { customerById, branchById, mediatorById } from "@/lib/lookups";
import { NEXT_STAGE, STAGE_CONTROL, sanctionRole } from "@/lib/workflow";
import { formatDate, inr } from "@/lib/format";
import { computeEmi as emiFn } from "@/lib/calculations";

const TABS = ["Workflow", "Applicant", "Product & terms", "KYC", "Credit", "Sanction"];

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const applications = useERP((s) => s.applications);
  const customers = useERP((s) => s.customers);
  const loans = useERP((s) => s.loans);
  const advance = useERP((s) => s.advanceApplication);
  const reject = useERP((s) => s.rejectApplication);
  const currentUser = useERP((s) => s.currentUser);
  const [tab, setTab] = useState(TABS[0]);

  const app = useMemo(() => applications.find((a) => a.id === id), [applications, id]);
  const customer = useMemo(() => customers.find((c) => c.id === app?.customerId) ?? customerById(app?.customerId ?? ""), [customers, app]);
  const loan = useMemo(() => loans.find((l) => l.applicationId === id), [loans, id]);

  if (!app) return <p className="text-sm text-ink-soft">Application not found.</p>;

  const product = PRODUCTS.find((p) => p.id === app.productId);
  const kyc = KYC_CHECKLISTS.find((k) => k.productId === app.productId);
  const next = NEXT_STAGE[app.status];
  const authority = SANCTION_RULES.find((r) => app.requestedAmount >= r.minAmount && app.requestedAmount <= r.maxAmount);
  const indicativeEmi = product ? emiFn(app.requestedAmount, app.proposedRate, app.tenureMonths, product.interestType) : 0;
  const pf = product ? (app.requestedAmount * product.processingFeePercent) / 100 : 0;

  return (
    <div>
      <PageHeader
        eyebrow={app.applicationId}
        title={customer?.name ?? "Application"}
        description={`${product?.name} · ${inr(app.requestedAmount, true)} · ${app.tenureMonths} months @ ${app.proposedRate}% · ${app.purpose}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusBadge value={app.status} />
            {next && <Button variant="gold" onClick={() => advance(app.id, next.status, next.stage)}>Advance to {next.stage}</Button>}
            {!["closed", "rejected", "active", "overdue", "disbursed"].includes(app.status) && (
              <Button variant="ghost" onClick={() => reject(app.id, `Returned by ${ROLE_LABELS[currentUser.role]}`)}>Reject / return</Button>
            )}
          </div>
        }
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Requested" value={inr(app.requestedAmount, true)} />
        <StatCard label="Indicative EMI" value={inr(indicativeEmi)} tone="gold" />
        <StatCard label="Processing fee" value={inr(pf)} hint="+ 18% GST" />
        <StatCard label="Sanction authority" value={authority ? ROLE_LABELS[authority.authority] : "—"} />
      </div>
      {app.deviation && <p className="mt-3"><Pill>Pricing deviation — MD override required</Pill></p>}

      <div className="mt-5">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />

        {tab === "Workflow" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Stage tracker</h2>
              <p className="mb-3 text-sm text-ink-soft">Current: {app.currentStage} · Updated {formatDate(app.updatedAt)} · Assigned {app.assignedTo}</p>
              <Timeline steps={[...WORKFLOW_STAGES]} current={app.currentStage} />
            </Card>
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Who acts at each stage</h2>
              <TableWrap>
                <thead><tr><Th>Stage</Th><Th>Creates</Th><Th>Verifies</Th><Th>Approves</Th></tr></thead>
                <tbody>
                  {STAGE_CONTROL.map((s) => (
                    <tr key={s.stage} className={s.stage === app.currentStage ? "bg-[#faf6ee]" : ""}>
                      <Td className="font-medium">{s.stage}</Td>
                      <Td className="text-xs">{s.creator}</Td>
                      <Td className="text-xs">{s.verifier}</Td>
                      <Td className="text-xs">{s.approver}</Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
              <p className="mt-3 text-xs text-ink-soft">Rejected files may be resubmitted from Document Upload. You are acting as {ROLE_LABELS[currentUser.role]}.</p>
            </Card>
          </div>
        )}

        {tab === "Applicant" && customer && (
          <Card className="p-5">
            <div className="mb-4 flex justify-between">
              <h2 className="font-display text-lg">{customer.name}</h2>
              <Link href={`/customers/${customer.id}`} className="text-sm font-semibold text-teal">Open customer 360 →</Link>
            </div>
            <dl className="grid gap-3 sm:grid-cols-3">
              <Field label="Customer ID" value={customer.customerId} />
              <Field label="Mobile / email" value={`${customer.mobile} · ${customer.email}`} />
              <Field label="KYC" value={customer.kycStatus} />
              <Field label="Income" value={inr(customer.monthlyIncome)} />
              <Field label="Occupation" value={customer.occupation} />
              <Field label="Risk" value={customer.riskGrade} />
              <Field label="Branch" value={branchById(app.branchId)?.name} />
              <Field label="Mediator" value={mediatorById(app.mediatorId ?? "")?.name ?? "Direct"} />
              <Field label="Address" value={`${customer.address.line1}, ${customer.address.city}`} />
            </dl>
            <h3 className="mt-5 text-sm font-semibold">Related parties</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {customer.relatedParties.map((r) => (
                <div key={r.id} className="rounded-xl border border-line p-3 text-sm">
                  <p className="font-semibold">{r.name}</p>
                  <p className="capitalize text-ink-soft">{r.type.replace("_", " ")} · {r.relation} · {r.mobile}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {tab === "Product & terms" && product && (
          <Card className="p-5">
            <dl className="grid gap-3 sm:grid-cols-3">
              <Field label="Product" value={`${product.name} (${product.code})`} />
              <Field label="Kind / security" value={`${product.kind} · ${product.securityType.replace("_", " ")}`} />
              <Field label="Eligible band" value={`${inr(product.minAmount, true)} – ${inr(product.maxAmount, true)}`} />
              <Field label="Tenure band" value={`${product.minTenureMonths}–${product.maxTenureMonths} months`} />
              <Field label="Requested tenure" value={`${app.tenureMonths} months`} />
              <Field label="Proposed rate" value={`${app.proposedRate}% (product ${product.interestRate}%, band ${product.minInterest}–${product.maxInterest})`} />
              <Field label="Interest type" value={`${product.rateType} / ${product.interestType} / ${product.interestTreatment}`} />
              <Field label="Repayment" value={`${product.repaymentFrequency.replace("_", " ")} · ${product.emiType.replace("_", " ")}`} />
              <Field label="Purpose" value={app.purpose} />
            </dl>
          </Card>
        )}

        {tab === "KYC" && (
          <Card className="p-5">
            <p className="mb-3 text-sm text-ink-soft">
              Verifier {kyc ? ROLE_LABELS[kyc.verifierRole] : "—"} · Approver {kyc ? ROLE_LABELS[kyc.approverRole] : "—"} · Incomplete KYC {kyc?.allowIncomplete ? "may" : "may not"} proceed · Re-KYC every {kyc?.reKycMonths} months
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(kyc?.mandatoryDocs ?? []).map((doc) => {
                const uploaded = customer?.documents.find((d) => d.name.toLowerCase().includes(doc.split(" ")[0].toLowerCase()) || doc.toLowerCase().includes(d.name.toLowerCase()));
                return (
                  <CheckRow
                    key={doc}
                    ok={uploaded?.status === "verified"}
                    label={doc}
                    detail={uploaded ? `${uploaded.status}${uploaded.expiryDate ? ` · exp ${formatDate(uploaded.expiryDate)}` : ""}` : "Not on file"}
                  />
                );
              })}
            </div>
          </Card>
        )}

        {tab === "Credit" && customer && (
          <Card className="p-5">
            <div className="grid gap-2 sm:grid-cols-2">
              <CheckRow ok={customer.kycStatus === "verified"} label="KYC verified" detail={customer.kycStatus} />
              <CheckRow ok={customer.monthlyIncome * 0.4 >= indicativeEmi} label="FOIR / EMI cover" detail={`EMI ${inr(indicativeEmi)} vs 40% of income ${inr(customer.monthlyIncome * 0.4)}`} />
              <CheckRow ok={!!customer.relatedParties.find((r) => r.type === "guarantor")} label="Guarantor on file" />
              <CheckRow ok={app.requestedAmount >= (product?.minAmount ?? 0) && app.requestedAmount <= (product?.maxAmount ?? 0)} label="Amount within product band" />
              <CheckRow ok={app.tenureMonths >= (product?.minTenureMonths ?? 0) && app.tenureMonths <= (product?.maxTenureMonths ?? 0)} label="Tenure within product band" />
              <CheckRow ok={!app.deviation} label="No interest deviation" detail={app.deviation ? "Override queued to MD" : "Within min–max rate"} />
              <CheckRow ok={["A", "B"].includes(customer.riskGrade)} label="Risk grade A/B" detail={`Grade ${customer.riskGrade}`} />
              <CheckRow ok={product?.eligibleCategories.includes(customer.category) ?? false} label="Customer type eligible for product" />
            </div>
          </Card>
        )}

        {tab === "Sanction" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">Matrix</h2>
              {SANCTION_RULES.map((r) => (
                <div key={r.label} className={`mb-2 rounded-xl border px-3 py-2 text-sm ${authority?.label === r.label ? "border-gold bg-[#faf6ee]" : "border-line"}`}>
                  <p className="font-semibold">{r.label}</p>
                  <p className="text-ink-soft">{ROLE_LABELS[r.authority]}{r.maxAmount > 25_00_000 ? " + additional / board" : ""}</p>
                </div>
              ))}
              <p className="mt-3 text-sm">This file requires <strong>{ROLE_LABELS[sanctionRole(app.requestedAmount)]}</strong>. Sanction validity 30 days; expiry needs re-approval. Rate override and deviation always need MD.</p>
              {loan && (
                <p className="mt-3 text-sm">
                  Loan already generated: <Link className="font-semibold text-navy" href={`/loans/${loan.id}`}>{loan.loanId}</Link> · {loan.status}
                </p>
              )}
            </Card>
            <Card className="p-5">
              <h2 className="font-display mb-3 text-lg">File remarks</h2>
              <p className="text-sm">{app.remarks ?? "No deficiency memo. Credit note pending accountant pack."}</p>
              <p className="mt-3 text-xs text-ink-soft">Created {formatDate(app.createdAt)} · Last movement {formatDate(app.updatedAt)}</p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
