export type UserRole =
  | "super_admin"
  | "md"
  | "accountant"
  | "auditor"
  | "loan_officer"
  | "collection_executive"
  | "branch_manager"
  | "mediator"
  | "cashier"
  | "viewer";

export type LoanStatus =
  | "draft"
  | "applied"
  | "documents_uploaded"
  | "kyc_pending"
  | "kyc_verified"
  | "credit_review"
  | "accountant_review"
  | "md_approval"
  | "sanctioned"
  | "agreement_generated"
  | "disbursed"
  | "active"
  | "overdue"
  | "restructured"
  | "closed"
  | "rejected"
  | "written_off";

export type KycStatus = "pending" | "incomplete" | "verified" | "rejected" | "expired";
export type CustomerCategory = "salaried" | "self_employed" | "business" | "agriculturist" | "professional";
export type InterestType = "flat" | "reducing" | "daily_reducing";
export type RateType = "fixed" | "floating";
export type InterestFrequency = "daily" | "weekly" | "monthly" | "quarterly" | "annual";
export type RepaymentFrequency = "weekly" | "fortnightly" | "tri_weekly" | "four_weekly" | "monthly";
export type EmiType = "emi" | "interest_only" | "bullet_principal";
export type InterestTreatment = "advance" | "periodic" | "combined" | "principal_only";
export type SecurityType = "unsecured" | "pdc" | "gold" | "property" | "agreement_sale" | "vehicle";
export type ProductKind = "business" | "personal";
export type ChargeType = "fixed" | "percent";
export type CollectionMode = "cash" | "bank_transfer" | "upi" | "cheque" | "online";
export type ChequeStatus = "received" | "deposited" | "cleared" | "bounced" | "re_presented" | "cancelled";
export type DisbursementMode = "bank_transfer" | "cash" | "cheque" | "multiple";
export type NotificationChannel = "email" | "whatsapp" | "sms" | "in_app";
export type CommissionBasis = "principal" | "interest_earned" | "interest_collected" | "successful_collection" | "loan_closure";
export type CommissionModel = "upfront" | "trail" | "hybrid" | "milestone" | "recovery_linked";

export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  manager: string;
  status: "active" | "inactive";
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId: string;
  avatarInitials: string;
}

export interface PermissionMatrix {
  [role: string]: {
    [module: string]: ("view" | "create" | "edit" | "approve" | "delete")[];
  };
}

export interface CompanyProfile {
  name: string;
  legalName: string;
  gstin: string;
  pan: string;
  cin: string;
  financialYearStart: string;
  financialYearEnd: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  bankAccounts: CompanyBankAccount[];
}

export interface CompanyBankAccount {
  id: string;
  bank: string;
  branch: string;
  accountNumber: string;
  ifsc: string;
  type: "current" | "collection" | "disbursement";
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
}

export interface RelatedParty {
  id: string;
  type: "co_applicant" | "guarantor" | "nominee" | "reference";
  name: string;
  relation: string;
  mobile: string;
  pan?: string;
  aadhaar?: string;
  sharePercent?: number;
}

export interface CustomerDocument {
  id: string;
  name: string;
  type: string;
  mandatory: boolean;
  status: "uploaded" | "verified" | "rejected" | "expired" | "missing";
  uploadedAt?: string;
  expiryDate?: string;
  rejectionReason?: string;
}

export interface Customer {
  id: string;
  customerId: string;
  name: string;
  mobile: string;
  email: string;
  dob: string;
  gender: "male" | "female" | "other";
  pan: string;
  aadhaar: string;
  occupation: string;
  monthlyIncome: number;
  category: CustomerCategory;
  branchId: string;
  kycStatus: KycStatus;
  riskGrade: "A" | "B" | "C" | "D";
  address: Address;
  relatedParties: RelatedParty[];
  documents: CustomerDocument[];
  mediatorId?: string;
  createdAt: string;
  photoInitials: string;
}

export interface LoanProduct {
  id: string;
  name: string;
  code: string;
  kind: ProductKind;
  minAmount: number;
  maxAmount: number;
  minTenureMonths: number;
  maxTenureMonths: number;
  securityType: SecurityType;
  eligibleCategories: CustomerCategory[];
  interestRate: number;
  minInterest: number;
  maxInterest: number;
  rateType: RateType;
  interestType: InterestType;
  interestFrequency: InterestFrequency;
  repaymentFrequency: RepaymentFrequency;
  emiType: EmiType;
  interestTreatment: InterestTreatment;
  processingFeePercent: number;
  penalRatePercent: number;
  graceDays: number;
  foreclosurePercent: number;
  mandatoryDocs: string[];
  status: "active" | "inactive";
}

export interface ChargeMaster {
  id: string;
  name: string;
  type: ChargeType;
  value: number;
  gstApplicable: boolean;
  refundable: boolean;
  appliedAt: string;
  minAmount?: number;
  maxAmount?: number;
  waiverAllowed: boolean;
  waiverApprover: UserRole;
}

export interface SanctionRule {
  minAmount: number;
  maxAmount: number;
  authority: UserRole;
  label: string;
}

