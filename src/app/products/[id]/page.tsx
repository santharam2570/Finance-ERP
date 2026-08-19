"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader, Card, StatusBadge, TableWrap, Th, Td, Field, Pill, Button, StatCard } from "@/components/ui";
import { PRODUCTS, KYC_CHECKLISTS, CHARGES, ROLE_LABELS } from "@/lib/seed";
import { useERP } from "@/lib/store";
import { inr, percent } from "@/lib/format";
import { customerById } from "@/lib/lookups";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const p = PRODUCTS.find((x) => x.id === id);
  const loans = useERP((s) => s.loans);
  const applications = useERP((s) => s.applications);
  if (!p) return <p className="text-sm text-ink-soft">Product not found.</p>;
  const kyc = KYC_CHECKLISTS.find((k) => k.productId === p.id);
  const book = loans.filter((l) => l.productId === p.id);
  const files = applications.filter((a) => a.productId === p.id);

  return (
    <div>
      <PageHeader
        eyebrow={p.code}
        title={p.name}
        description={`${p.kind} loan · ${p.securityType.replace("_", " ")} security · ${p.rateType} ${p.interestType} interest`}
        actions={<><StatusBadge value={p.status} /><Link href="/products"><Button variant="ghost">All products</Button></Link></>}
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Live book" value={inr(book.filter((l) => l.status !== "closed").reduce((s, l) => s + l.outstandingPrincipal, 0), true)} tone="gold" />
        <StatCard label="Accounts" value={`${book.length}`} />
        <StatCard label="Pipeline" value={`${files.filter((a) => !["closed", "rejected", "active", "overdue"].includes(a.status)).length}`} />
        <StatCard label="Rate" value={percent(p.interestRate)} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Product configuration</h2>
          <dl className="grid grid-cols-2 gap-3">
            <Field label="Product name / code" value={`${p.name} / ${p.code}`} />
            <Field label="Business / personal" value={p.kind} />
            <Field label="Min / max amount" value={`${inr(p.minAmount)} – ${inr(p.maxAmount)}`} />
            <Field label="Min / max tenure" value={`${p.minTenureMonths} – ${p.maxTenureMonths} months`} />
            <Field label="Security type" value={p.securityType.replace("_", " ")} />
            <Field label="Eligible customers" value={p.eligibleCategories.map((c) => c.replace("_", " ")).join(", ")} />
          </dl>
        </Card>
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Interest configuration</h2>
          <dl className="grid grid-cols-2 gap-3">
            <Field label="Default rate" value={`${p.interestRate}%`} />
            <Field label="Min / max rate" value={`${p.minInterest}% / ${p.maxInterest}%`} />
            <Field label="Fixed / floating" value={p.rateType} />
            <Field label="Method" value={p.interestType.replace("_", " ")} />
            <Field label="Frequency" value={p.interestFrequency} />
            <Field label="Treatment" value={p.interestTreatment.replace("_", " ")} />
          </dl>
        </Card>
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Repayment & penal</h2>
          <dl className="grid grid-cols-2 gap-3">
            <Field label="Frequency" value={p.repaymentFrequency.replace("_", " ")} />
            <Field label="EMI type" value={p.emiType.replace("_", " ")} />
            <Field label="Processing fee" value={`${p.processingFeePercent}%`} />
            <Field label="Penal" value={`${p.penalRatePercent}% per month`} />
            <Field label="Grace days" value={`${p.graceDays}`} />
            <Field label="Foreclosure" value={`${p.foreclosurePercent}%`} />
          </dl>
        </Card>
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">KYC checklist</h2>
          <p className="mb-2 text-xs text-ink-soft">Verifier {kyc ? ROLE_LABELS[kyc.verifierRole] : "—"} · Approver {kyc ? ROLE_LABELS[kyc.approverRole] : "—"} · Re-KYC {kyc?.reKycMonths}m</p>
          <ul className="space-y-1 text-sm">
            {p.mandatoryDocs.map((d) => <li key={d} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold" />{d}</li>)}
          </ul>
        </Card>
      </div>
      <Card className="mt-4">
        <div className="px-4 py-3 font-display text-lg">Accounts on this product</div>
        <TableWrap>
          <thead><tr><Th>Loan / file</Th><Th>Customer</Th><Th>Amount</Th><Th>Status</Th></tr></thead>
          <tbody>
            {book.map((l) => (
              <tr key={l.id}>
                <Td><Link className="font-semibold text-navy" href={`/loans/${l.id}`}>{l.loanId}</Link></Td>
                <Td><Link href={`/customers/${l.customerId}`}>{customerById(l.customerId)?.name}</Link></Td>
                <Td>{inr(l.sanctionedAmount, true)}</Td>
                <Td><StatusBadge value={l.status} /></Td>
              </tr>
            ))}
            {files.filter((a) => !book.some((l) => l.applicationId === a.id)).map((a) => (
              <tr key={a.id}>
                <Td><Link className="font-semibold text-navy" href={`/applications/${a.id}`}>{a.applicationId}</Link></Td>
                <Td><Link href={`/customers/${a.customerId}`}>{customerById(a.customerId)?.name}</Link></Td>
                <Td>{inr(a.requestedAmount, true)}</Td>
                <Td><StatusBadge value={a.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <div className="mt-3 flex flex-wrap gap-2">
        {CHARGES.map((c) => <Pill key={c.id}>{c.name}</Pill>)}
      </div>
    </div>
  );
}
