"use client";

import { useMemo, useState } from "react";
import { PageHeader, Card, StatCard, Input, Select, Button, TableWrap, Th, Td, StatusBadge } from "@/components/ui";
import { computeEmi, flatInterest, generateSchedule, penalInterest, reducingEmi } from "@/lib/calculations";
import { inr, inrExact } from "@/lib/format";
import type { InterestType } from "@/lib/types";

export default function InterestPage() {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(18);
  const [tenure, setTenure] = useState(12);
  const [type, setType] = useState<InterestType>("reducing");
  const [start, setStart] = useState("2026-09-05");
  const [grace, setGrace] = useState(3);
  const [overdueDays, setOverdueDays] = useState(0);

  const emi = computeEmi(principal, rate, tenure, type);
  const flatI = flatInterest(principal, rate, tenure);
  const reducingSample = reducingEmi(principal, rate, tenure);
  const schedule = useMemo(
    () => generateSchedule({ loanId: "SIM", principal, annualRate: rate, tenureMonths: tenure, startDate: start, interestType: type }),
    [principal, rate, tenure, start, type],
  );
  const penal = penalInterest({ overdueAmount: emi, overdueDays, graceDays: grace, monthlyRate: 2 });

  return (
    <div>
      <PageHeader
        eyebrow="Credit"
        title="Interest Calculation Engine"
        description="Flat, reducing-balance and penal interest — formulas as configured for Aarohan products. Use sample case ₹5,00,000 / 18% / 12 months."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <h2 className="font-display mb-4 text-lg">Inputs</h2>
          <div className="space-y-3">
            <Input label="Principal (₹)" type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} />
            <Input label="Annual rate %" type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
            <Input label="Tenure (months)" type="number" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} />
            <Select label="Interest type" value={type} onChange={(e) => setType(e.target.value as InterestType)}>
              <option value="reducing">Reducing balance</option>
              <option value="flat">Flat</option>
              <option value="daily_reducing">Daily reducing</option>
            </Select>
            <Input label="First EMI date" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            <Input label="Grace days" type="number" value={grace} onChange={(e) => setGrace(Number(e.target.value))} />
            <Input label="Overdue days (penal sim)" type="number" value={overdueDays} onChange={(e) => setOverdueDays(Number(e.target.value))} />
            <Button onClick={() => { setPrincipal(500000); setRate(18); setTenure(12); setStart("2026-09-05"); setType("reducing"); }}>
              Load sample case
            </Button>
          </div>
        </Card>
        <div className="space-y-3 lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="EMI" value={inr(emi)} tone="gold" />
            <StatCard label="Flat interest (life)" value={inr(flatI)} />
            <StatCard label="Reducing EMI" value={inr(reducingSample)} tone="teal" />
          </div>
          <Card className="p-5">
            <h2 className="font-display mb-2 text-lg">Formulas in force</h2>
            <div className="space-y-2 text-sm leading-relaxed text-ink-soft">
              <p><strong className="text-ink">A. Flat:</strong> Interest = Principal × Rate × Tenure(years). EMI = (P + I) / n</p>
              <p><strong className="text-ink">B. Reducing:</strong> EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ − 1) where r = annual/12</p>
              <p><strong className="text-ink">C. Penal:</strong> Starts after grace. 2% per month on overdue EMI, simple unless compounding is switched on. GST not applied on penal at Aarohan.</p>
              <p>Due 10 Aug + 3 day grace → penalty from 14 Aug. Simulated penal on one EMI: <strong className="text-rose">{inrExact(penal)}</strong></p>
            </div>
          </Card>
        </div>
      </div>
      <Card className="mt-4">
        <div className="px-4 py-3"><h2 className="font-display text-lg">Generated schedule</h2></div>
        <TableWrap>
          <thead>
            <tr><Th>#</Th><Th>Due</Th><Th>Principal</Th><Th>Interest</Th><Th>EMI</Th><Th>Status</Th></tr>
          </thead>
          <tbody>
            {schedule.map((r) => (
              <tr key={r.id}>
                <Td>{r.installmentNo}</Td>
                <Td>{r.dueDate}</Td>
                <Td>{inrExact(r.principal)}</Td>
                <Td>{inrExact(r.interest)}</Td>
                <Td>{inrExact(r.emi)}</Td>
                <Td><StatusBadge value={r.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
