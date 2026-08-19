"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Button, Pill, Select, StatCard } from "@/components/ui";
import { useERP } from "@/lib/store";
import { WORKFLOW_STAGES, PRODUCTS } from "@/lib/seed";
import { customerById, branchById } from "@/lib/lookups";
import { formatDate, inr } from "@/lib/format";
import { NEXT_STAGE } from "@/lib/workflow";

export default function ApplicationsPage() {
  const applications = useERP((s) => s.applications);
  const advance = useERP((s) => s.advanceApplication);
  const reject = useERP((s) => s.rejectApplication);
  const [filter, setFilter] = useState("all");
  const rows = applications.filter((a) => filter === "all" || a.status === filter);
  const pipeline = applications.filter((a) => !["closed", "rejected", "active", "overdue", "disbursed"].includes(a.status));

  return (
    <div>
      <PageHeader
        eyebrow="Origination"
        title="Loan Applications"
        description="Full origination pipeline from application to closure. Open a file for the complete workflow, KYC, credit and sanction pack."
      />
      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <StatCard label="All files" value={`${applications.length}`} />
        <StatCard label="In pipeline" value={`${pipeline.length}`} tone="gold" />
        <StatCard label="Sanctioned / live" value={`${applications.filter((a) => ["sanctioned", "active", "disbursed"].includes(a.status)).length}`} tone="teal" />
        <StatCard label="Rejected" value={`${applications.filter((a) => a.status === "rejected").length}`} tone="rose" />
      </div>
      <Card className="mb-4 overflow-x-auto p-4">
        <div className="flex min-w-max gap-2">
          {WORKFLOW_STAGES.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className="rounded-full border border-gold/40 bg-[#faf6ee] px-3 py-1 text-[11px] font-semibold text-navy">{s}</div>
              {i < WORKFLOW_STAGES.length - 1 && <span className="text-gold">→</span>}
            </div>
          ))}
        </div>
      </Card>
      <div className="mb-3 flex justify-end">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {[...new Set(applications.map((a) => a.status))].map((s) => (
            <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
          ))}
        </Select>
      </div>
      <Card>
        <TableWrap>
          <thead>
            <tr>
              <Th>Application</Th>
              <Th>Customer</Th>
              <Th>Product</Th>
              <Th>Amount</Th>
              <Th>Stage</Th>
              <Th>Updated</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const next = NEXT_STAGE[a.status];
              return (
                <tr key={a.id} className="hover:bg-[#faf6ee]">
                  <Td>
                    <Link href={`/applications/${a.id}`} className="font-semibold text-navy">{a.applicationId}</Link>
                    {a.deviation && <Pill>Deviation</Pill>}
                    <p className="text-xs text-ink-soft">{a.purpose}</p>
                  </Td>
                  <Td>
                    <p>{customerById(a.customerId)?.name}</p>
                    <p className="text-xs text-ink-soft">{branchById(a.branchId)?.code}</p>
                  </Td>
                  <Td>{PRODUCTS.find((p) => p.id === a.productId)?.code}</Td>
                  <Td>
                    {inr(a.requestedAmount, true)}
                    <p className="text-xs text-ink-soft">{a.tenureMonths}m @ {a.proposedRate}%</p>
                  </Td>
                  <Td>
                    <StatusBadge value={a.status} />
                    <p className="mt-1 text-xs text-ink-soft">{a.currentStage}</p>
                  </Td>
                  <Td>{formatDate(a.updatedAt)}</Td>
                  <Td>
                    <div className="flex gap-2">
                      {next && (
                        <Button variant="gold" onClick={() => advance(a.id, next.status, next.stage)}>Advance</Button>
                      )}
                      <Link href={`/applications/${a.id}`}><Button variant="ghost">Open</Button></Link>
                      {!["closed", "rejected", "active", "overdue", "disbursed"].includes(a.status) && (
                        <Button variant="ghost" onClick={() => reject(a.id, "Rejected from pipeline simulation")}>Reject</Button>
                      )}
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
