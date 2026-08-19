"use client";

import { PageHeader, Card, StatCard, StatusBadge } from "@/components/ui";
import { BRANCHES } from "@/lib/seed";
import { useERP } from "@/lib/store";
import { inr } from "@/lib/format";

export default function BranchesPage() {
  const loans = useERP((s) => s.loans);
  const customers = useERP((s) => s.customers);
  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Branch Management"
        description="Five operating locations under Chennai HO with managers, books and local sanction limits."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {BRANCHES.map((b) => {
          const bl = loans.filter((l) => l.branchId === b.id && l.status !== "closed");
          return (
            <Card key={b.id} className="p-5">
              <div className="flex justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-gold">{b.code}</p>
                  <h2 className="font-display text-2xl">{b.name}</h2>
                </div>
                <StatusBadge value={b.status} />
              </div>
              <p className="mt-1 text-sm text-ink-soft">{b.address}</p>
              <p className="text-sm">{b.phone} · BM {b.manager}</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <StatCard label="Customers" value={`${customers.filter((c) => c.branchId === b.id).length}`} />
                <StatCard label="Live loans" value={`${bl.length}`} />
                <StatCard label="OS" value={inr(bl.reduce((s, l) => s + l.outstandingPrincipal, 0), true)} tone="gold" />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
