"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Select, StatCard, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { PRODUCTS, BRANCHES } from "@/lib/seed";
import { customerById, branchById, productById, mediatorById } from "@/lib/lookups";
import { formatDate, inr } from "@/lib/format";

export default function LoansPage() {
  const loans = useERP((s) => s.loans);
  const [status, setStatus] = useState("all");
  const [branch, setBranch] = useState("all");
  const [product, setProduct] = useState("all");

  const rows = useMemo(
    () =>
      loans.filter((l) => {
        if (status !== "all" && l.status !== status) return false;
        if (branch !== "all" && l.branchId !== branch) return false;
        if (product !== "all" && l.productId !== product) return false;
        return true;
      }),
    [loans, status, branch, product],
  );

  const live = loans.filter((l) => !["closed", "sanctioned"].includes(l.status));

  return (
    <div>
      <PageHeader
        eyebrow="Credit"
        title="Loan Book"
        description="Every sanctioned and live account with outstanding, DPD, product and next due. Open a row for the full loan 360."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Accounts" value={`${loans.length}`} />
        <StatCard label="Live outstanding" value={inr(live.reduce((s, l) => s + l.outstandingPrincipal, 0), true)} tone="gold" />
        <StatCard label="Overdue" value={`${loans.filter((l) => l.status === "overdue").length}`} tone="rose" />
        <StatCard label="Closed" value={`${loans.filter((l) => l.status === "closed").length}`} tone="teal" />
      </div>
      <Card className="my-4 grid gap-3 p-4 md:grid-cols-3">
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All</option>
          {[...new Set(loans.map((l) => l.status))].map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
          <option value="all">All</option>
          {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
        <Select label="Product" value={product} onChange={(e) => setProduct(e.target.value)}>
          <option value="all">All</option>
          {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
      </Card>
      <Card>
        <TableWrap>
          <thead>
            <tr>
              <Th>Loan ID</Th>
              <Th>Customer</Th>
              <Th>Product</Th>
              <Th>Sanction / Net</Th>
              <Th>Rate / EMI</Th>
              <Th>Outstanding</Th>
              <Th>Next due</Th>
              <Th>DPD</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="hover:bg-[#faf6ee]">
                <Td>
                  <Link href={`/loans/${l.id}`} className="font-semibold text-navy">{l.loanId}</Link>
                  <p className="text-xs text-ink-soft">{branchById(l.branchId)?.code} · {mediatorById(l.mediatorId ?? "")?.mediatorId ?? "Direct"}</p>
                </Td>
                <Td>
                  <Link href={`/customers/${l.customerId}`} className="hover:underline">{customerById(l.customerId)?.name}</Link>
                </Td>
                <Td>{productById(l.productId)?.code}</Td>
                <Td>
                  {inr(l.sanctionedAmount, true)}
                  <p className="text-xs text-ink-soft">Net {inr(l.netDisbursed, true)}</p>
                </Td>
                <Td>
                  {l.interestRate}% {l.interestType}
                  <p className="text-xs text-ink-soft">{inr(l.emiAmount)}</p>
                </Td>
                <Td>{inr(l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding, true)}</Td>
                <Td>{l.nextDueDate ? formatDate(l.nextDueDate) : "—"}</Td>
                <Td>{l.overdueDays ? <Pill>{l.overdueDays} d</Pill> : "0"}</Td>
                <Td><StatusBadge value={l.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
