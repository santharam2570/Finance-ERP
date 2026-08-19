"use client";

import { useMemo, useState } from "react";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Select, Button, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { BRANCHES, PRODUCTS } from "@/lib/seed";
import { customerById, branchById, mediatorById, productById } from "@/lib/lookups";
import { formatDate, inr } from "@/lib/format";

const REPORTS = [
  "Outstanding Loans",
  "Daily Collection",
  "Overdue / Ageing",
  "NPA",
  "Interest Receivable",
  "Interest Collected",
  "Penal Interest",
  "Loan Register",
  "Closed Loans",
  "Customer Ledger",
  "Mediator Commission",
  "Cash Book",
  "Bank Book",
  "Receipt Register",
];

export default function ReportsPage() {
  const loans = useERP((s) => s.loans);
  const collections = useERP((s) => s.collections);
  const [report, setReport] = useState("Outstanding Loans");
  const [branch, setBranch] = useState("all");
  const [product, setProduct] = useState("all");

  const outstanding = useMemo(
    () =>
      loans.filter((l) => l.status !== "closed" && l.status !== "sanctioned")
        .filter((l) => branch === "all" || l.branchId === branch)
        .filter((l) => product === "all" || l.productId === product),
    [loans, branch, product],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Report Center"
        description="Filters, grouping and export-ready layouts. Outstanding Loan Report is the default MIS view."
        actions={<Button variant="ghost">Export CSV (simulated)</Button>}
      />
      <Card className="mb-4 grid gap-3 p-4 md:grid-cols-4">
        <Select label="Report" value={report} onChange={(e) => setReport(e.target.value)}>
          {REPORTS.map((r) => <option key={r}>{r}</option>)}
        </Select>
        <Select label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
          <option value="all">All</option>
          {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
        <Select label="Product" value={product} onChange={(e) => setProduct(e.target.value)}>
          <option value="all">All</option>
          {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Export">
          <option>XLSX</option>
          <option>PDF</option>
          <option>CSV</option>
        </Select>
      </Card>
      <div className="mb-3 flex flex-wrap gap-2">
        {["Branch", "Loan Product", "Customer", "Mediator", "Date", "Overdue Status"].map((f) => (
          <Pill key={f}>✓ {f}</Pill>
        ))}
      </div>

      {report === "Daily Collection" ? (
        <Card>
          <TableWrap>
            <thead><tr><Th>Receipt</Th><Th>Date</Th><Th>Mode</Th><Th>Amount</Th><Th>Interest</Th><Th>Principal</Th></tr></thead>
            <tbody>
              {collections.filter((c) => c.status === "posted").map((c) => (
                <tr key={c.id}>
                  <Td>{c.receiptNo}</Td>
                  <Td>{formatDate(c.date)}</Td>
                  <Td className="capitalize">{c.mode.replace("_", " ")}</Td>
                  <Td>{inr(c.amount)}</Td>
                  <Td>{inr(c.allocatedInterest)}</Td>
                  <Td>{inr(c.allocatedPrincipal)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      ) : (
        <Card>
          <div className="px-4 py-3 font-display text-lg">{report}</div>
          <TableWrap>
            <thead>
              <tr>
                <Th>Loan ID</Th>
                <Th>Customer</Th>
                <Th>Disbursed</Th>
                <Th>OS Principal</Th>
                <Th>OS Interest</Th>
                <Th>Penal</Th>
                <Th>Total OS</Th>
                <Th>Next due</Th>
                <Th>DPD</Th>
              </tr>
            </thead>
            <tbody>
              {outstanding.map((l) => (
                <tr key={l.id}>
                  <Td className="font-semibold">{l.loanId}</Td>
                  <Td>
                    {customerById(l.customerId)?.name}
                    <p className="text-xs text-ink-soft">{branchById(l.branchId)?.code} · {productById(l.productId)?.code} · {mediatorById(l.mediatorId ?? "")?.mediatorId ?? "Direct"}</p>
                  </Td>
                  <Td>{inr(l.disbursedAmount, true)}</Td>
                  <Td>{inr(l.outstandingPrincipal, true)}</Td>
                  <Td>{inr(l.outstandingInterest)}</Td>
                  <Td>{inr(l.penalOutstanding)}</Td>
                  <Td className="font-semibold">{inr(l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding, true)}</Td>
                  <Td>{l.nextDueDate ? formatDate(l.nextDueDate) : "—"}</Td>
                  <Td>{l.overdueDays ? <StatusBadge value="overdue" /> : l.overdueDays}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}
    </div>
  );
}
