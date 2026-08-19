"use client";

import { PageHeader, Card, TableWrap, Th, Td, Pill } from "@/components/ui";
import { PERMISSIONS, ROLE_LABELS, USERS } from "@/lib/seed";
import type { UserRole } from "@/lib/types";

const MODULES = ["dashboard", "customers", "kyc", "applications", "loans", "approvals", "disbursements", "collections", "accounting", "reports", "audit", "commissions", "cash"];
const ACTIONS = ["view", "create", "edit", "approve", "delete"] as const;

export default function RolesPage() {
  const roles = Object.keys(ROLE_LABELS) as UserRole[];
  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Roles & Permission Matrix"
        description="Complete matrix as required from the client. Super Admin inherits all modules via wildcard."
      />
      <Card className="mb-4 p-4">
        <p className="text-sm text-ink-soft">{USERS.length} named users mapped to 10 roles. Switch role from the header to preview UI authority on Approvals.</p>
      </Card>
      <Card>
        <TableWrap>
          <thead>
            <tr>
              <Th>Role</Th>
              {MODULES.map((m) => <Th key={m}>{m}</Th>)}
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => {
              const matrix = PERMISSIONS[role] ?? {};
              const star = matrix["*"];
              return (
                <tr key={role}>
                  <Td className="font-semibold">{ROLE_LABELS[role]}</Td>
                  {MODULES.map((m) => {
                    const perms = star ?? matrix[m] ?? [];
                    return (
                      <Td key={m}>
                        <div className="flex flex-wrap gap-1">
                          {ACTIONS.map((a) =>
                            perms.includes(a) ? (
                              <Pill key={a}>{a[0].toUpperCase()}</Pill>
                            ) : (
                              <span key={a} className="text-[10px] text-line">·</span>
                            ),
                          )}
                        </div>
                      </Td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
