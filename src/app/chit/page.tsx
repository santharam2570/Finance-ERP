"use client";

import Link from "next/link";
import { PageHeader, Card, StatCard, StatusBadge, TableWrap, Th, Td, Pill, Button } from "@/components/ui";
import { CHIT_GROUPS } from "@/lib/seed";
import { customerById, branchById } from "@/lib/lookups";
import { formatDate, inr } from "@/lib/format";

export default function ChitPage() {
  const running = CHIT_GROUPS.filter((g) => g.status === "running");
  return (
    <div>
      <PageHeader
        eyebrow="Chit Fund"
        title="Chit Fund Management"
        description="Groups, tickets, monthly auction, foreman commission and dividend. Prize money = group value − bid − foreman."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Running groups" value={`${running.length}`} tone="teal" />
        <StatCard label="Chit value on book" value={inr(CHIT_GROUPS.reduce((s, g) => s + g.value, 0), true)} tone="gold" />
        <StatCard label="Forming" value={`${CHIT_GROUPS.filter((g) => g.status === "forming").length}`} />
      </div>
      <div className="mt-4 space-y-4">
        {CHIT_GROUPS.map((g) => (
          <Card key={g.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-gold">{branchById(g.branchId)?.name}</p>
                <h2 className="font-display text-2xl"><Link href={`/chit/${g.id}`} className="hover:underline">{g.name}</Link></h2>
                <p className="text-sm text-ink-soft">
                  {inr(g.value, true)} · {g.members} members · {g.durationMonths} months · Instalment {inr(g.installment)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge value={g.status} />
                <Link href={`/chit/${g.id}`}><Button variant="gold">Open group</Button></Link>
              </div>
              <Link href={`/chit/${g.id}`}><Button variant="gold">Open group</Button></Link>
            </div>
            <p className="mt-2 text-xs text-ink-soft">{formatDate(g.startDate)} → {formatDate(g.endDate)}</p>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-semibold">Members</h3>
                <TableWrap>
                  <thead><tr><Th>#</Th><Th>Customer</Th><Th>Nominee</Th><Th>Status</Th></tr></thead>
                  <tbody>
                    {g.memberList.map((m) => (
                      <tr key={m.id}>
                        <Td>{m.ticketNo}</Td>
                        <Td><Link href={`/customers/${m.customerId}`}>{customerById(m.customerId)?.name}</Link></Td>
                        <Td>{m.nominee}</Td>
                        <Td>
                          <StatusBadge value={m.status} />
                          {m.prizedAmount ? <p className="text-xs">{inr(m.prizedAmount, true)}</p> : null}
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold">Auctions</h3>
                {g.auctions.length === 0 && <p className="text-sm text-ink-soft">No auction yet — group is forming.</p>}
                {g.auctions.map((a) => (
                  <div key={a.id} className="mb-2 rounded-xl border border-line p-3 text-sm">
                    <div className="flex justify-between">
                      <span>Month {a.month} · {formatDate(a.auctionDate)}</span>
                      <Pill>Foreman {inr(a.foremanCommission)}</Pill>
                    </div>
                    <p className="mt-1">Highest discount {inr(a.highestDiscount)} · Prize {inr(a.prizeMoney, true)}</p>
                    <p className="text-xs text-ink-soft">Dividend / member {inr(a.dividendPerMember)}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
