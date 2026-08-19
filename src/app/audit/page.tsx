"use client";

import { PageHeader, Card, TableWrap, Th, Td, Pill } from "@/components/ui";
import { useERP } from "@/lib/store";
import { ROLE_LABELS } from "@/lib/seed";
import { formatDateTime } from "@/lib/format";

export default function AuditPage() {
  const logs = useERP((s) => s.auditLogs);
  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Audit Trail"
        description="Immutable activity log. Every simulate action (advance, collect, cheque status) appends a row in this browser session."
      />
      <Card>
        <TableWrap>
          <thead>
            <tr><Th>When</Th><Th>Actor</Th><Th>Module</Th><Th>Action</Th><Th>Entity</Th><Th>Details</Th></tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <Td className="text-xs">{formatDateTime(l.at)}</Td>
                <Td>
                  {l.actor}
                  <p className="text-xs text-ink-soft">{ROLE_LABELS[l.role]}</p>
                </Td>
                <Td><Pill>{l.module}</Pill></Td>
                <Td className="font-semibold">{l.action}</Td>
                <Td className="font-mono text-xs">{l.entityId}</Td>
                <Td className="max-w-md text-sm">{l.details}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
