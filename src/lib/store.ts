"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AuditLog,
  Cheque,
  Collection,
  Customer,
  Loan,
  LoanApplication,
  NotificationItem,
  User,
  UserRole,
} from "./types";
import {
  APPLICATIONS,
  AUDIT_LOGS,
  CHEQUES,
  COLLECTIONS,
  CUSTOMERS,
  LOANS,
  NOTIFICATIONS,
  USERS,
} from "./seed";
import { allocatePayment } from "./calculations";

interface ERPState {
  currentUser: User;
  customers: Customer[];
  applications: LoanApplication[];
  loans: Loan[];
  collections: Collection[];
  cheques: Cheque[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  setRole: (role: UserRole) => void;
  advanceApplication: (id: string, toStatus: LoanApplication["status"], stage: string) => void;
  rejectApplication: (id: string, remarks: string) => void;
  postCollection: (input: Omit<Collection, "id" | "receiptNo" | "allocatedPenal" | "allocatedCharges" | "allocatedInterest" | "allocatedPrincipal" | "status"> & { dues: { penal: number; charges: number; interest: number; principal: number } }) => void;
  updateChequeStatus: (id: string, status: Cheque["status"]) => void;
  addNotification: (item: NotificationItem) => void;
}

export const useERP = create<ERPState>()(
  persist(
    (set, get) => ({
      currentUser: USERS[0],
      customers: CUSTOMERS,
      applications: APPLICATIONS,
      loans: LOANS,
      collections: COLLECTIONS,
      cheques: CHEQUES,
      notifications: NOTIFICATIONS,
      auditLogs: AUDIT_LOGS,

      setRole: (role) => {
        const user = USERS.find((u) => u.role === role) ?? USERS[0];
        set({ currentUser: user });
      },

      advanceApplication: (id, toStatus, stage) => {
        const { currentUser } = get();
        set((s) => ({
          applications: s.applications.map((a) =>
            a.id === id ? { ...a, status: toStatus, currentStage: stage, updatedAt: "2026-08-18" } : a,
          ),
          auditLogs: [
            {
              id: `AU-${Date.now()}`,
              at: new Date().toISOString(),
              actor: currentUser.name,
              role: currentUser.role,
              module: "Applications",
              action: "UPDATE",
              entityId: id,
              details: `Moved to ${stage} (${toStatus})`,
            },
            ...s.auditLogs,
          ],
        }));
      },

      rejectApplication: (id, remarks) => {
        const { currentUser } = get();
        set((s) => ({
          applications: s.applications.map((a) =>
            a.id === id ? { ...a, status: "rejected", currentStage: "Rejected", remarks, updatedAt: "2026-08-18" } : a,
          ),
          auditLogs: [
            {
              id: `AU-${Date.now()}`,
              at: new Date().toISOString(),
              actor: currentUser.name,
              role: currentUser.role,
              module: "Applications",
              action: "REJECT",
              entityId: id,
              details: remarks,
            },
            ...s.auditLogs,
          ],
        }));
      },

      postCollection: (input) => {
        const alloc = allocatePayment(input.amount, input.dues);
        const { currentUser, collections } = get();
        const receiptNo = `RCT-NEW-${String(collections.length + 1).padStart(3, "0")}`;
        const row: Collection = {
          id: `COL-${Date.now()}`,
          receiptNo,
          loanId: input.loanId,
          customerId: input.customerId,
          branchId: input.branchId,
          collectedBy: input.collectedBy,
          mode: input.mode,
          amount: input.amount,
          allocatedPenal: alloc.allocatedPenal,
          allocatedCharges: alloc.allocatedCharges,
          allocatedInterest: alloc.allocatedInterest,
          allocatedPrincipal: alloc.allocatedPrincipal,
          date: input.date,
          status: "posted",
          remarks: input.remarks,
          reference: input.reference,
        };
        set((s) => ({
          collections: [row, ...s.collections],
          loans: s.loans.map((l) =>
            l.id === input.loanId
              ? {
                  ...l,
                  outstandingPrincipal: Math.max(0, l.outstandingPrincipal - alloc.allocatedPrincipal),
                  outstandingInterest: Math.max(0, l.outstandingInterest - alloc.allocatedInterest),
                  penalOutstanding: Math.max(0, l.penalOutstanding - alloc.allocatedPenal),
                  totalCollected: l.totalCollected + input.amount,
                }
              : l,
          ),
          auditLogs: [
            {
              id: `AU-${Date.now()}`,
              at: new Date().toISOString(),
              actor: currentUser.name,
              role: currentUser.role,
              module: "Collections",
              action: "CREATE",
              entityId: row.id,
              details: `Posted ${receiptNo} for ₹${input.amount.toLocaleString("en-IN")}`,
            },
            ...s.auditLogs,
          ],
        }));
      },

      updateChequeStatus: (id, status) => {
        const { currentUser } = get();
        set((s) => ({
          cheques: s.cheques.map((c) => (c.id === id ? { ...c, status } : c)),
          auditLogs: [
            {
              id: `AU-${Date.now()}`,
              at: new Date().toISOString(),
              actor: currentUser.name,
              role: currentUser.role,
              module: "Cheques",
              action: "UPDATE",
              entityId: id,
              details: `Cheque status → ${status}`,
            },
            ...s.auditLogs,
          ],
        }));
      },

      addNotification: (item) => set((s) => ({ notifications: [item, ...s.notifications] })),
    }),
    { name: "aarohan-erp", skipHydration: true },
  ),
);

export function useLookups() {
  const customers = useERP((s) => s.customers);
  const loans = useERP((s) => s.loans);
  return {
    customer: (id: string) => customers.find((c) => c.id === id),
    loan: (id: string) => loans.find((l) => l.id === id),
  };
}
