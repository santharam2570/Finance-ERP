"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader, Card, StatusBadge, TableWrap, Th, Td, Field, StatCard, Button } from "@/components/ui";
import { CHIT_GROUPS } from "@/lib/seed";
import { customerById, branchById } from "@/lib/lookups";
import { formatDate, inr } from "@/lib/format";

export default function ChitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const g = CHIT_GROUPS.find((x) => x.id === id);
  if (!g) return <p className="text-sm text-ink-soft">Chit group not found.</p>;

  return (
    <div>
      <PageHeader
        eyebrow={branchById(g.branchId)?.name}
        title={g.name}
        description={`${g.members} tickets · ${g.durationMonths} months · instalment ${inr(g.installment)} · ${formatDate(g.startDate)} → ${formatDate(g.endDate)}`}
        actions={<><StatusBadge value={g.status} /><Link href="/chit"><Button variant="ghost">All groups</Button></Link></>}
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Chit value" value={inr(g.value, true)} tone="gold" />
        <StatCard label="Members on file" value={`${g.memberList.length} / ${g.members}`} />
        <StatCard label="Auctions held" value={`${g.auctions.length}`} />
        <StatCard label="Foreman (latest)" value={g.auctions.length ? inr(g.auctions[g.auctions.length - 1].foremanCommission) : "—"} />
      </div>
      <Card className="mt-4 p-5">
        <h2 className="font-display mb-3 text-lg">Group terms</h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          <Field label="Group value" value={inr(g.value)} />
          <Field label="Duration" value={`${g.durationMonths} months`} />
          <Field label="Monthly instalment" value={inr(g.installment)} />
          <Field label="Foreman commission" value="5% of chit value per prized auction (demo)" />
          <Field label="Prize money" value="Value − highest bid − foreman" />
          <Field label="Dividend" value="(Discount − foreman) / remaining members" />
        </dl>
      </Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="px-4 py-3 font-display text-lg">Members</div>
          <TableWrap>
            <thead><tr><Th>#</Th><Th>Customer</Th><Th>Joined</Th><Th>Nominee</Th><Th>Status</Th></tr></thead>
            <tbody>
              {g.memberList.map((m) => (
                <tr key={m.id}>
                  <Td>{m.ticketNo}</Td>
                  <Td><Link className="font-semibold text-navy" href={`/customers/${m.customerId}`}>{customerById(m.customerId)?.name}</Link></Td>
                  <Td>{formatDate(m.joiningDate)}</Td>
                  <Td>{m.nominee}</Td>
                  <Td>
                    <StatusBadge value={m.status} />
                    {m.prizedAmount ? <p className="text-xs">{inr(m.prizedAmount)} · month {m.prizedMonth}</p> : null}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
        <Card className="p-5">
          <h2 className="font-display mb-3 text-lg">Auction / bidding</h2>
          {g.auctions.length === 0 && <p className="text-sm text-ink-soft">No auction yet.</p>}
          {g.auctions.map((a) => (
            <div key={a.id} className="mb-3 rounded-xl border border-line p-3 text-sm">
              <p className="font-semibold">Month {a.month} · {formatDate(a.auctionDate)}</p>
              <dl className="mt-2 grid grid-cols-2 gap-2">
                <Field label="Highest discount" value={inr(a.highestDiscount)} />
                <Field label="Prize money" value={inr(a.prizeMoney)} />
                <Field label="Foreman" value={inr(a.foremanCommission)} />
                <Field label="Dividend / member" value={inr(a.dividendPerMember)} />
              </dl>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
