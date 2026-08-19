"use client";

import { PageHeader, Card, TableWrap, Th, Td, Pill } from "@/components/ui";
import { CHARGES, SANCTION_RULES, PRODUCTS, ROLE_LABELS } from "@/lib/seed";
import { inr } from "@/lib/format";

export default function MastersPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Master Data Management"
        description="Charges, sanction bands and product codes — the configuration layer the client must own."
      />
      <Card className="mb-4">
        <div className="px-4 py-3 font-display text-lg">Loan charges master</div>
        <TableWrap>
          <thead>
            <tr>
              <Th>Charge</Th><Th>Type</Th><Th>Value</Th><Th>GST</Th><Th>Refundable</Th><Th>When</Th><Th>Waiver by</Th>
            </tr>
          </thead>
          <tbody>
            {CHARGES.map((c) => (
              <tr key={c.id}>
                <Td className="font-semibold">{c.name}</Td>
                <Td className="capitalize">{c.type}</Td>
                <Td>{c.type === "percent" ? `${c.value}%` : inr(c.value)}</Td>
                <Td>{c.gstApplicable ? "Yes" : "No"}</Td>
                <Td>{c.refundable ? "Yes" : "No"}</Td>
                <Td>{c.appliedAt}</Td>
                <Td>{c.waiverAllowed ? ROLE_LABELS[c.waiverApprover] : "—"}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Sanction bands</h2>
          {SANCTION_RULES.map((r) => (
            <div key={r.label} className="mb-2 flex justify-between rounded-xl border border-line px-3 py-2 text-sm">
              <span>{r.label}</span>
              <span className="font-semibold">{ROLE_LABELS[r.authority]}</span>
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Product codes</h2>
          <div className="flex flex-wrap gap-2">
            {PRODUCTS.map((p) => (
              <Pill key={p.id}>{p.code} · {p.name}</Pill>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-soft">IDs: Customer CUS-YYYY-nnnnn · Loan AF-BR-YYYY-nnnnn · Application APP-YYYY-nnnnn</p>
        </Card>
      </div>
    </div>
  );
}
