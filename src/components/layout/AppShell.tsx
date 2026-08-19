"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BadgePercent,
  Banknote,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Building2,
  CalendarClock,
  CircleDollarSign,
  ClipboardCheck,
  Coins,
  Database,
  FilePlus2,
  GitPullRequest,
  Globe,
  Handshake,
  KeyRound,
  Landmark,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Percent,
  Receipt,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Stamp,
  Users,
  Wallet,
} from "lucide-react";
import { NAV, COMPANY, ROLE_LABELS, USERS } from "@/lib/seed";
import { useERP } from "@/lib/store";
import { cn } from "@/components/ui";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, Users, ShieldCheck, FilePlus2, ClipboardCheck, Layers, Percent, Stamp, BookMarked, Banknote,
  CalendarClock, Wallet, AlertTriangle, CircleDollarSign, Receipt, Handshake, BadgePercent, Coins,
  BookOpen, Landmark, Bell, MessageSquare, BarChart3, Globe, GitPullRequest, ScrollText, KeyRound,
  Building2, Database, Settings,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentUser = useERP((s) => s.currentUser);
  const setRole = useERP((s) => s.setRole);

  useEffect(() => {
    void useERP.persist.rehydrate();
  }, []);
  const groups = Array.from(new Set(NAV.map((n) => n.group)));
  const isPortal = pathname.startsWith("/portal");

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[272px] shrink-0 flex-col bg-navy-deep text-cream">
        <div className="px-5 pb-4 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold font-display text-lg text-navy-deep">
              अ
            </div>
            <div>
              <p className="font-display text-lg leading-tight">{COMPANY.name}</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-soft">Finance ERP</p>
            </div>
          </div>
          <div className="gold-rule mt-4" />
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-6">
          {groups.map((group) => (
            <div key={group}>
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea0b8]">
                {group}
              </p>
              <div className="space-y-0.5">
                {NAV.filter((n) => n.group === group).map((item) => {
                  const Icon = ICONS[item.icon] ?? LayoutDashboard;
                  const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition",
                        active ? "bg-navy-mid text-gold-soft" : "text-[#d6deea] hover:bg-navy hover:text-white",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-3 text-[11px] text-[#8ea0b8]">
          FY {COMPANY.financialYearStart.slice(0, 4)}–{COMPANY.financialYearEnd.slice(2, 4)} · Prototype
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-[#fffdf8]/90 px-6 py-3 backdrop-blur">
          <div className="flex max-w-md flex-1 items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink-soft">
            <Search className="h-4 w-4" />
            <input className="w-full bg-transparent outline-none" placeholder="Search loans, customers, receipts…" />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={currentUser.role}
              onChange={(e) => setRole(e.target.value as typeof currentUser.role)}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium"
            >
              {USERS.map((u) => (
                <option key={u.id} value={u.role}>
                  {ROLE_LABELS[u.role]}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-xs font-semibold text-gold-soft">
                {currentUser.avatarInitials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold">{currentUser.name}</p>
                <p className="text-[10px] text-ink-soft">{ROLE_LABELS[currentUser.role]}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
