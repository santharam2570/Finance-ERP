"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Input, Select, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { BRANCHES } from "@/lib/seed";
import { branchById } from "@/lib/lookups";
import { formatDate, inr, maskAadhaar } from "@/lib/format";

export default function CustomersPage() {
  const customers = useERP((s) => s.customers);
  const loans = useERP((s) => s.loans);
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("all");
  const [kyc, setKyc] = useState("all");

  const rows = useMemo(
    () =>
      customers.filter((c) => {
        const hay = `${c.name} ${c.customerId} ${c.mobile} ${c.pan}`.toLowerCase();
        if (q && !hay.includes(q.toLowerCase())) return false;
        if (branch !== "all" && c.branchId !== branch) return false;
        if (kyc !== "all" && c.kycStatus !== kyc) return false;
        return true;
      }),
    [customers, q, branch, kyc],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Origination"
        title="Customer 360°"
        description="Borrower master with KYC, related parties, risk grade and live exposure."
        actions={<Pill>{customers.length} onboarded</Pill>}
      />
      <Card className="mb-4 grid gap-3 p-4 md:grid-cols-3">
        <Input label="Search" placeholder="Name, ID, mobile, PAN" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
          <option value="all">All branches</option>
          {BRANCHES.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </Select>
        <Select label="KYC status" value={kyc} onChange={(e) => setKyc(e.target.value)}>
          <option value="all">All</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
          <option value="incomplete">Incomplete</option>
          <option value="expired">Expired</option>
          <option value="rejected">Rejected</option>
        </Select>
      </Card>
      <Card>
        <TableWrap>
          <thead>
            <tr>
              <Th>Customer</Th>
              <Th>KYC</Th>
              <Th>Category</Th>
              <Th>Branch</Th>
              <Th>Income</Th>
              <Th>Exposure</Th>
              <Th>KYC docs</Th>
              <Th>Since</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const exposure = loans.filter((l) => l.customerId === c.id && l.status !== "closed").reduce((s, l) => s + l.outstandingPrincipal, 0);
              return (
                <tr key={c.id} className="hover:bg-[#faf6ee]">
                  <Td>
                    <Link href={`/customers/${c.id}`} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-gold-soft">
                        {c.photoInitials}
                      </span>
                      <span>
                        <span className="block font-semibold text-navy">{c.name}</span>
                        <span className="block text-xs text-ink-soft">{c.customerId} · {c.mobile} · {maskAadhaar(c.aadhaar)}</span>
                      </span>
                    </Link>
                  </Td>
                  <Td><StatusBadge value={c.kycStatus} /></Td>
                  <Td className="capitalize">{c.category.replace("_", " ")} · {c.riskGrade}</Td>
                  <Td>{branchById(c.branchId)?.code}</Td>
                  <Td>{inr(c.monthlyIncome)}</Td>
                  <Td>{exposure ? inr(exposure, true) : "—"}</Td>
                  <Td className="text-xs">{c.documents.filter((d) => d.status === "verified").length}/{c.documents.length} verified</Td>
                  <Td>{formatDate(c.createdAt)}</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
