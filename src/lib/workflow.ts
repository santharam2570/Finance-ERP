import type { LoanStatus, UserRole } from "./types";

export const NEXT_STAGE: Record<string, { status: LoanStatus; stage: string } | null> = {
  draft: { status: "applied", stage: "Document Upload" },
  applied: { status: "documents_uploaded", stage: "KYC Verification" },
  documents_uploaded: { status: "kyc_pending", stage: "KYC Verification" },
  kyc_pending: { status: "kyc_verified", stage: "Credit / Document Verification" },
  kyc_verified: { status: "credit_review", stage: "Credit / Document Verification" },
  credit_review: { status: "accountant_review", stage: "Accountant Review" },
  accountant_review: { status: "md_approval", stage: "MD Approval" },
  md_approval: { status: "sanctioned", stage: "Loan Sanction" },
  sanctioned: { status: "agreement_generated", stage: "Agreement Generation" },
  agreement_generated: { status: "disbursed", stage: "Disbursement" },
  disbursed: { status: "active", stage: "Collection" },
};

export const STAGE_CONTROL: { stage: string; creator: string; verifier: string; approver: string }[] = [
  { stage: "Loan Application", creator: "Loan Officer / Mediator", verifier: "Branch Manager", approver: "—" },
  { stage: "Document Upload", creator: "Loan Officer", verifier: "KYC Desk", approver: "—" },
  { stage: "KYC Verification", creator: "Loan Officer", verifier: "Loan Officer", approver: "Branch Manager" },
  { stage: "Credit / Document Verification", creator: "Credit Analyst", verifier: "Credit Analyst", approver: "Branch Manager" },
  { stage: "Accountant Review", creator: "Accountant", verifier: "Accountant", approver: "Accountant" },
  { stage: "MD Approval", creator: "Accountant", verifier: "MD Office", approver: "Managing Director" },
  { stage: "Loan Sanction", creator: "System", verifier: "Sanctioning authority", approver: "BM / MD" },
  { stage: "Loan ID Generation", creator: "System", verifier: "Accountant", approver: "—" },
  { stage: "Agreement Generation", creator: "Loan Officer", verifier: "Legal / Accountant", approver: "Branch Manager" },
  { stage: "Disbursement", creator: "Accountant", verifier: "Cashier", approver: "Branch Manager" },
  { stage: "EMI Schedule Generation", creator: "System", verifier: "Accountant", approver: "—" },
  { stage: "Collection", creator: "Collection Executive / Cashier", verifier: "Accountant", approver: "Branch Manager (cash)" },
  { stage: "Loan Closure", creator: "Accountant", verifier: "Auditor", approver: "Branch Manager" },
];

export function sanctionRole(amount: number): UserRole {
  if (amount <= 5_00_000) return "branch_manager";
  return "md";
}
