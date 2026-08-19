"use client";

import Link from "next/link";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Pill, StatCard } from "@/components/ui";
import { useERP } from "@/lib/store";
import { KYC_CHECKLISTS, PRODUCTS, ROLE_LABELS } from "@/lib/seed";
import { formatDate } from "@/lib/format";

export default function KycPage() {
  const customers = useERP((s) => s.customers);
  const pending = customers.filter((c) => c.kycStatus !== "verified");

  return (
    <div>
      <PageHeader
        eyebrow="Origination"
        title="KYC & Document Management"
        description="Product-wise mandatory checklist, verification ownership, expiry and re-KYC rules."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Verified" value={`${customers.filter((c) => c.kycStatus === "verified").length}`} tone="teal" />
        <StatCard label="Pending / incomplete" value={`${customers.filter((c) => c.kycStatus === "pending" || c.kycStatus === "incomplete").length}`} tone="gold" />
        <StatCard label="Expired" value={`${customers.filter((c) => c.kycStatus === "expired").length}`} tone="rose" />
        <StatCard label="Rejected" value={`${customers.filter((c) => c.kycStatus === "rejected").length}`} />
      </div>

      <h2 className="font-display mt-6 mb-3 text-xl">Product KYC matrix</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {KYC_CHECKLISTS.map((k) => {
          const p = PRODUCTS.find((x) => x.id === k.productId)!;
          return (
            <Card key={k.productId} className="p-5">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="font-display text-lg">{p.name}</p>
                  <p className="text-xs text-ink-soft">{p.code} · Incomplete KYC may {k.allowIncomplete ? "" : "not "}proceed</p>
                </div>
                <Pill>Re-KYC {k.reKycMonths}m</Pill>
              </div>
              <ul className="mb-3 space-y-1 text-sm">
                {k.mandatoryDocs.map((d) => (
                  <li key={d} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {d}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-soft">
                Verifier: {ROLE_LABELS[k.verifierRole]} · Approver: {ROLE_LABELS[k.approverRole]} · Doc validity {k.expiryMonths} months
              </p>
            </Card>
          );
        })}
      </div>

      <Card className="mt-5">
        <div className="px-4 py-3"><h2 className="font-display text-lg">Exceptions queue</h2></div>
        <TableWrap>
          <thead>
            <tr><Th>Customer</Th><Th>Status</Th><Th>Missing / issue</Th><Th>Onboarded</Th></tr>
          </thead>
          <tbody>
            {pending.map((c) => {
              const issue = c.documents.find((d) => ["missing", "rejected", "expired"].includes(d.status));
              return (
                <tr key={c.id}>
                  <Td>
                    <p className="font-semibold"><Link href={`/customers/${c.id}`} className="text-navy">{c.name}</Link></p>
                    <p className="text-xs text-ink-soft">{c.customerId}</p>
                  </Td>
                  <Td><StatusBadge value={c.kycStatus} /></Td>
                  <Td>{issue ? `${issue.name} · ${issue.status}${issue.rejectionReason ? ` (${issue.rejectionReason})` : ""}` : "Awaiting verification"}</Td>
                  <Td>{formatDate(c.createdAt)}</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>

      <Card className="mt-4">
        <div className="px-4 py-3"><h2 className="font-display text-lg">All customer documents</h2></div>
        <TableWrap>
          <thead>
            <tr><Th>Customer</Th><Th>Document</Th><Th>Type</Th><Th>Mandatory</Th><Th>Uploaded</Th><Th>Expiry</Th><Th>Status</Th></tr>
          </thead>
          <tbody>
            {customers.flatMap((c) =>
              c.documents.map((d) => (
                <tr key={`${c.id}-${d.id}`}>
                  <Td><Link href={`/customers/${c.id}`} className="font-medium text-navy">{c.name}</Link></Td>
                  <Td>{d.name}</Td>
                  <Td className="capitalize">{d.type}</Td>
                  <Td>{d.mandatory ? "Yes" : "No"}</Td>
                  <Td>{d.uploadedAt ? formatDate(d.uploadedAt) : "—"}</Td>
                  <Td>{d.expiryDate ? formatDate(d.expiryDate) : "—"}</Td>
                  <Td><StatusBadge value={d.status} /></Td>
                </tr>
              )),
            )}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
