"use client";

import { useState } from "react";
import { PageHeader, Card, Select, Pill } from "@/components/ui";
import { NOTIFICATIONS } from "@/lib/seed";

export default function CommunicationPage() {
  const [id, setId] = useState(NOTIFICATIONS[0].id);
  const n = NOTIFICATIONS.find((x) => x.id === id)!;

  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="WhatsApp / Email Communication"
        description="Template preview for customer, staff and mediator messages. Production will bind MSG91 / WhatsApp Business / SES."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <Select label="Template" value={id} onChange={(e) => setId(e.target.value)}>
            {NOTIFICATIONS.map((x) => (
              <option key={x.id} value={x.id}>{x.event} — {x.recipient}</option>
            ))}
          </Select>
          <div className="mt-4 space-y-2 text-sm">
            <p><span className="text-ink-soft">To:</span> {n.recipient}</p>
            <p><span className="text-ink-soft">CC:</span> {n.cc.join(", ") || "—"}</p>
            <div className="flex flex-wrap gap-1">{n.channels.map((c) => <Pill key={c}>{c}</Pill>)}</div>
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-gold">Email preview</p>
            <h2 className="font-display mt-1 text-xl">{n.subject}</h2>
            <div className="gold-rule my-3" />
            <p className="text-sm leading-relaxed">{n.body}</p>
            <p className="mt-4 text-xs text-ink-soft">Aarohan Finance Pvt. Ltd. · Do not share OTPs · This is a simulated send.</p>
          </Card>
          <Card className="mx-auto max-w-sm rounded-[2rem] border-4 border-navy p-3">
            <p className="mb-2 text-center text-[11px] uppercase tracking-[0.2em] text-ink-soft">WhatsApp</p>
            <div className="rounded-2xl bg-[#dcf8c6] p-3 text-sm text-[#0b141a]">{n.body}</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
