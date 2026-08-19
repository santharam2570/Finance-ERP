"use client";

import { PageHeader, Card, TableWrap, Th, Td, StatusBadge, Pill, StatCard } from "@/components/ui";
import { useERP } from "@/lib/store";
import { formatDateTime } from "@/lib/format";

export default function NotificationsPage() {
  const items = useERP((s) => s.notifications);
  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Notification Center"
        description="Event bus for EMI due, 15/7/3 reminders, bounce, overdue, KYC expiry and closure. Channels: Email, WhatsApp, SMS, in-app."
      />
      <div className="grid gap-3 md:grid-cols-4">
        <StatCard label="Sent" value={`${items.filter((n) => n.status === "sent").length}`} tone="teal" />
        <StatCard label="Queued" value={`${items.filter((n) => n.status === "queued").length}`} tone="gold" />
        <StatCard label="Events" value={`${new Set(items.map((n) => n.event)).size}`} />
        <StatCard label="With CC" value={`${items.filter((n) => n.cc.length).length}`} />
      </div>
      <Card className="mt-4">
        <TableWrap>
          <thead>
            <tr><Th>When</Th><Th>Event</Th><Th>To</Th><Th>Channels</Th><Th>Subject</Th><Th>CC</Th><Th>Status</Th></tr>
          </thead>
          <tbody>
            {items.map((n) => (
              <tr key={n.id}>
                <Td className="text-xs">{formatDateTime(n.createdAt)}</Td>
                <Td className="font-semibold">{n.event}</Td>
                <Td>
                  {n.recipient}
                  <p className="text-xs capitalize text-ink-soft">{n.recipientType}</p>
                </Td>
                <Td className="space-x-1">{n.channels.map((c) => <Pill key={c}>{c}</Pill>)}</Td>
                <Td className="max-w-xs text-sm">{n.subject}</Td>
                <Td className="text-xs text-ink-soft">{n.cc.join(", ") || "—"}</Td>
                <Td><StatusBadge value={n.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
