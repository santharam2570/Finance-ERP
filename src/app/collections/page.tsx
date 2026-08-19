"use client";

import { useState } from "react";
import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, StatCard, Button, Input, Select } from "@/components/ui";
import { useERP } from "@/lib/store";
import { customerById, branchById } from "@/lib/lookups";
import { formatDate, inr, inrExact } from "@/lib/format";
import { allocatePayment } from "@/lib/calculations";
import type { CollectionMode } from "@/lib/types";

export default function CollectionsPage() {
  const collections = useERP((s) => s.collections);
  const loans = useERP((s) => s.loans);
  const currentUser = useERP((s) => s.currentUser);
  const postCollection = useERP((s) => s.postCollection);
  const posted = collections.filter((c) => c.status === "posted");
  const today = posted.filter((c) => c.date === "2026-08-18");

  const [loanId, setLoanId] = useState("L05");
  const [amount, setAmount] = useState(25000);
  const [mode, setMode] = useState<CollectionMode>("cash");
  const loan = loans.find((l) => l.id === loanId) ?? loans[0];
  const preview = allocatePayment(amount, {
    penal: loan?.penalOutstanding ?? 0,
    charges: 0,
    interest: loan?.outstandingInterest ?? 0,
    principal: loan?.outstandingPrincipal ?? 0,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Servicing"
        title="Collection Management"
        description="Allocation order is locked: Penal → Other charges → Interest → Principal. Partial, reversal and backdated receipts are supported."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Posted receipts" value={`${posted.length}`} />
        <StatCard label="Posted value" value={inr(posted.reduce((s, c) => s + c.amount, 0), true)} tone="teal" />
        <StatCard label="Today (18 Aug)" value={inr(today.reduce((s, c) => s + c.amount, 0))} tone="gold" />
        <StatCard label="Pending approval" value={`${collections.filter((c) => c.status === "pending_approval").length}`} tone="rose" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Post a receipt</h2>
          <div className="space-y-3">
            <Select label="Loan" value={loanId} onChange={(e) => setLoanId(e.target.value)}>
              {loans.filter((l) => l.status !== "closed" && l.status !== "sanctioned").map((l) => (
                <option key={l.id} value={l.id}>{l.loanId}</option>
              ))}
            </Select>
            <Input label="Amount" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
            <Select label="Mode" value={mode} onChange={(e) => setMode(e.target.value as CollectionMode)}>
              {["cash", "bank_transfer", "upi", "cheque", "online"].map((m) => (
                <option key={m} value={m}>{m.replace("_", " ")}</option>
              ))}
            </Select>
            <div className="rounded-xl bg-[#faf6ee] p-3 text-xs space-y-1">
              <p>Penal {inrExact(preview.allocatedPenal)}</p>
              <p>Charges {inrExact(preview.allocatedCharges)}</p>
              <p>Interest {inrExact(preview.allocatedInterest)}</p>
              <p>Principal {inrExact(preview.allocatedPrincipal)}</p>
              <p>Excess {inrExact(preview.excess)}</p>
            </div>
            <Button
              variant="gold"
              onClick={() =>
                loan && postCollection({
                  loanId: loan.id,
                  customerId: loan.customerId,
                  branchId: loan.branchId,
                  collectedBy: currentUser.name,
                  mode,
                  amount,
                  date: "2026-08-18",
                  dues: {
                    penal: loan.penalOutstanding,
                    charges: 0,
                    interest: loan.outstandingInterest,
                    principal: loan.outstandingPrincipal,
                  },
                })
              }
            >
              Simulate posting
            </Button>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <div className="px-4 py-3"><h2 className="font-display text-lg">Receipt register</h2></div>
          <TableWrap>
            <thead>
              <tr>
                <Th>Receipt</Th>
                <Th>Customer</Th>
                <Th>Mode</Th>
                <Th>Amount</Th>
                <Th>Allocation</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {collections.map((c) => (
                <tr key={c.id}>
                  <Td>
                    <p className="font-semibold">{c.receiptNo}</p>
                    <p className="text-xs text-ink-soft">{formatDate(c.date)} · {branchById(c.branchId)?.code}</p>
                  </Td>
                  <Td>{customerById(c.customerId)?.name}</Td>
                  <Td className="capitalize">{c.mode.replace("_", " ")}</Td>
                  <Td>{inr(c.amount)}</Td>
                  <Td className="text-xs text-ink-soft">
                    P {inr(c.allocatedPenal)} · I {inr(c.allocatedInterest)} · Pr {inr(c.allocatedPrincipal)}
                  </Td>
                  <Td><StatusBadge value={c.status} /></Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      </div>
    </div>
  );
}
