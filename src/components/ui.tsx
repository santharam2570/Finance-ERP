import { clsx } from "clsx";

export function cn(...inputs: Array<string | false | null | undefined>) {
  return clsx(inputs);
}

export const STATUS_TONE: Record<string, string> = {
  active: "bg-teal-soft text-teal",
  verified: "bg-teal-soft text-teal",
  cleared: "bg-teal-soft text-teal",
  paid: "bg-teal-soft text-teal",
  posted: "bg-teal-soft text-teal",
  closed: "bg-[#ece7dc] text-ink-soft",
  sanctioned: "bg-[#e8f0ea] text-ok",
  disbursed: "bg-[#e4eef8] text-navy-mid",
  pending: "bg-[#f6edd2] text-[#8a6a12]",
  pending_approval: "bg-[#f6edd2] text-[#8a6a12]",
  queued: "bg-[#f6edd2] text-[#8a6a12]",
  kyc_pending: "bg-[#f6edd2] text-[#8a6a12]",
  incomplete: "bg-[#f6edd2] text-[#8a6a12]",
  overdue: "bg-[#f8e6e8] text-rose",
  bounced: "bg-[#f8e6e8] text-rose",
  rejected: "bg-[#f8e6e8] text-rose",
  expired: "bg-[#f8e6e8] text-rose",
  defaulted: "bg-[#f8e6e8] text-rose",
  clawed_back: "bg-[#f8e6e8] text-rose",
  draft: "bg-[#ece7dc] text-ink-soft",
  applied: "bg-[#e4eef8] text-navy-mid",
  documents_uploaded: "bg-[#e4eef8] text-navy-mid",
  kyc_verified: "bg-teal-soft text-teal",
  credit_review: "bg-[#f6edd2] text-[#8a6a12]",
  accountant_review: "bg-[#f6edd2] text-[#8a6a12]",
  md_approval: "bg-[#f3e6c8] text-[#7a5a10]",
  received: "bg-[#e4eef8] text-navy-mid",
  deposited: "bg-[#f6edd2] text-[#8a6a12]",
  re_presented: "bg-[#f3e6c8] text-[#7a5a10]",
  cancelled: "bg-[#ece7dc] text-ink-soft",
  reversed: "bg-[#ece7dc] text-ink-soft",
  running: "bg-teal-soft text-teal",
  forming: "bg-[#f6edd2] text-[#8a6a12]",
  sent: "bg-teal-soft text-teal",
  accrued: "bg-[#f6edd2] text-[#8a6a12]",
  payable: "bg-[#e4eef8] text-navy-mid",
  prized: "bg-[#f3e6c8] text-[#7a5a10]",
  missing: "bg-[#f8e6e8] text-rose",
  uploaded: "bg-[#e4eef8] text-navy-mid",
  upcoming: "bg-[#ece7dc] text-ink-soft",
  due: "bg-[#f6edd2] text-[#8a6a12]",
  partial: "bg-[#f6edd2] text-[#8a6a12]",
  waived: "bg-[#ece7dc] text-ink-soft",
  inactive: "bg-[#ece7dc] text-ink-soft",
  suspended: "bg-[#f8e6e8] text-rose",
  written_off: "bg-[#ece7dc] text-ink-soft",
  restructured: "bg-[#e4eef8] text-navy-mid",
  agreement_generated: "bg-[#e4eef8] text-navy-mid",
  preview: "bg-[#ece7dc] text-ink-soft",
  failed: "bg-[#f8e6e8] text-rose",
};

export function StatusBadge({ value }: { value: string }) {
  const tone = STATUS_TONE[value] ?? "bg-[#ece7dc] text-ink-soft";
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase", tone)}>
      {value.replaceAll("_", " ")}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">{eyebrow}</p>
        )}
        <h1 className="font-display text-3xl font-medium tracking-tight text-navy-deep">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink-soft">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-line bg-card shadow-[0_1px_0_rgba(16,35,63,0.04)]", className)}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "navy",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "navy" | "gold" | "teal" | "rose";
}) {
  const bar = {
    navy: "from-navy to-navy-mid",
    gold: "from-gold to-gold-soft",
    teal: "from-teal to-[#3aa39b]",
    rose: "from-rose to-[#c46b78]",
  }[tone];
  return (
    <Card className="relative overflow-hidden p-4">
      <div className={cn("absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r", bar)} />
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{label}</p>
      <p className="font-display mt-2 text-2xl text-navy-deep">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </Card>
  );
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th className={cn("border-b border-line bg-[#faf6ee] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft", className)}>
      {children}
    </th>
  );
}

export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cn("border-b border-line/70 px-3 py-2.5 text-ink", className)}>{children}</td>;
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "gold";
  type?: "button" | "submit";
  className?: string;
}) {
  const styles = {
    primary: "bg-navy text-cream hover:bg-navy-mid",
    gold: "bg-gold text-navy-deep hover:bg-gold-soft",
    ghost: "bg-transparent text-navy border border-line hover:bg-[#faf6ee]",
    danger: "bg-rose text-white hover:bg-[#7f2e3c]",
  }[variant];
  return (
    <button type={type} onClick={onClick} className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", styles, className)}>
      {children}
    </button>
  );
}

export function Input({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1 block text-[12px] font-medium text-ink-soft">{label}</span>}
      <input
        {...props}
        className={cn(
          "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none ring-gold/30 focus:ring-2",
          props.className,
        )}
      />
    </label>
  );
}

export function Select({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1 block text-[12px] font-medium text-ink-soft">{label}</span>}
      <select
        {...props}
        className={cn(
          "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none ring-gold/30 focus:ring-2",
          props.className,
        )}
      >
        {children}
      </select>
    </label>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="px-3 py-8 text-center text-sm text-ink-soft">{text}</p>;
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-line bg-[#faf6ee] px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
      {children}
    </span>
  );
}

export function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink">{value ?? "—"}</dd>
    </div>
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
}: {
  tabs: string[];
  value: string;
  onChange: (tab: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-1 border-b border-line">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={cn(
            "-mb-px border-b-2 px-3 py-2 text-sm font-medium transition",
            value === tab ? "border-gold text-navy" : "border-transparent text-ink-soft hover:text-navy",
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

export function Timeline({
  steps,
  current,
}: {
  steps: string[];
  current: string;
}) {
  const idx = Math.max(0, steps.findIndex((s) => s === current));
  return (
    <ol className="space-y-0">
      {steps.map((step, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "mt-0.5 h-3 w-3 rounded-full border-2",
                  done && "border-teal bg-teal",
                  active && "border-gold bg-gold",
                  !done && !active && "border-line bg-white",
                )}
              />
              {i < steps.length - 1 && <span className={cn("w-px flex-1 min-h-5", done ? "bg-teal" : "bg-line")} />}
            </div>
            <p className={cn("pb-4 text-sm", active ? "font-semibold text-navy" : done ? "text-teal" : "text-ink-soft")}>
              {step}
              {active && <span className="ml-2 text-[10px] uppercase tracking-wider text-gold">Current</span>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function CheckRow({ ok, label, detail }: { ok: boolean; label: string; detail?: string }) {
  return (
    <div className={cn("rounded-xl px-3 py-2 text-sm", ok ? "bg-teal-soft text-teal" : "bg-[#f8e6e8] text-rose")}>
      <p className="font-semibold">{ok ? "Pass" : "Flag"} · {label}</p>
      {detail && <p className="mt-0.5 text-xs opacity-80">{detail}</p>}
    </div>
  );
}
