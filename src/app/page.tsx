"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, StatCard, Card, StatusBadge, TableWrap, Th, Td, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { BRANCHES, PRODUCTS, COMPANY } from "@/lib/seed";
import { inr, formatDate } from "@/lib/format";
import { AlertTriangle, Landmark, Wallet, Banknote } from "lucide-react";

const MONTHS = [
  { m: "Mar", disbursed: 42_00_000, collected: 28_40_000 },
  { m: "Apr", disbursed: 38_50_000, collected: 31_20_000 },
  { m: "May", disbursed: 55_20_000, collected: 36_80_000 },
  { m: "Jun", disbursed: 29_10_000, collected: 41_50_000 },
  { m: "Jul", disbursed: 92_40_000, collected: 39_60_000 },
  { m: "Aug", disbursed: 9_00_000, collected: 33_10_000 },
];

const AGEING = [
  { bucket: "1–30", amount: 2_10_000 },
  { bucket: "31–60", amount: 6_66_560 },
  { bucket: "61–90", amount: 1_81_000 },
  { bucket: "90+", amount: 0 },
];

export default function DashboardPage() {
  const loans = useERP((s) => s.loans);
  const collections = useERP((s) => s.collections);
  const cheques = useERP((s) => s.cheques);
  const applications = useERP((s) => s.applications);

  const active = loans.filter((l) => ["active", "disbursed", "overdue"].includes(l.status));
  const portfolio = active.reduce((s, l) => s + l.outstandingPrincipal, 0);
  const disbursed = loans.reduce((s, l) => s + l.disbursedAmount, 0);
  const collected = loans.reduce((s, l) => s + l.totalCollected, 0);
  const overdueAmt = loans.filter((l) => l.status === "overdue").reduce((s, l) => s + l.outstandingPrincipal + l.outstandingInterest + l.penalOutstanding, 0);
  const interestRecv = active.reduce((s, l) => s + l.outstandingInterest, 0);
  const interestColl = collections.filter((c) => c.status === "posted").reduce((s, c) => s + c.allocatedInterest, 0);
  const todayColl = collections.filter((c) => c.date === "2026-08-18").reduce((s, c) => s + c.amount, 0);
  const npa = overdueAmt;
  const chequeDue = cheques.filter((c) => ["received", "deposited", "re_presented"].includes(c.status)).length;
  const bounce = cheques.filter((c) => c.status === "bounced").length;

  const byProduct = PRODUCTS.map((p) => ({
    name: p.code,
    value: loans.filter((l) => l.productId === p.id && l.status !== "closed").reduce((s, l) => s + l.outstandingPrincipal, 0),
  })).filter((d) => d.value > 0);

  const colors = ["#10233f", "#c9a227", "#0f6e68", "#9b3a4a", "#16325c"];

  const pending = applications.filter((a) =>
    ["draft", "applied", "documents_uploaded", "kyc_pending", "kyc_verified", "credit_review", "accountant_review", "md_approval", "sanctioned"].includes(a.status),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Aarohan Capital Desk"
        title="Executive Dashboard"
        description={`${COMPANY.legalName} · Books as of 18 Aug 2026 · Five branches · Simulated live book`}
        actions={
          <div className="flex gap-2">
            <Pill>Session: Super Admin</Pill>
            <Pill>FY 2026–27 open</Pill>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Portfolio" value={inr(portfolio, true)} hint={`${active.length} live accounts`} tone="navy" />
        <StatCard label="Total Disbursement" value={inr(disbursed, true)} hint="Booked since origin" tone="gold" />
        <StatCard label="Total Collection" value={inr(collected, true)} hint="Lifetime receipts" tone="teal" />
        <StatCard label="Overdue / NPA" value={inr(overdueAmt, true)} hint={`${loans.filter((l) => l.status === "overdue").length} accounts`} tone="rose" />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <StatCard label="Interest Receivable" value={inr(interestRecv, true)} />
        <StatCard label="Interest Collected" value={inr(interestColl, true)} tone="teal" />
        <StatCard label="Today's Collection" value={inr(todayColl)} hint="18 Aug" tone="gold" />
        <StatCard label="Active / Closed" value={`${loans.filter((l) => l.status === "active").length} / ${loans.filter((l) => l.status === "closed").length}`} />
        <StatCard label="Cheques in pipeline" value={String(chequeDue)} hint={`${bounce} bounced`} />
        <StatCard label="Pipeline applications" value={String(pending.length)} />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <Card className="p-4 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg">Disbursement vs Collection</h2>
            <span className="text-xs text-ink-soft">Last 6 months</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHS}>
                <defs>
                  <linearGradient id="d" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10233f" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10233f" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="c" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c9a227" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#c9a227" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e4dccb" strokeDasharray="3 3" />
                <XAxis dataKey="m" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `${v / 100000}L`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => inr(v)} />
                <Area type="monotone" dataKey="disbursed" stroke="#10233f" fill="url(#d)" name="Disbursed" />
                <Area type="monotone" dataKey="collected" stroke="#c9a227" fill="url(#c)" name="Collected" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <h2 className="font-display mb-3 text-lg">Portfolio by product</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byProduct} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3}>
                  {byProduct.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => inr(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap gap-2">
            {byProduct.map((p, i) => (
              <Pill key={p.name}>
                <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: colors[i] }} />
                {p.name}
              </Pill>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="p-4">
          <h2 className="font-display mb-3 text-lg">Overdue ageing</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AGEING}>
                <CartesianGrid stroke="#e4dccb" strokeDasharray="3 3" />
                <XAxis dataKey="bucket" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `${v / 100000}L`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => inr(v)} />
                <Bar dataKey="amount" fill="#9b3a4a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg">Attention queue</h2>
            <Link href="/overdue" className="text-xs font-semibold text-teal">Open recovery →</Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link href="/cheques" className="flex items-start gap-3 rounded-xl border border-line p-3 hover:bg-[#faf6ee]">
              <ReceiptIcon />
              <div>
                <p className="text-sm font-semibold">PDC reminders (15 / 7 / 3)</p>
                <p className="text-xs text-ink-soft">{cheques.filter((c) => c.reminder3 || c.reminder7).length} cheques in reminder window</p>
              </div>
            </Link>
            <Link href="/approvals" className="flex items-start gap-3 rounded-xl border border-line p-3 hover:bg-[#faf6ee]">
              <Banknote className="mt-0.5 h-5 w-5 text-gold" />
              <div>
                <p className="text-sm font-semibold">Sanctions waiting</p>
                <p className="text-xs text-ink-soft">{applications.filter((a) => a.status === "md_approval" || a.status === "accountant_review").length} files above branch limit</p>
              </div>
            </Link>
            <Link href="/overdue" className="flex items-start gap-3 rounded-xl border border-line p-3 hover:bg-[#faf6ee]">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-rose" />
              <div>
                <p className="text-sm font-semibold">Overdue accounts</p>
                <p className="text-xs text-ink-soft">{loans.filter((l) => l.status === "overdue").length} live NPAs need follow-up today</p>
              </div>
            </Link>
            <Link href="/cash" className="flex items-start gap-3 rounded-xl border border-line p-3 hover:bg-[#faf6ee]">
              <Wallet className="mt-0.5 h-5 w-5 text-teal" />
              <div>
                <p className="text-sm font-semibold">Cash handover</p>
                <p className="text-xs text-ink-soft">Trichy cash receipt pending BM approval</p>
              </div>
            </Link>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="font-display text-lg">Branch performance</h2>
            <Landmark className="h-4 w-4 text-gold" />
          </div>
          <TableWrap>
            <thead>
              <tr>
                <Th>Branch</Th>
                <Th>Live loans</Th>
                <Th>Outstanding</Th>
                <Th>Overdue</Th>
              </tr>
            </thead>
            <tbody>
              {BRANCHES.map((b) => {
                const bl = loans.filter((l) => l.branchId === b.id);
                const live = bl.filter((l) => l.status !== "closed");
                const od = bl.filter((l) => l.status === "overdue");
                return (
                  <tr key={b.id}>
                    <Td>
                      <p className="font-medium">{b.name}</p>
                      <p className="text-xs text-ink-soft">{b.manager}</p>
                    </Td>
                    <Td>{live.length}</Td>
                    <Td>{inr(live.reduce((s, l) => s + l.outstandingPrincipal, 0), true)}</Td>
                    <Td>{od.length ? <StatusBadge value="overdue" /> : <StatusBadge value="active" />}</Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        </Card>
        <Card>
          <div className="px-4 py-3">
            <h2 className="font-display text-lg">Today&apos;s dues & recent receipts</h2>
          </div>
          <TableWrap>
            <thead>
              <tr>
                <Th>Receipt</Th>
                <Th>Mode</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {collections.slice(0, 6).map((c) => (
                <tr key={c.id}>
                  <Td>
                    <p className="font-medium">{c.receiptNo}</p>
                    <p className="text-xs text-ink-soft">{formatDate(c.date)}</p>
                  </Td>
                  <Td className="capitalize">{c.mode.replace("_", " ")}</Td>
                  <Td>{inr(c.amount)}</Td>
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

function ReceiptIcon() {
  return <AlertTriangle className="mt-0.5 h-5 w-5 text-gold" />;
}
