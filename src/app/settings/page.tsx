"use client";

import { PageHeader, Card, Pill } from "@/components/ui";
import { COMPANY } from "@/lib/seed";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Settings & Configuration"
        description="Company profile, financial year lock, session, password policy and backup — frontend simulation of admin controls."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-lg">Company</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row k="Legal name" v={COMPANY.legalName} />
            <Row k="GSTIN" v={COMPANY.gstin} />
            <Row k="PAN" v={COMPANY.pan} />
            <Row k="CIN" v={COMPANY.cin} />
            <Row k="FY" v={`${COMPANY.financialYearStart} → ${COMPANY.financialYearEnd}`} />
            <Row k="Address" v={COMPANY.address} />
            <Row k="Contact" v={`${COMPANY.phone} · ${COMPANY.email}`} />
          </dl>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-lg">Control policies</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill>FY lock after auditor close</Pill>
            <Pill>Session timeout 20 min</Pill>
            <Pill>Password 12+ mixed</Pill>
            <Pill>Daily encrypted backup 02:00 IST</Pill>
            <Pill>Audit retention 8 years</Pill>
            <Pill>Maker-checker on disbursement</Pill>
            <Pill>Backdated collection needs BM</Pill>
            <Pill>Interest override needs MD</Pill>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            This prototype stores workflow state in <code>localStorage</code> (key <code>aarohan-erp</code>). Clear site data to reset seed books.
          </p>
        </Card>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line/60 py-1.5">
      <dt className="text-ink-soft">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