export interface LoanApplication {
  id: string;
  applicationId: string;
  customerId: string;
  productId: string;
  branchId: string;
  mediatorId?: string;
  requestedAmount: number;
  tenureMonths: number;
  proposedRate: number;
  purpose: string;
  status: LoanStatus;
  currentStage: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  remarks?: string;
  deviation?: boolean;
}

export interface LoanChargeLine {
  name: string;
  amount: number;
  gst: number;
}

export interface Loan {
  id: string;
  loanId: string;
  applicationId: string;
  customerId: string;
  productId: string;
  branchId: string;
  mediatorId?: string;
  sanctionedAmount: number;
  disbursedAmount: number;
  netDisbursed: number;
  charges: LoanChargeLine[];
  advanceInterest: number;
  interestRate: number;
  interestType: InterestType;
  tenureMonths: number;
  repaymentFrequency: RepaymentFrequency;
  emiAmount: number;
  emiStartDate: string;
  firstDueDate: string;
  status: LoanStatus;
  outstandingPrincipal: number;
  outstandingInterest: number;
  penalOutstanding: number;
  totalCollected: number;
  nextDueDate: string;
  overdueDays: number;
  sanctionedBy: string;
  sanctionedAt: string;
  disbursedAt?: string;
  disbursementMode?: DisbursementMode;
  utr?: string;
  closedAt?: string;
}

export interface EmiInstallment {
  id: string;
  loanId: string;
  installmentNo: number;
  dueDate: string;
  principal: number;
  interest: number;
  emi: number;
  penal: number;
  paidPrincipal: number;
  paidInterest: number;
  paidPenal: number;
  status: "upcoming" | "due" | "paid" | "partial" | "overdue" | "waived";
  paidOn?: string;
}

export interface Collection {
  id: string;
  receiptNo: string;
  loanId: string;
  customerId: string;
  branchId: string;
  collectedBy: string;
  mode: CollectionMode;
  amount: number;
  allocatedPenal: number;
  allocatedCharges: number;
  allocatedInterest: number;
  allocatedPrincipal: number;
  date: string;
  status: "posted" | "pending_approval" | "reversed" | "cancelled";
  remarks?: string;
  reference?: string;
}

export interface Cheque {
  id: string;
  chequeNo: string;
  bankName: string;
  bankBranch: string;
  ifsc: string;
  accountNumber: string;
  chequeDate: string;
  amount: number;
  customerId: string;
  loanId: string;
  status: ChequeStatus;
  reminder15: boolean;
  reminder7: boolean;
  reminder3: boolean;
  bounceReason?: string;
  depositedAt?: string;
  clearedAt?: string;
}

export interface Mediator {
  id: string;
  mediatorId: string;
  name: string;
  mobile: string;
  email: string;
  pan: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  branchId: string;
  status: "active" | "inactive" | "suspended";
  commissionPercent: number;
  commissionBasis: CommissionBasis;
  commissionModel: CommissionModel;
  effectiveFrom: string;
  expiryDate?: string;
}

export interface CommissionEntry {
  id: string;
  mediatorId: string;
  loanId: string;
  basisAmount: number;
  percent: number;
  amount: number;
  type: CommissionModel;
  status: "accrued" | "payable" | "paid" | "clawed_back";
  date: string;
}

export interface NotificationItem {
  id: string;
  event: string;
  recipient: string;
  recipientType: "customer" | "staff" | "mediator";
  channels: NotificationChannel[];
  subject: string;
  body: string;
  cc: string[];
  status: "queued" | "sent" | "failed" | "preview";
  createdAt: string;
  loanId?: string;
  customerId?: string;
}

export interface AuditLog {
  id: string;
  at: string;
  actor: string;
  role: UserRole;
  module: string;
  action: string;
  entityId: string;
  details: string;
}

export interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  voucherNo: string;
  date: string;
  narration: string;
  event: string;
  lines: JournalLine[];
  loanId?: string;
  postedBy: string;
}

export interface LedgerAccount {
  code: string;
  name: string;
  type: "asset" | "liability" | "income" | "expense" | "equity";
  group: string;
}

export interface ChitMember {
  id: string;
  customerId: string;
  ticketNo: number;
  joiningDate: string;
  nominee: string;
  status: "active" | "prized" | "defaulted" | "exited";
  prizedMonth?: number;
  prizedAmount?: number;
}

export interface ChitAuction {
  id: string;
  groupId: string;
  month: number;
  auctionDate: string;
  highestDiscount: number;
  winnerMemberId: string;
  prizeMoney: number;
  dividendPerMember: number;
  foremanCommission: number;
}

export interface ChitGroup {
  id: string;
  name: string;
  value: number;
  members: number;
  durationMonths: number;
  installment: number;
  startDate: string;
  endDate: string;
  status: "forming" | "running" | "closed";
  branchId: string;
  memberList: ChitMember[];
  auctions: ChitAuction[];
}

export interface KycChecklist {
  productId: string;
  mandatoryDocs: string[];
  verifierRole: UserRole;
  approverRole: UserRole;
  allowIncomplete: boolean;
  expiryMonths: number;
  reKycMonths: number;
}
