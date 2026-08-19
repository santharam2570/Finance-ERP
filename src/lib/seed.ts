import type {
  Branch,
  ChargeMaster,
  Cheque,
  ChitGroup,
  Collection,
  CommissionEntry,
  CompanyProfile,
  Customer,
  JournalEntry,
  KycChecklist,
  LedgerAccount,
  Loan,
  LoanApplication,
  LoanProduct,
  Mediator,
  NotificationItem,
  PermissionMatrix,
  SanctionRule,
  User,
  UserRole,
  AuditLog,
} from "./types";
import { generateSchedule, penalInterest } from "./calculations";

export const COMPANY: CompanyProfile = {
  name: "Aarohan Finance",
  legalName: "Aarohan Finance Private Limited",
  gstin: "33AABCA1234F1Z5",
  pan: "AABCA1234F",
  cin: "U65921TN2014PTC096421",
  financialYearStart: "2026-04-01",
  financialYearEnd: "2027-03-31",
  address: "14, Cathedral Road, Gopalapuram, Chennai 600086",
  phone: "+91 44 4567 2100",
  email: "ops@aarohanfinance.in",
  website: "www.aarohanfinance.in",
  bankAccounts: [
    { id: "BA-01", bank: "HDFC Bank", branch: "Cathedral Road", accountNumber: "50200044128931", ifsc: "HDFC0000128", type: "current" },
    { id: "BA-02", bank: "ICICI Bank", branch: "T. Nagar", accountNumber: "000101234567", ifsc: "ICIC0000001", type: "collection" },
    { id: "BA-03", bank: "State Bank of India", branch: "Nungambakkam", accountNumber: "30123456789", ifsc: "SBIN0001234", type: "disbursement" },
  ],
};

export const BRANCHES: Branch[] = [
  { id: "BR-CHN", code: "CHN", name: "Chennai HO", city: "Chennai", address: "14, Cathedral Road, Chennai", phone: "044-45672100", manager: "Lakshmi Narayanan", status: "active" },
  { id: "BR-CBE", code: "CBE", name: "Coimbatore", city: "Coimbatore", address: "88, Avinashi Road, Coimbatore", phone: "0422-4218800", manager: "Karthik Subramaniam", status: "active" },
  { id: "BR-MDU", code: "MDU", name: "Madurai", city: "Madurai", address: "12, KK Nagar, Madurai", phone: "0452-2531100", manager: "Meenakshi Sundaram", status: "active" },
  { id: "BR-SLM", code: "SLM", name: "Salem", city: "Salem", address: "45, Five Roads, Salem", phone: "0427-2442100", manager: "Prabhu Rajendran", status: "active" },
  { id: "BR-TRY", code: "TRY", name: "Tiruchirappalli", city: "Trichy", address: "9, Williams Road, Cantonment", phone: "0431-2415100", manager: "Anitha Ramesh", status: "active" },
];

export const USERS: User[] = [
  { id: "U-01", name: "Rajesh Menon", email: "rajesh.menon@aarohanfinance.in", role: "super_admin", branchId: "BR-CHN", avatarInitials: "RM" },
  { id: "U-02", name: "Dr. Padma Venkatesh", email: "padma.v@aarohanfinance.in", role: "md", branchId: "BR-CHN", avatarInitials: "PV" },
  { id: "U-03", name: "Suresh Iyer", email: "suresh.iyer@aarohanfinance.in", role: "accountant", branchId: "BR-CHN", avatarInitials: "SI" },
  { id: "U-04", name: "Nalini Krishnan", email: "nalini.k@aarohanfinance.in", role: "auditor", branchId: "BR-CHN", avatarInitials: "NK" },
  { id: "U-05", name: "Arun Prakash", email: "arun.p@aarohanfinance.in", role: "loan_officer", branchId: "BR-CHN", avatarInitials: "AP" },
  { id: "U-06", name: "Divya Selvam", email: "divya.s@aarohanfinance.in", role: "collection_executive", branchId: "BR-MDU", avatarInitials: "DS" },
  { id: "U-07", name: "Lakshmi Narayanan", email: "lakshmi.n@aarohanfinance.in", role: "branch_manager", branchId: "BR-CHN", avatarInitials: "LN" },
  { id: "U-08", name: "Vignesh Kumar", email: "vignesh.k@mediators.in", role: "mediator", branchId: "BR-CBE", avatarInitials: "VK" },
  { id: "U-09", name: "Kavitha Rajan", email: "kavitha.r@aarohanfinance.in", role: "cashier", branchId: "BR-CHN", avatarInitials: "KR" },
  { id: "U-10", name: "Board Viewer", email: "board@aarohanfinance.in", role: "viewer", branchId: "BR-CHN", avatarInitials: "BV" },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin",
  md: "Managing Director",
  accountant: "Accountant",
  auditor: "Auditor",
  loan_officer: "Loan Officer",
  collection_executive: "Collection Executive",
  branch_manager: "Branch Manager",
  mediator: "Mediator / Agent",
  cashier: "Cashier",
  viewer: "Viewer",
};

export const PERMISSIONS: PermissionMatrix = {
  super_admin: { "*": ["view", "create", "edit", "approve", "delete"] },
  md: {
    dashboard: ["view"],
    loans: ["view", "approve"],
    approvals: ["view", "approve"],
    disbursements: ["view", "approve"],
    reports: ["view"],
    customers: ["view"],
  },
  accountant: {
    dashboard: ["view"],
    loans: ["view", "create", "edit"],
    accounting: ["view", "create", "edit"],
    disbursements: ["view", "create"],
    collections: ["view", "create"],
    reports: ["view"],
  },
  auditor: { dashboard: ["view"], reports: ["view"], audit: ["view"], accounting: ["view"] },
  loan_officer: {
    customers: ["view", "create", "edit"],
    kyc: ["view", "create", "edit"],
    applications: ["view", "create", "edit"],
    loans: ["view"],
  },
  collection_executive: { collections: ["view", "create"], overdue: ["view", "edit"], cheques: ["view"] },
  branch_manager: {
    dashboard: ["view"],
    customers: ["view", "create", "edit"],
    applications: ["view", "approve"],
    loans: ["view", "approve"],
    collections: ["view", "approve"],
  },
  mediator: { customers: ["view", "create"], applications: ["view", "create"], commissions: ["view"] },
  cashier: { collections: ["view", "create"], cash: ["view", "create"] },
  viewer: { dashboard: ["view"], reports: ["view"] },
};

export const PRODUCTS: LoanProduct[] = [
  {
    id: "PR-PDC", name: "PDC Business Loan", code: "PDC", kind: "business",
    minAmount: 1_00_000, maxAmount: 25_00_000, minTenureMonths: 6, maxTenureMonths: 36,
    securityType: "pdc", eligibleCategories: ["business", "self_employed"],
    interestRate: 18, minInterest: 16, maxInterest: 24, rateType: "fixed", interestType: "reducing",
    interestFrequency: "monthly", repaymentFrequency: "monthly", emiType: "emi", interestTreatment: "periodic",
    processingFeePercent: 2, penalRatePercent: 2, graceDays: 3, foreclosurePercent: 3,
    mandatoryDocs: ["PAN", "Aadhaar", "PDC Cheques", "Bank Statement (6 months)", "GST Returns"],
    status: "active",
  },
  {
    id: "PR-UNS", name: "Unsecured Personal Loan", code: "UPL", kind: "personal",
    minAmount: 50_000, maxAmount: 5_00_000, minTenureMonths: 6, maxTenureMonths: 24,
    securityType: "unsecured", eligibleCategories: ["salaried", "professional"],
    interestRate: 22, minInterest: 18, maxInterest: 28, rateType: "fixed", interestType: "reducing",
    interestFrequency: "monthly", repaymentFrequency: "monthly", emiType: "emi", interestTreatment: "periodic",
    processingFeePercent: 2.5, penalRatePercent: 2, graceDays: 3, foreclosurePercent: 4,
    mandatoryDocs: ["PAN", "Aadhaar", "Income Proof", "Bank Statement (3 months)"],
    status: "active",
  },
  {
    id: "PR-GLD", name: "Gold Loan", code: "GLD", kind: "personal",
    minAmount: 25_000, maxAmount: 15_00_000, minTenureMonths: 3, maxTenureMonths: 12,
    securityType: "gold", eligibleCategories: ["salaried", "self_employed", "business", "agriculturist"],
    interestRate: 12, minInterest: 10, maxInterest: 16, rateType: "fixed", interestType: "flat",
    interestFrequency: "monthly", repaymentFrequency: "monthly", emiType: "interest_only", interestTreatment: "advance",
    processingFeePercent: 1, penalRatePercent: 1.5, graceDays: 5, foreclosurePercent: 0,
    mandatoryDocs: ["PAN", "Aadhaar", "Gold Valuation Certificate", "Pledge Deed"],
    status: "active",
  },
  {
    id: "PR-PRP", name: "Property Backed Loan", code: "PBL", kind: "business",
    minAmount: 5_00_000, maxAmount: 1_00_00_000, minTenureMonths: 12, maxTenureMonths: 84,
    securityType: "property", eligibleCategories: ["business", "self_employed"],
    interestRate: 14.5, minInterest: 13, maxInterest: 18, rateType: "floating", interestType: "reducing",
    interestFrequency: "monthly", repaymentFrequency: "monthly", emiType: "emi", interestTreatment: "periodic",
    processingFeePercent: 1.5, penalRatePercent: 2, graceDays: 7, foreclosurePercent: 2,
    mandatoryDocs: ["PAN", "Aadhaar", "Property Documents", "Encumbrance Certificate", "Legal Opinion"],
    status: "active",
  },
  {
    id: "PR-ASL", name: "Agreement Sale Loan", code: "ASL", kind: "business",
    minAmount: 2_00_000, maxAmount: 40_00_000, minTenureMonths: 6, maxTenureMonths: 24,
    securityType: "agreement_sale", eligibleCategories: ["business", "self_employed"],
    interestRate: 16, minInterest: 14, maxInterest: 20, rateType: "fixed", interestType: "reducing",
    interestFrequency: "monthly", repaymentFrequency: "monthly", emiType: "emi", interestTreatment: "combined",
    processingFeePercent: 2, penalRatePercent: 2, graceDays: 3, foreclosurePercent: 3,
    mandatoryDocs: ["Agreement Copy", "PAN", "Aadhaar", "Seller KYC", "Payment Schedule"],
    status: "active",
  },
];

export const KYC_CHECKLISTS: KycChecklist[] = PRODUCTS.map((p) => ({
  productId: p.id,
  mandatoryDocs: p.mandatoryDocs,
  verifierRole: "loan_officer",
  approverRole: p.maxAmount > 5_00_000 ? "md" : "branch_manager",
  allowIncomplete: false,
  expiryMonths: 12,
  reKycMonths: 24,
}));

export const CHARGES: ChargeMaster[] = [
  { id: "CH-PF", name: "Processing Fee", type: "percent", value: 2, gstApplicable: true, refundable: false, appliedAt: "Disbursement", minAmount: 1000, maxAmount: 50_000, waiverAllowed: true, waiverApprover: "md" },
  { id: "CH-DOC", name: "Documentation Charges", type: "fixed", value: 1500, gstApplicable: true, refundable: false, appliedAt: "Application", waiverAllowed: true, waiverApprover: "branch_manager" },
  { id: "CH-LGL", name: "Legal Charges", type: "fixed", value: 3500, gstApplicable: true, refundable: false, appliedAt: "Verification", waiverAllowed: true, waiverApprover: "md" },
  { id: "CH-BNC", name: "Cheque Bounce Charges", type: "fixed", value: 750, gstApplicable: true, refundable: false, appliedAt: "Bounce", waiverAllowed: true, waiverApprover: "branch_manager" },
  { id: "CH-PEN", name: "Penal Interest", type: "percent", value: 2, gstApplicable: false, refundable: false, appliedAt: "Overdue", waiverAllowed: true, waiverApprover: "md" },
  { id: "CH-FCL", name: "Foreclosure Charges", type: "percent", value: 3, gstApplicable: true, refundable: false, appliedAt: "Closure", minAmount: 0, maxAmount: 1_00_000, waiverAllowed: true, waiverApprover: "md" },
  { id: "CH-ADM", name: "Administrative Fee", type: "fixed", value: 500, gstApplicable: true, refundable: false, appliedAt: "Application", waiverAllowed: true, waiverApprover: "branch_manager" },
];

export const SANCTION_RULES: SanctionRule[] = [
  { minAmount: 0, maxAmount: 5_00_000, authority: "branch_manager", label: "Up to ₹5 Lakh" },
  { minAmount: 5_00_001, maxAmount: 25_00_000, authority: "md", label: "₹5–25 Lakh" },
  { minAmount: 25_00_001, maxAmount: 9_99_99_999, authority: "md", label: "Above ₹25 Lakh (MD + Board)" },
];

let docSeq = 0;
const doc = (name: string, type: string, status: Customer["documents"][0]["status"], mandatory = true, expiry?: string): Customer["documents"][0] => ({
  id: `DOC-${String(++docSeq).padStart(3, "0")}`,
  name, type, mandatory, status,
  uploadedAt: status === "missing" ? undefined : "2026-06-12",
  expiryDate: expiry,
});

export const CUSTOMERS: Customer[] = [
  { id: "C01", customerId: "CUS-2024-01021", name: "Murugan Textiles", mobile: "9841011122", email: "accounts@murugantextiles.in", dob: "1978-03-12", gender: "male", pan: "AABCM8821P", aadhaar: "234512345678", occupation: "Textile Trading", monthlyIncome: 4_80_000, category: "business", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "A", address: { line1: "42, Godown Street", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600001" }, relatedParties: [{ id: "RP1", type: "guarantor", name: "S. Lakshmi", relation: "Spouse", mobile: "9841011123", pan: "AABCL2109Q" }, { id: "RP2", type: "nominee", name: "M. Karthik", relation: "Son", mobile: "9841011124" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("GST Certificate", "business", "verified")], mediatorId: "M01", createdAt: "2024-11-02", photoInitials: "MT" },
  { id: "C02", customerId: "CUS-2025-01044", name: "Priya Krishnan", mobile: "9884012233", email: "priya.krishnan@gmail.com", dob: "1992-07-21", gender: "female", pan: "BQJPK4412L", aadhaar: "667788990011", occupation: "Software Engineer", monthlyIncome: 1_45_000, category: "salaried", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "A", address: { line1: "8, 2nd Cross, Adyar", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600020" }, relatedParties: [{ id: "RP3", type: "nominee", name: "R. Krishnan", relation: "Father", mobile: "9444012233" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("Salary Slip", "income", "verified")], createdAt: "2025-02-14", photoInitials: "PK" },
  { id: "C03", customerId: "CUS-2024-01088", name: "Velan Rice Mill", mobile: "9842456789", email: "velanrice@gmail.com", dob: "1969-11-04", gender: "male", pan: "AADCV3310R", aadhaar: "112233445566", occupation: "Agro Processing", monthlyIncome: 6_20_000, category: "business", branchId: "BR-MDU", kycStatus: "verified", riskGrade: "B", address: { line1: "NH-44, Vadipatti", city: "Madurai", district: "Madurai", state: "Tamil Nadu", pincode: "625218" }, relatedParties: [{ id: "RP4", type: "guarantor", name: "V. Selvi", relation: "Spouse", mobile: "9842456790" }, { id: "RP5", type: "co_applicant", name: "V. Aravind", relation: "Son", mobile: "9842456791", pan: "BQJPA8821K", sharePercent: 25 }], documents: [doc("PAN", "identity", "verified"), doc("Property Doc", "security", "verified"), doc("EC", "security", "verified")], mediatorId: "M02", createdAt: "2024-08-19", photoInitials: "VR" },
  { id: "C04", customerId: "CUS-2025-01102", name: "Anand Jewellery", mobile: "9994488123", email: "anandjewels@yahoo.com", dob: "1981-01-30", gender: "male", pan: "AABCA7712J", aadhaar: "998877665544", occupation: "Jewellery Retail", monthlyIncome: 3_10_000, category: "business", branchId: "BR-CBE", kycStatus: "verified", riskGrade: "A", address: { line1: "15, Cross Cut Road", city: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", pincode: "641012" }, relatedParties: [{ id: "RP6", type: "guarantor", name: "A. Meena", relation: "Spouse", mobile: "9994488124" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("Gold Valuation", "security", "verified")], mediatorId: "M01", createdAt: "2025-04-03", photoInitials: "AJ" },
  { id: "C05", customerId: "CUS-2026-01155", name: "Kavitha Ramesh", mobile: "9003014455", email: "kavitha.ramesh@outlook.com", dob: "1988-09-16", gender: "female", pan: "BQJRK2290M", aadhaar: "445566778899", occupation: "School Teacher", monthlyIncome: 62_000, category: "salaried", branchId: "BR-SLM", kycStatus: "incomplete", riskGrade: "B", address: { line1: "21, Fairlands", city: "Salem", district: "Salem", state: "Tamil Nadu", pincode: "636016" }, relatedParties: [{ id: "RP7", type: "nominee", name: "R. Arjun", relation: "Son", mobile: "9003014456" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("Salary Slip", "income", "missing", true)], createdAt: "2026-07-22", photoInitials: "KR" },
  { id: "C06", customerId: "CUS-2023-00812", name: "Sri Hari Transport", mobile: "9840017788", email: "srihari.trans@gmail.com", dob: "1975-05-08", gender: "male", pan: "AADCS4410T", aadhaar: "556677889900", occupation: "Logistics", monthlyIncome: 2_40_000, category: "business", branchId: "BR-TRY", kycStatus: "verified", riskGrade: "C", address: { line1: "78, Williams Road", city: "Trichy", district: "Tiruchirappalli", state: "Tamil Nadu", pincode: "620001" }, relatedParties: [{ id: "RP8", type: "guarantor", name: "H. Banu", relation: "Spouse", mobile: "9840017789" }, { id: "RP9", type: "reference", name: "Muthu Lorry Service", relation: "Trade", mobile: "9840099000" }], documents: [doc("PAN", "identity", "verified"), doc("RC Books", "security", "verified"), doc("Bank Statement", "income", "verified")], mediatorId: "M03", createdAt: "2023-12-11", photoInitials: "SH" },
  { id: "C07", customerId: "CUS-2025-01201", name: "Mohammed Irfan", mobile: "9790945566", email: "irfan.traders@gmail.com", dob: "1984-12-02", gender: "male", pan: "AABCI3301H", aadhaar: "334455667788", occupation: "Hardware Trading", monthlyIncome: 1_80_000, category: "self_employed", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "B", address: { line1: "9, Evening Bazaar", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600003" }, relatedParties: [{ id: "RP10", type: "guarantor", name: "Fathima Irfan", relation: "Spouse", mobile: "9790945567" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("PDC Cheques", "security", "verified")], mediatorId: "M04", createdAt: "2025-09-08", photoInitials: "MI" },
  { id: "C08", customerId: "CUS-2026-01244", name: "Nithya Suresh", mobile: "9566018899", email: "nithya.s@zoho.com", dob: "1995-04-18", gender: "female", pan: "BQJNS1102P", aadhaar: "223344556677", occupation: "Chartered Accountant", monthlyIncome: 2_10_000, category: "professional", branchId: "BR-CHN", kycStatus: "pending", riskGrade: "A", address: { line1: "3, Boat Club Road", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600028" }, relatedParties: [], documents: [doc("PAN", "identity", "uploaded"), doc("Aadhaar", "identity", "uploaded"), doc("ITR", "income", "missing", true)], createdAt: "2026-08-04", photoInitials: "NS" },
  { id: "C09", customerId: "CUS-2024-00977", name: "Ganga Aqua Farms", mobile: "9443310021", email: "gangaaqua@rediffmail.com", dob: "1972-08-25", gender: "male", pan: "AADCG2208F", aadhaar: "778899001122", occupation: "Aquaculture", monthlyIncome: 3_50_000, category: "agriculturist", branchId: "BR-MDU", kycStatus: "verified", riskGrade: "B", address: { line1: "Keeladi Road", city: "Sivaganga", district: "Sivaganga", state: "Tamil Nadu", pincode: "630561" }, relatedParties: [{ id: "RP11", type: "guarantor", name: "G. Mallika", relation: "Spouse", mobile: "9443310022" }], documents: [doc("PAN", "identity", "verified"), doc("Patta", "security", "verified")], mediatorId: "M02", createdAt: "2024-06-30", photoInitials: "GA" },
  { id: "C10", customerId: "CUS-2025-01310", name: "Revathi Spinning", mobile: "9842277001", email: "revathi.spin@gmail.com", dob: "1970-02-14", gender: "female", pan: "AADCR5512B", aadhaar: "889900112233", occupation: "Spinning Mill", monthlyIncome: 8_40_000, category: "business", branchId: "BR-CBE", kycStatus: "verified", riskGrade: "A", address: { line1: "SF 212, Palladam", city: "Tiruppur", district: "Tiruppur", state: "Tamil Nadu", pincode: "641664" }, relatedParties: [{ id: "RP12", type: "co_applicant", name: "R. Senthil", relation: "Husband", mobile: "9842277002", pan: "AADCS7711C", sharePercent: 40 }], documents: [doc("PAN", "identity", "verified"), doc("Property Documents", "security", "verified"), doc("Legal Opinion", "security", "verified")], mediatorId: "M01", createdAt: "2025-01-17", photoInitials: "RS" },
  { id: "C11", customerId: "CUS-2026-01340", name: "Balaji Electricals", mobile: "9094012234", email: "balaji.elec@gmail.com", dob: "1986-06-11", gender: "male", pan: "AABCB4419D", aadhaar: "121234345656", occupation: "Electrical Contracting", monthlyIncome: 1_25_000, category: "self_employed", branchId: "BR-SLM", kycStatus: "verified", riskGrade: "B", address: { line1: "55, Omalur Main Road", city: "Salem", district: "Salem", state: "Tamil Nadu", pincode: "636004" }, relatedParties: [{ id: "RP13", type: "guarantor", name: "B. Latha", relation: "Spouse", mobile: "9094012235" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("Agreement Copy", "security", "verified")], createdAt: "2026-03-09", photoInitials: "BE" },
  { id: "C12", customerId: "CUS-2024-01001", name: "Deepa Mohan", mobile: "9710018890", email: "deepa.mohan@gmail.com", dob: "1990-10-05", gender: "female", pan: "BQJDM8820K", aadhaar: "565678789090", occupation: "Bank Employee", monthlyIncome: 88_000, category: "salaried", branchId: "BR-TRY", kycStatus: "expired", riskGrade: "A", address: { line1: "14, Thillai Nagar", city: "Trichy", district: "Tiruchirappalli", state: "Tamil Nadu", pincode: "620018" }, relatedParties: [{ id: "RP14", type: "nominee", name: "M. Rohan", relation: "Son", mobile: "9710018891" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "expired", true, "2026-05-01")], createdAt: "2024-04-22", photoInitials: "DM" },
  { id: "C13", customerId: "CUS-2025-01388", name: "Pacific Packers", mobile: "9940012345", email: "pacific.pack@gmail.com", dob: "1977-07-07", gender: "male", pan: "AADCP3308G", aadhaar: "101112131415", occupation: "Packaging", monthlyIncome: 2_75_000, category: "business", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "B", address: { line1: "Ambattur Industrial Estate", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600058" }, relatedParties: [{ id: "RP15", type: "guarantor", name: "P. Geetha", relation: "Spouse", mobile: "9940012346" }], documents: [doc("PAN", "identity", "verified"), doc("PDC Cheques", "security", "verified")], mediatorId: "M04", createdAt: "2025-11-20", photoInitials: "PP" },
  { id: "C14", customerId: "CUS-2026-01402", name: "Santhosh Kumar", mobile: "9003127788", email: "santhosh.k@gmail.com", dob: "1993-03-28", gender: "male", pan: "BQJSK2190L", aadhaar: "161718192021", occupation: "Ride-hailing Driver", monthlyIncome: 48_000, category: "self_employed", branchId: "BR-MDU", kycStatus: "rejected", riskGrade: "D", address: { line1: "Anna Nagar 4th Street", city: "Madurai", district: "Madurai", state: "Tamil Nadu", pincode: "625020" }, relatedParties: [], documents: [doc("PAN", "identity", "rejected", true), doc("Aadhaar", "identity", "uploaded")], createdAt: "2026-08-01", photoInitials: "SK" },
  { id: "C15", customerId: "CUS-2024-01140", name: "Lakshmi Vilas Sweets", mobile: "9843056677", email: "lvsweets@gmail.com", dob: "1968-12-19", gender: "female", pan: "AADCL1102S", aadhaar: "212223242526", occupation: "Food Retail", monthlyIncome: 1_60_000, category: "business", branchId: "BR-CBE", kycStatus: "verified", riskGrade: "A", address: { line1: "RS Puram, DB Road", city: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", pincode: "641002" }, relatedParties: [{ id: "RP16", type: "nominee", name: "L. Arun", relation: "Son", mobile: "9843056678" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified")], mediatorId: "M01", createdAt: "2024-09-15", photoInitials: "LV" },
  { id: "C16", customerId: "CUS-2025-01455", name: "Harish Babu", mobile: "9884210099", email: "harish.babu@gmail.com", dob: "1987-01-09", gender: "male", pan: "BQJHB4411N", aadhaar: "272829303132", occupation: "Civil Contractor", monthlyIncome: 2_20_000, category: "self_employed", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "B", address: { line1: "Velachery Main Road", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600042" }, relatedParties: [{ id: "RP17", type: "guarantor", name: "H. Divya", relation: "Spouse", mobile: "9884210100" }], documents: [doc("PAN", "identity", "verified"), doc("Agreement Copy", "security", "verified")], createdAt: "2025-06-02", photoInitials: "HB" },
  { id: "C17", customerId: "CUS-2023-00701", name: "Meenakshi Stores", mobile: "9443251100", email: "meenakshi.stores@gmail.com", dob: "1965-04-04", gender: "female", pan: "AADCM8801E", aadhaar: "333435363738", occupation: "Kirana / Wholesale", monthlyIncome: 95_000, category: "business", branchId: "BR-MDU", kycStatus: "verified", riskGrade: "C", address: { line1: "South Masi Street", city: "Madurai", district: "Madurai", state: "Tamil Nadu", pincode: "625001" }, relatedParties: [{ id: "RP18", type: "guarantor", name: "M. Selvam", relation: "Husband", mobile: "9443251101" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified")], mediatorId: "M02", createdAt: "2023-08-18", photoInitials: "MS" },
  { id: "C18", customerId: "CUS-2026-01490", name: "Arul Dairy", mobile: "9360014455", email: "aruldairy@gmail.com", dob: "1980-11-23", gender: "male", pan: "AABCA2290U", aadhaar: "394041424344", occupation: "Dairy", monthlyIncome: 1_10_000, category: "agriculturist", branchId: "BR-SLM", kycStatus: "verified", riskGrade: "B", address: { line1: "Attur Bypass", city: "Salem", district: "Salem", state: "Tamil Nadu", pincode: "636102" }, relatedParties: [{ id: "RP19", type: "nominee", name: "A. Kaviya", relation: "Daughter", mobile: "9360014456" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified")], createdAt: "2026-01-28", photoInitials: "AD" },
  { id: "C19", customerId: "CUS-2025-01512", name: "Janani Prints", mobile: "9840723344", email: "janani.prints@gmail.com", dob: "1991-08-08", gender: "female", pan: "BQJJP3308R", aadhaar: "454647484950", occupation: "Printing Press", monthlyIncome: 1_35_000, category: "business", branchId: "BR-TRY", kycStatus: "verified", riskGrade: "A", address: { line1: "Chathiram Bus Stand", city: "Trichy", district: "Tiruchirappalli", state: "Tamil Nadu", pincode: "620002" }, relatedParties: [{ id: "RP20", type: "guarantor", name: "J. Prabhu", relation: "Husband", mobile: "9840723345" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("PDC Cheques", "security", "verified")], mediatorId: "M03", createdAt: "2025-12-05", photoInitials: "JP" },
  { id: "C20", customerId: "CUS-2024-01208", name: "Vijay Automobiles", mobile: "9994417788", email: "vijayauto@gmail.com", dob: "1974-09-01", gender: "male", pan: "AADCV7712W", aadhaar: "515253545556", occupation: "Auto Dealership", monthlyIncome: 5_50_000, category: "business", branchId: "BR-CBE", kycStatus: "verified", riskGrade: "A", address: { line1: "Avinashi Road, Goldwins", city: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", pincode: "641014" }, relatedParties: [{ id: "RP21", type: "guarantor", name: "V. Radha", relation: "Spouse", mobile: "9994417789" }, { id: "RP22", type: "co_applicant", name: "V. Naveen", relation: "Son", mobile: "9994417790", pan: "BQJVN4410X", sharePercent: 20 }], documents: [doc("PAN", "identity", "verified"), doc("Property Documents", "security", "verified")], mediatorId: "M05", createdAt: "2024-10-10", photoInitials: "VA" },
  { id: "C21", customerId: "CUS-2026-01540", name: "Shalini Devi", mobile: "9092501122", email: "shalini.devi@gmail.com", dob: "1996-05-15", gender: "female", pan: "BQJSD2199Y", aadhaar: "575859606162", occupation: "Nurse", monthlyIncome: 54_000, category: "salaried", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "A", address: { line1: "Perambur Barracks Road", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600012" }, relatedParties: [{ id: "RP23", type: "nominee", name: "D. Kamala", relation: "Mother", mobile: "9092501123" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("Salary Slip", "income", "verified")], createdAt: "2026-05-19", photoInitials: "SD" },
  { id: "C22", customerId: "CUS-2025-01577", name: "Omega Steels", mobile: "9841099001", email: "omega.steels@gmail.com", dob: "1971-06-20", gender: "male", pan: "AABCO1108Z", aadhaar: "636465666768", occupation: "Steel Trading", monthlyIncome: 7_20_000, category: "business", branchId: "BR-CHN", kycStatus: "verified", riskGrade: "B", address: { line1: "George Town, NSC Bose Road", city: "Chennai", district: "Chennai", state: "Tamil Nadu", pincode: "600001" }, relatedParties: [{ id: "RP24", type: "guarantor", name: "O. Vasanthi", relation: "Spouse", mobile: "9841099002" }], documents: [doc("PAN", "identity", "verified"), doc("Property Documents", "security", "verified"), doc("Bank Statement", "income", "verified")], mediatorId: "M04", createdAt: "2025-03-21", photoInitials: "OS" },
  { id: "C23", customerId: "CUS-2026-01601", name: "Karthika Devi", mobile: "9566188002", email: "karthika.d@gmail.com", dob: "1989-02-27", gender: "female", pan: "BQJKD3301A", aadhaar: "697071727374", occupation: "Boutique Owner", monthlyIncome: 78_000, category: "self_employed", branchId: "BR-MDU", kycStatus: "pending", riskGrade: "B", address: { line1: "KK Nagar 2nd Street", city: "Madurai", district: "Madurai", state: "Tamil Nadu", pincode: "625020" }, relatedParties: [], documents: [doc("PAN", "identity", "uploaded"), doc("Aadhaar", "identity", "missing", true)], createdAt: "2026-08-11", photoInitials: "KD" },
  { id: "C24", customerId: "CUS-2024-01333", name: "Rajan Timber", mobile: "9443267008", email: "rajantimber@gmail.com", dob: "1966-10-12", gender: "male", pan: "AADCR2290B", aadhaar: "757677787980", occupation: "Timber Merchant", monthlyIncome: 2_90_000, category: "business", branchId: "BR-TRY", kycStatus: "verified", riskGrade: "B", address: { line1: "Puthur, Madurai Road", city: "Trichy", district: "Tiruchirappalli", state: "Tamil Nadu", pincode: "620017" }, relatedParties: [{ id: "RP25", type: "guarantor", name: "R. Banumathi", relation: "Spouse", mobile: "9443267009" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified")], mediatorId: "M03", createdAt: "2024-07-07", photoInitials: "RT" },
  { id: "C25", customerId: "CUS-2025-01644", name: "Yasmin Traders", mobile: "9894015566", email: "yasmin.traders@gmail.com", dob: "1983-12-31", gender: "female", pan: "AADCY4410C", aadhaar: "818283848586", occupation: "Import / Wholesale", monthlyIncome: 4_10_000, category: "business", branchId: "BR-CBE", kycStatus: "verified", riskGrade: "A", address: { line1: "Oppanakara Street", city: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", pincode: "641001" }, relatedParties: [{ id: "RP26", type: "guarantor", name: "Y. Imran", relation: "Husband", mobile: "9894015567" }], documents: [doc("PAN", "identity", "verified"), doc("Aadhaar", "identity", "verified"), doc("GST Returns", "business", "verified")], mediatorId: "M05", createdAt: "2025-08-26", photoInitials: "YT" },
];

export const MEDIATORS: Mediator[] = [
  { id: "M01", mediatorId: "MED-CHN-014", name: "Vignesh Kumar", mobile: "9841019900", email: "vignesh.k@mediators.in", pan: "BQJVK4412D", bankName: "HDFC Bank", accountNumber: "501002334455", ifsc: "HDFC0001421", branchId: "BR-CBE", status: "active", commissionPercent: 1.25, commissionBasis: "principal", commissionModel: "hybrid", effectiveFrom: "2024-04-01" },
  { id: "M02", mediatorId: "MED-MDU-008", name: "Selvam Agency", mobile: "9443318899", email: "selvam.agency@gmail.com", pan: "AADCS2290E", bankName: "SBI", accountNumber: "30111222333", ifsc: "SBIN0000678", branchId: "BR-MDU", status: "active", commissionPercent: 1.5, commissionBasis: "interest_collected", commissionModel: "trail", effectiveFrom: "2023-10-01" },
  { id: "M03", mediatorId: "MED-TRY-011", name: "Trichy Credit Connect", mobile: "9842470011", email: "tcc@creditconnect.in", pan: "AADCT1108F", bankName: "ICICI Bank", accountNumber: "00010998877", ifsc: "ICIC0000456", branchId: "BR-TRY", status: "active", commissionPercent: 1.0, commissionBasis: "successful_collection", commissionModel: "recovery_linked", effectiveFrom: "2024-01-15" },
  { id: "M04", mediatorId: "MED-CHN-021", name: "Ayesha Referral Desk", mobile: "9094017788", email: "ayesha.ref@gmail.com", pan: "BQJAR2190G", bankName: "Axis Bank", accountNumber: "922010012345", ifsc: "UTIB0000123", branchId: "BR-CHN", status: "active", commissionPercent: 0.9, commissionBasis: "principal", commissionModel: "upfront", effectiveFrom: "2025-06-01", expiryDate: "2027-05-31" },
  { id: "M05", mediatorId: "MED-CBE-019", name: "Western Belt Associates", mobile: "9994488001", email: "wba@associates.in", pan: "AADCW3301H", bankName: "Kotak Mahindra", accountNumber: "0711234567", ifsc: "KKBK0000711", branchId: "BR-CBE", status: "active", commissionPercent: 1.1, commissionBasis: "loan_closure", commissionModel: "milestone", effectiveFrom: "2024-09-01" },
];

export const APPLICATIONS: LoanApplication[] = [
  { id: "A01", applicationId: "APP-2026-00401", customerId: "C01", productId: "PR-PDC", branchId: "BR-CHN", mediatorId: "M04", requestedAmount: 12_00_000, tenureMonths: 24, proposedRate: 18, purpose: "Working capital for festival stock", status: "active", currentStage: "Collection", assignedTo: "U-03", createdAt: "2026-01-08", updatedAt: "2026-01-22" },
  { id: "A02", applicationId: "APP-2026-00412", customerId: "C02", productId: "PR-UNS", branchId: "BR-CHN", requestedAmount: 3_50_000, tenureMonths: 18, proposedRate: 22, purpose: "Home renovation", status: "active", currentStage: "Collection", assignedTo: "U-05", createdAt: "2026-03-02", updatedAt: "2026-03-18" },
  { id: "A03", applicationId: "APP-2026-00418", customerId: "C03", productId: "PR-PRP", branchId: "BR-MDU", mediatorId: "M02", requestedAmount: 45_00_000, tenureMonths: 60, proposedRate: 14.5, purpose: "Mill expansion and silo", status: "active", currentStage: "Collection", assignedTo: "U-02", createdAt: "2025-11-14", updatedAt: "2025-12-09" },
  { id: "A04", applicationId: "APP-2026-00422", customerId: "C04", productId: "PR-GLD", branchId: "BR-CBE", mediatorId: "M01", requestedAmount: 4_80_000, tenureMonths: 6, proposedRate: 12, purpose: "Seasonal jewellery working capital", status: "active", currentStage: "Collection", assignedTo: "U-05", createdAt: "2026-05-06", updatedAt: "2026-05-12" },
  { id: "A05", applicationId: "APP-2026-00431", customerId: "C06", productId: "PR-PDC", branchId: "BR-TRY", mediatorId: "M03", requestedAmount: 8_00_000, tenureMonths: 18, proposedRate: 19, purpose: "Fleet maintenance", status: "overdue", currentStage: "Recovery", assignedTo: "U-06", createdAt: "2025-09-01", updatedAt: "2025-09-20" },
  { id: "A06", applicationId: "APP-2026-00440", customerId: "C07", productId: "PR-PDC", branchId: "BR-CHN", mediatorId: "M04", requestedAmount: 6_50_000, tenureMonths: 12, proposedRate: 18, purpose: "Inventory restock", status: "active", currentStage: "Collection", assignedTo: "U-03", createdAt: "2026-02-11", updatedAt: "2026-02-28" },
  { id: "A07", applicationId: "APP-2026-00448", customerId: "C10", productId: "PR-PRP", branchId: "BR-CBE", mediatorId: "M01", requestedAmount: 80_00_000, tenureMonths: 72, proposedRate: 14.5, purpose: "New ring frame line", status: "disbursed", currentStage: "EMI Schedule", assignedTo: "U-02", createdAt: "2026-06-02", updatedAt: "2026-07-20" },
  { id: "A08", applicationId: "APP-2026-00455", customerId: "C11", productId: "PR-ASL", branchId: "BR-SLM", requestedAmount: 9_00_000, tenureMonths: 12, proposedRate: 16, purpose: "Site material against agreement", status: "sanctioned", currentStage: "Agreement Generation", assignedTo: "U-07", createdAt: "2026-07-28", updatedAt: "2026-08-14" },
  { id: "A09", applicationId: "APP-2026-00461", customerId: "C13", productId: "PR-PDC", branchId: "BR-CHN", mediatorId: "M04", requestedAmount: 15_00_000, tenureMonths: 24, proposedRate: 18, purpose: "Raw material import cycle", status: "md_approval", currentStage: "MD Approval", assignedTo: "U-02", createdAt: "2026-08-02", updatedAt: "2026-08-16" },
  { id: "A10", applicationId: "APP-2026-00466", customerId: "C15", productId: "PR-UNS", branchId: "BR-CBE", mediatorId: "M01", requestedAmount: 2_00_000, tenureMonths: 12, proposedRate: 22, purpose: "Shop interiors", status: "closed", currentStage: "Loan Closure", assignedTo: "U-03", createdAt: "2025-06-01", updatedAt: "2026-06-01" },
  { id: "A11", applicationId: "APP-2026-00470", customerId: "C16", productId: "PR-ASL", branchId: "BR-CHN", requestedAmount: 12_00_000, tenureMonths: 18, proposedRate: 16, purpose: "Villa project stage payment", status: "credit_review", currentStage: "Credit / Document Verification", assignedTo: "U-05", createdAt: "2026-08-08", updatedAt: "2026-08-15" },
  { id: "A12", applicationId: "APP-2026-00474", customerId: "C17", productId: "PR-PDC", branchId: "BR-MDU", mediatorId: "M02", requestedAmount: 4_00_000, tenureMonths: 12, proposedRate: 18, purpose: "Wholesale stocking for Diwali", status: "overdue", currentStage: "Recovery", assignedTo: "U-06", createdAt: "2025-10-10", updatedAt: "2025-10-22" },
  { id: "A13", applicationId: "APP-2026-00478", customerId: "C19", productId: "PR-PDC", branchId: "BR-TRY", mediatorId: "M03", requestedAmount: 5_50_000, tenureMonths: 15, proposedRate: 18, purpose: "New offset machine", status: "active", currentStage: "Collection", assignedTo: "U-03", createdAt: "2026-04-04", updatedAt: "2026-04-18" },
  { id: "A14", applicationId: "APP-2026-00482", customerId: "C20", productId: "PR-PRP", branchId: "BR-CBE", mediatorId: "M05", requestedAmount: 55_00_000, tenureMonths: 60, proposedRate: 14.5, purpose: "Showroom + workshop", status: "accountant_review", currentStage: "Accountant Review", assignedTo: "U-03", createdAt: "2026-07-30", updatedAt: "2026-08-12" },
  { id: "A15", applicationId: "APP-2026-00485", customerId: "C21", productId: "PR-UNS", branchId: "BR-CHN", requestedAmount: 1_20_000, tenureMonths: 12, proposedRate: 22, purpose: "Medical expenses", status: "kyc_verified", currentStage: "KYC Verified", assignedTo: "U-05", createdAt: "2026-08-10", updatedAt: "2026-08-17" },
  { id: "A16", applicationId: "APP-2026-00488", customerId: "C22", productId: "PR-PRP", branchId: "BR-CHN", mediatorId: "M04", requestedAmount: 70_00_000, tenureMonths: 84, proposedRate: 14.5, purpose: "Yard expansion", status: "applied", currentStage: "Document Upload", assignedTo: "U-05", createdAt: "2026-08-16", updatedAt: "2026-08-16", deviation: true },
  { id: "A17", applicationId: "APP-2026-00490", customerId: "C05", productId: "PR-UNS", branchId: "BR-SLM", requestedAmount: 80_000, tenureMonths: 12, proposedRate: 22, purpose: "Education loan top-up", status: "kyc_pending", currentStage: "KYC Verification", assignedTo: "U-05", createdAt: "2026-08-12", updatedAt: "2026-08-12" },
  { id: "A18", applicationId: "APP-2026-00310", customerId: "C09", productId: "PR-GLD", branchId: "BR-MDU", mediatorId: "M02", requestedAmount: 2_40_000, tenureMonths: 12, proposedRate: 12, purpose: "Farm input cycle", status: "closed", currentStage: "Loan Closure", assignedTo: "U-03", createdAt: "2025-07-01", updatedAt: "2026-07-01" },
  { id: "A19", applicationId: "APP-2026-00388", customerId: "C24", productId: "PR-PDC", branchId: "BR-TRY", mediatorId: "M03", requestedAmount: 7_50_000, tenureMonths: 18, proposedRate: 18, purpose: "Yard stocking", status: "closed", currentStage: "Loan Closure", assignedTo: "U-03", createdAt: "2024-12-01", updatedAt: "2026-06-01" },
  { id: "A20", applicationId: "APP-2026-00494", customerId: "C25", productId: "PR-PDC", branchId: "BR-CBE", mediatorId: "M05", requestedAmount: 18_00_000, tenureMonths: 24, proposedRate: 17.5, purpose: "Import LC margin", status: "documents_uploaded", currentStage: "KYC Verification", assignedTo: "U-05", createdAt: "2026-08-15", updatedAt: "2026-08-17" },
  { id: "A21", applicationId: "APP-2026-00201", customerId: "C12", productId: "PR-UNS", branchId: "BR-TRY", requestedAmount: 1_50_000, tenureMonths: 12, proposedRate: 22, purpose: "Personal", status: "closed", currentStage: "Loan Closure", assignedTo: "U-03", createdAt: "2025-01-10", updatedAt: "2026-01-10" },
  { id: "A22", applicationId: "APP-2026-00496", customerId: "C08", productId: "PR-UNS", branchId: "BR-CHN", requestedAmount: 4_00_000, tenureMonths: 18, proposedRate: 20, purpose: "Practice expansion", status: "draft", currentStage: "Loan Application", assignedTo: "U-05", createdAt: "2026-08-17", updatedAt: "2026-08-17" },
];

function loanBase(partial: Loan): Loan {
  return partial;
}

export const LOANS: Loan[] = [
  loanBase({ id: "L01", loanId: "AF-CHN-2026-01021", applicationId: "A01", customerId: "C01", productId: "PR-PDC", branchId: "BR-CHN", mediatorId: "M04", sanctionedAmount: 12_00_000, disbursedAmount: 12_00_000, netDisbursed: 11_54_400, charges: [{ name: "Processing Fee", amount: 24000, gst: 4320 }, { name: "Documentation", amount: 1500, gst: 270 }], advanceInterest: 15510, interestRate: 18, interestType: "reducing", tenureMonths: 24, repaymentFrequency: "monthly", emiAmount: 59891, emiStartDate: "2026-02-05", firstDueDate: "2026-02-05", status: "active", outstandingPrincipal: 9_42_110, outstandingInterest: 14_120, penalOutstanding: 0, totalCollected: 3_59_346, nextDueDate: "2026-09-05", overdueDays: 0, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2026-01-18", disbursedAt: "2026-01-22", disbursementMode: "bank_transfer", utr: "HDFC260122991001" }),
  loanBase({ id: "L02", loanId: "AF-CHN-2026-01044", applicationId: "A02", customerId: "C02", productId: "PR-UNS", branchId: "BR-CHN", sanctionedAmount: 3_50_000, disbursedAmount: 3_50_000, netDisbursed: 3_39_700, charges: [{ name: "Processing Fee", amount: 8750, gst: 1575 }], advanceInterest: 0, interestRate: 22, interestType: "reducing", tenureMonths: 18, repaymentFrequency: "monthly", emiAmount: 22480, emiStartDate: "2026-04-05", firstDueDate: "2026-04-05", status: "active", outstandingPrincipal: 2_68_420, outstandingInterest: 4_910, penalOutstanding: 0, totalCollected: 1_12_400, nextDueDate: "2026-09-05", overdueDays: 0, sanctionedBy: "Lakshmi Narayanan", sanctionedAt: "2026-03-12", disbursedAt: "2026-03-18", disbursementMode: "bank_transfer", utr: "ICIC260318441002" }),
  loanBase({ id: "L03", loanId: "AF-MDU-2025-00812", applicationId: "A03", customerId: "C03", productId: "PR-PRP", branchId: "BR-MDU", mediatorId: "M02", sanctionedAmount: 45_00_000, disbursedAmount: 45_00_000, netDisbursed: 44_20_350, charges: [{ name: "Processing Fee", amount: 67500, gst: 12150 }], advanceInterest: 0, interestRate: 14.5, interestType: "reducing", tenureMonths: 60, repaymentFrequency: "monthly", emiAmount: 105840, emiStartDate: "2026-01-10", firstDueDate: "2026-01-10", status: "active", outstandingPrincipal: 40_12_880, outstandingInterest: 48_490, penalOutstanding: 0, totalCollected: 8_46_720, nextDueDate: "2026-09-10", overdueDays: 0, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2025-12-02", disbursedAt: "2025-12-09", disbursementMode: "bank_transfer", utr: "SBIN251209771003" }),
  loanBase({ id: "L04", loanId: "AF-CBE-2026-01108", applicationId: "A04", customerId: "C04", productId: "PR-GLD", branchId: "BR-CBE", mediatorId: "M01", sanctionedAmount: 4_80_000, disbursedAmount: 4_80_000, netDisbursed: 4_70_544, charges: [{ name: "Processing Fee", amount: 4800, gst: 864 }], advanceInterest: 4800, interestRate: 12, interestType: "flat", tenureMonths: 6, repaymentFrequency: "monthly", emiAmount: 4800, emiStartDate: "2026-06-12", firstDueDate: "2026-06-12", status: "active", outstandingPrincipal: 4_80_000, outstandingInterest: 9_600, penalOutstanding: 0, totalCollected: 14_400, nextDueDate: "2026-09-12", overdueDays: 0, sanctionedBy: "Karthik Subramaniam", sanctionedAt: "2026-05-10", disbursedAt: "2026-05-12", disbursementMode: "cash" }),
  loanBase({ id: "L05", loanId: "AF-TRY-2025-00744", applicationId: "A05", customerId: "C06", productId: "PR-PDC", branchId: "BR-TRY", mediatorId: "M03", sanctionedAmount: 8_00_000, disbursedAmount: 8_00_000, netDisbursed: 7_81_120, charges: [{ name: "Processing Fee", amount: 16000, gst: 2880 }], advanceInterest: 0, interestRate: 19, interestType: "reducing", tenureMonths: 18, repaymentFrequency: "monthly", emiAmount: 50720, emiStartDate: "2025-10-07", firstDueDate: "2025-10-07", status: "overdue", outstandingPrincipal: 5_12_340, outstandingInterest: 18_220, penalOutstanding: 6_840, totalCollected: 3_55_040, nextDueDate: "2026-07-07", overdueDays: 42, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2025-09-16", disbursedAt: "2025-09-20", disbursementMode: "bank_transfer", utr: "HDFC250920331004" }),
  loanBase({ id: "L06", loanId: "AF-CHN-2026-01066", applicationId: "A06", customerId: "C07", productId: "PR-PDC", branchId: "BR-CHN", mediatorId: "M04", sanctionedAmount: 6_50_000, disbursedAmount: 6_50_000, netDisbursed: 6_34_660, charges: [{ name: "Processing Fee", amount: 13000, gst: 2340 }], advanceInterest: 0, interestRate: 18, interestType: "reducing", tenureMonths: 12, repaymentFrequency: "monthly", emiAmount: 59540, emiStartDate: "2026-03-10", firstDueDate: "2026-03-10", status: "active", outstandingPrincipal: 3_42_110, outstandingInterest: 5_130, penalOutstanding: 0, totalCollected: 3_57_240, nextDueDate: "2026-09-10", overdueDays: 0, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2026-02-22", disbursedAt: "2026-02-28", disbursementMode: "bank_transfer", utr: "ICIC260228119005" }),
  loanBase({ id: "L07", loanId: "AF-CBE-2026-01190", applicationId: "A07", customerId: "C10", productId: "PR-PRP", branchId: "BR-CBE", mediatorId: "M01", sanctionedAmount: 80_00_000, disbursedAmount: 80_00_000, netDisbursed: 78_58_400, charges: [{ name: "Processing Fee", amount: 120000, gst: 21600 }], advanceInterest: 0, interestRate: 14.5, interestType: "reducing", tenureMonths: 72, repaymentFrequency: "monthly", emiAmount: 167820, emiStartDate: "2026-08-20", firstDueDate: "2026-08-20", status: "disbursed", outstandingPrincipal: 80_00_000, outstandingInterest: 0, penalOutstanding: 0, totalCollected: 0, nextDueDate: "2026-08-20", overdueDays: 0, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2026-07-12", disbursedAt: "2026-07-20", disbursementMode: "multiple", utr: "SBIN260720551006" }),
  loanBase({ id: "L08", loanId: "AF-MDU-2025-00890", applicationId: "A12", customerId: "C17", productId: "PR-PDC", branchId: "BR-MDU", mediatorId: "M02", sanctionedAmount: 4_00_000, disbursedAmount: 4_00_000, netDisbursed: 3_90_560, charges: [{ name: "Processing Fee", amount: 8000, gst: 1440 }], advanceInterest: 0, interestRate: 18, interestType: "reducing", tenureMonths: 12, repaymentFrequency: "monthly", emiAmount: 36640, emiStartDate: "2025-11-10", firstDueDate: "2025-11-10", status: "overdue", outstandingPrincipal: 1_48_220, outstandingInterest: 6_410, penalOutstanding: 3_210, totalCollected: 2_93_120, nextDueDate: "2026-07-10", overdueDays: 39, sanctionedBy: "Meenakshi Sundaram", sanctionedAt: "2025-10-18", disbursedAt: "2025-10-22", disbursementMode: "cheque" }),
  loanBase({ id: "L09", loanId: "AF-TRY-2026-01144", applicationId: "A13", customerId: "C19", productId: "PR-PDC", branchId: "BR-TRY", mediatorId: "M03", sanctionedAmount: 5_50_000, disbursedAmount: 5_50_000, netDisbursed: 5_37_020, charges: [{ name: "Processing Fee", amount: 11000, gst: 1980 }], advanceInterest: 0, interestRate: 18, interestType: "reducing", tenureMonths: 15, repaymentFrequency: "monthly", emiAmount: 42880, emiStartDate: "2026-05-05", firstDueDate: "2026-05-05", status: "active", outstandingPrincipal: 4_28_660, outstandingInterest: 6_430, penalOutstanding: 0, totalCollected: 1_71_520, nextDueDate: "2026-09-05", overdueDays: 0, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2026-04-12", disbursedAt: "2026-04-18", disbursementMode: "bank_transfer", utr: "HDFC260418771007" }),
  loanBase({ id: "L10", loanId: "AF-CBE-2025-00612", applicationId: "A10", customerId: "C15", productId: "PR-UNS", branchId: "BR-CBE", mediatorId: "M01", sanctionedAmount: 2_00_000, disbursedAmount: 2_00_000, netDisbursed: 1_94_100, charges: [{ name: "Processing Fee", amount: 5000, gst: 900 }], advanceInterest: 0, interestRate: 22, interestType: "reducing", tenureMonths: 12, repaymentFrequency: "monthly", emiAmount: 18740, emiStartDate: "2025-07-05", firstDueDate: "2025-07-05", status: "closed", outstandingPrincipal: 0, outstandingInterest: 0, penalOutstanding: 0, totalCollected: 2_24_880, nextDueDate: "", overdueDays: 0, sanctionedBy: "Karthik Subramaniam", sanctionedAt: "2025-06-12", disbursedAt: "2025-06-16", disbursementMode: "bank_transfer", closedAt: "2026-06-05" }),
  loanBase({ id: "L11", loanId: "AF-MDU-2025-00688", applicationId: "A18", customerId: "C09", productId: "PR-GLD", branchId: "BR-MDU", mediatorId: "M02", sanctionedAmount: 2_40_000, disbursedAmount: 2_40_000, netDisbursed: 2_35_272, charges: [{ name: "Processing Fee", amount: 2400, gst: 432 }], advanceInterest: 2400, interestRate: 12, interestType: "flat", tenureMonths: 12, repaymentFrequency: "monthly", emiAmount: 2400, emiStartDate: "2025-08-01", firstDueDate: "2025-08-01", status: "closed", outstandingPrincipal: 0, outstandingInterest: 0, penalOutstanding: 0, totalCollected: 2_68_800, nextDueDate: "", overdueDays: 0, sanctionedBy: "Meenakshi Sundaram", sanctionedAt: "2025-07-10", disbursedAt: "2025-07-12", disbursementMode: "cash", closedAt: "2026-07-01" }),
  loanBase({ id: "L12", loanId: "AF-TRY-2024-00501", applicationId: "A19", customerId: "C24", productId: "PR-PDC", branchId: "BR-TRY", mediatorId: "M03", sanctionedAmount: 7_50_000, disbursedAmount: 7_50_000, netDisbursed: 7_32_300, charges: [{ name: "Processing Fee", amount: 15000, gst: 2700 }], advanceInterest: 0, interestRate: 18, interestType: "reducing", tenureMonths: 18, repaymentFrequency: "monthly", emiAmount: 47550, emiStartDate: "2025-01-10", firstDueDate: "2025-01-10", status: "closed", outstandingPrincipal: 0, outstandingInterest: 0, penalOutstanding: 0, totalCollected: 8_55_900, nextDueDate: "", overdueDays: 0, sanctionedBy: "Dr. Padma Venkatesh", sanctionedAt: "2024-12-18", disbursedAt: "2024-12-22", disbursementMode: "bank_transfer", closedAt: "2026-06-10" }),
  loanBase({ id: "L13", loanId: "AF-TRY-2025-00444", applicationId: "A21", customerId: "C12", productId: "PR-UNS", branchId: "BR-TRY", sanctionedAmount: 1_50_000, disbursedAmount: 1_50_000, netDisbursed: 1_45_575, charges: [{ name: "Processing Fee", amount: 3750, gst: 675 }], advanceInterest: 0, interestRate: 22, interestType: "reducing", tenureMonths: 12, repaymentFrequency: "monthly", emiAmount: 14055, emiStartDate: "2025-02-05", firstDueDate: "2025-02-05", status: "closed", outstandingPrincipal: 0, outstandingInterest: 0, penalOutstanding: 0, totalCollected: 1_68_660, nextDueDate: "", overdueDays: 0, sanctionedBy: "Anitha Ramesh", sanctionedAt: "2025-01-18", disbursedAt: "2025-01-20", disbursementMode: "bank_transfer", closedAt: "2026-01-10" }),
  loanBase({ id: "L14", loanId: "AF-CHN-2026-01202", applicationId: "A08", customerId: "C11", productId: "PR-ASL", branchId: "BR-SLM", sanctionedAmount: 9_00_000, disbursedAmount: 0, netDisbursed: 0, charges: [{ name: "Processing Fee", amount: 18000, gst: 3240 }], advanceInterest: 12000, interestRate: 16, interestType: "reducing", tenureMonths: 12, repaymentFrequency: "monthly", emiAmount: 81540, emiStartDate: "2026-09-05", firstDueDate: "2026-09-05", status: "sanctioned", outstandingPrincipal: 9_00_000, outstandingInterest: 0, penalOutstanding: 0, totalCollected: 0, nextDueDate: "2026-09-05", overdueDays: 0, sanctionedBy: "Lakshmi Narayanan", sanctionedAt: "2026-08-14" }),
  loanBase({ id: "L15", loanId: "AF-MDU-2026-00901", applicationId: "A05b", customerId: "C18", productId: "PR-GLD", branchId: "BR-SLM", sanctionedAmount: 1_80_000, disbursedAmount: 1_80_000, netDisbursed: 1_76_454, charges: [{ name: "Processing Fee", amount: 1800, gst: 324 }], advanceInterest: 1800, interestRate: 12, interestType: "flat", tenureMonths: 9, repaymentFrequency: "monthly", emiAmount: 1800, emiStartDate: "2026-03-01", firstDueDate: "2026-03-01", status: "overdue", outstandingPrincipal: 1_80_000, outstandingInterest: 3_600, penalOutstanding: 1_140, totalCollected: 10_800, nextDueDate: "2026-07-01", overdueDays: 48, sanctionedBy: "Prabhu Rajendran", sanctionedAt: "2026-02-20", disbursedAt: "2026-02-22", disbursementMode: "cash" }),
];

export const EMI_SCHEDULES: ReturnType<typeof generateSchedule> = [
  ...generateSchedule({ loanId: "L01", principal: 12_00_000, annualRate: 18, tenureMonths: 24, startDate: "2026-02-05", interestType: "reducing" }),
  ...generateSchedule({ loanId: "L02", principal: 3_50_000, annualRate: 22, tenureMonths: 18, startDate: "2026-04-05", interestType: "reducing" }),
  ...generateSchedule({ loanId: "L05", principal: 8_00_000, annualRate: 19, tenureMonths: 18, startDate: "2025-10-07", interestType: "reducing" }),
  ...generateSchedule({ loanId: "L06", principal: 6_50_000, annualRate: 18, tenureMonths: 12, startDate: "2026-03-10", interestType: "reducing" }),
  ...generateSchedule({ loanId: "L08", principal: 4_00_000, annualRate: 18, tenureMonths: 12, startDate: "2025-11-10", interestType: "reducing" }),
  ...generateSchedule({ loanId: "L09", principal: 5_50_000, annualRate: 18, tenureMonths: 15, startDate: "2026-05-05", interestType: "reducing" }),
  ...generateSchedule({ loanId: "L14", principal: 9_00_000, annualRate: 16, tenureMonths: 12, startDate: "2026-09-05", interestType: "reducing" }),
].map((row) => {
  if (row.dueDate < "2026-08-01" && ["L01", "L02", "L06", "L09"].includes(row.loanId)) {
    return { ...row, status: "paid" as const, paidPrincipal: row.principal, paidInterest: row.interest, paidOn: row.dueDate };
  }
  if (row.status === "overdue") {
    const overdueDays = Math.round((new Date("2026-08-18").getTime() - new Date(row.dueDate).getTime()) / 86400000);
    const penal = penalInterest({ overdueAmount: row.emi, overdueDays, graceDays: 3, monthlyRate: 2 });
    return { ...row, penal };
  }
  return row;
});

export const COLLECTIONS: Collection[] = [
  { id: "COL01", receiptNo: "RCT-CHN-260817-014", loanId: "L01", customerId: "C01", branchId: "BR-CHN", collectedBy: "Kavitha Rajan", mode: "bank_transfer", amount: 59891, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 14120, allocatedPrincipal: 45771, date: "2026-08-05", status: "posted", reference: "NEFT-MURU-0805" },
  { id: "COL02", receiptNo: "RCT-CHN-260817-021", loanId: "L02", customerId: "C02", branchId: "BR-CHN", collectedBy: "Kavitha Rajan", mode: "upi", amount: 22480, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 4910, allocatedPrincipal: 17570, date: "2026-08-05", status: "posted", reference: "UPI-PRIYA-4412" },
  { id: "COL03", receiptNo: "RCT-MDU-260810-008", loanId: "L03", customerId: "C03", branchId: "BR-MDU", collectedBy: "Divya Selvam", mode: "cheque", amount: 105840, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 48490, allocatedPrincipal: 57350, date: "2026-08-10", status: "posted", reference: "CHQ-778201" },
  { id: "COL04", receiptNo: "RCT-TRY-260818-002", loanId: "L05", customerId: "C06", branchId: "BR-TRY", collectedBy: "Divya Selvam", mode: "cash", amount: 25000, allocatedPenal: 6840, allocatedCharges: 0, allocatedInterest: 18160, allocatedPrincipal: 0, date: "2026-08-18", status: "pending_approval", remarks: "Partial recovery — balance promised 25 Aug" },
  { id: "COL05", receiptNo: "RCT-CHN-260810-033", loanId: "L06", customerId: "C07", branchId: "BR-CHN", collectedBy: "Kavitha Rajan", mode: "online", amount: 59540, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 5130, allocatedPrincipal: 54410, date: "2026-08-10", status: "posted", reference: "PG-IRFAN-0810" },
  { id: "COL06", receiptNo: "RCT-CBE-260812-011", loanId: "L04", customerId: "C04", branchId: "BR-CBE", collectedBy: "Karthik Subramaniam", mode: "cash", amount: 4800, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 4800, allocatedPrincipal: 0, date: "2026-08-12", status: "posted" },
  { id: "COL07", receiptNo: "RCT-TRY-260805-019", loanId: "L09", customerId: "C19", branchId: "BR-TRY", collectedBy: "Anitha Ramesh", mode: "upi", amount: 42880, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 6430, allocatedPrincipal: 36450, date: "2026-08-05", status: "posted", reference: "UPI-JANANI-0905" },
  { id: "COL08", receiptNo: "RCT-MDU-260801-004", loanId: "L08", customerId: "C17", branchId: "BR-MDU", collectedBy: "Divya Selvam", mode: "cash", amount: 15000, allocatedPenal: 3210, allocatedCharges: 0, allocatedInterest: 6410, allocatedPrincipal: 5380, date: "2026-08-01", status: "posted", remarks: "Partial" },
  { id: "COL09", receiptNo: "RCT-CHN-260816-041", loanId: "L01", customerId: "C01", branchId: "BR-CHN", collectedBy: "Suresh Iyer", mode: "bank_transfer", amount: 20000, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 0, allocatedPrincipal: 20000, date: "2026-08-16", status: "posted", remarks: "Part prepayment", reference: "IMPS-MURU-0816" },
  { id: "COL10", receiptNo: "RCT-SLM-260718-007", loanId: "L15", customerId: "C18", branchId: "BR-SLM", collectedBy: "Prabhu Rajendran", mode: "cash", amount: 1800, allocatedPenal: 0, allocatedCharges: 0, allocatedInterest: 1800, allocatedPrincipal: 0, date: "2026-07-01", status: "reversed", remarks: "Receipt cancelled — wrong loan tagged" },
];

export const CHEQUES: Cheque[] = [
  { id: "CQ01", chequeNo: "778201", bankName: "Indian Bank", bankBranch: "Vadipatti", ifsc: "IDIB000V014", accountNumber: "62340123456", chequeDate: "2026-08-10", amount: 105840, customerId: "C03", loanId: "L03", status: "cleared", reminder15: true, reminder7: true, reminder3: true, depositedAt: "2026-08-10", clearedAt: "2026-08-11" },
  { id: "CQ02", chequeNo: "441209", bankName: "Canara Bank", bankBranch: "Godown Street", ifsc: "CNRB0000123", accountNumber: "110012345678", chequeDate: "2026-09-05", amount: 59891, customerId: "C01", loanId: "L01", status: "received", reminder15: true, reminder7: false, reminder3: false },
  { id: "CQ03", chequeNo: "441210", bankName: "Canara Bank", bankBranch: "Godown Street", ifsc: "CNRB0000123", accountNumber: "110012345678", chequeDate: "2026-10-05", amount: 59891, customerId: "C01", loanId: "L01", status: "received", reminder15: false, reminder7: false, reminder3: false },
  { id: "CQ04", chequeNo: "902211", bankName: "IOB", bankBranch: "Cantonment", ifsc: "IOBA0000124", accountNumber: "18920123456", chequeDate: "2026-07-07", amount: 50720, customerId: "C06", loanId: "L05", status: "bounced", reminder15: true, reminder7: true, reminder3: true, bounceReason: "Insufficient funds", depositedAt: "2026-07-07" },
  { id: "CQ05", chequeNo: "902212", bankName: "IOB", bankBranch: "Cantonment", ifsc: "IOBA0000124", accountNumber: "18920123456", chequeDate: "2026-08-21", amount: 50720, customerId: "C06", loanId: "L05", status: "re_presented", reminder15: true, reminder7: true, reminder3: true, depositedAt: "2026-08-18" },
  { id: "CQ06", chequeNo: "330145", bankName: "Karur Vysya Bank", bankBranch: "South Masi", ifsc: "KVBL0001234", accountNumber: "4100123456", chequeDate: "2026-07-10", amount: 36640, customerId: "C17", loanId: "L08", status: "bounced", reminder15: true, reminder7: true, reminder3: true, bounceReason: "Payment stopped", depositedAt: "2026-07-10" },
  { id: "CQ07", chequeNo: "556701", bankName: "HDFC Bank", bankBranch: "Evening Bazaar", ifsc: "HDFC0002210", accountNumber: "501000998877", chequeDate: "2026-08-25", amount: 59540, customerId: "C07", loanId: "L06", status: "received", reminder15: true, reminder7: true, reminder3: false },
  { id: "CQ08", chequeNo: "778202", bankName: "Indian Bank", bankBranch: "Vadipatti", ifsc: "IDIB000V014", accountNumber: "62340123456", chequeDate: "2026-09-10", amount: 105840, customerId: "C03", loanId: "L03", status: "received", reminder15: true, reminder7: false, reminder3: false },
  { id: "CQ09", chequeNo: "219088", bankName: "Axis Bank", bankBranch: "Chathiram", ifsc: "UTIB0002190", accountNumber: "922010098877", chequeDate: "2026-08-21", amount: 42880, customerId: "C19", loanId: "L09", status: "deposited", reminder15: true, reminder7: true, reminder3: true, depositedAt: "2026-08-18" },
  { id: "CQ10", chequeNo: "667812", bankName: "SBI", bankBranch: "Palladam", ifsc: "SBIN0006678", accountNumber: "30199887766", chequeDate: "2026-08-20", amount: 167820, customerId: "C10", loanId: "L07", status: "received", reminder15: true, reminder7: true, reminder3: true },
  { id: "CQ11", chequeNo: "441190", bankName: "Canara Bank", bankBranch: "Godown Street", ifsc: "CNRB0000123", accountNumber: "110012345678", chequeDate: "2026-06-05", amount: 59891, customerId: "C01", loanId: "L01", status: "cleared", reminder15: true, reminder7: true, reminder3: true, depositedAt: "2026-06-05", clearedAt: "2026-06-06" },
  { id: "CQ12", chequeNo: "330146", bankName: "Karur Vysya Bank", bankBranch: "South Masi", ifsc: "KVBL0001234", accountNumber: "4100123456", chequeDate: "2026-08-22", amount: 36640, customerId: "C17", loanId: "L08", status: "received", reminder15: true, reminder7: true, reminder3: true },
];

export const COMMISSIONS: CommissionEntry[] = [
  { id: "CM01", mediatorId: "M04", loanId: "L01", basisAmount: 12_00_000, percent: 0.9, amount: 10800, type: "upfront", status: "paid", date: "2026-01-22" },
  { id: "CM02", mediatorId: "M02", loanId: "L03", basisAmount: 48490, percent: 1.5, amount: 727, type: "trail", status: "accrued", date: "2026-08-10" },
  { id: "CM03", mediatorId: "M01", loanId: "L04", basisAmount: 4_80_000, percent: 1.25, amount: 6000, type: "hybrid", status: "payable", date: "2026-05-12" },
  { id: "CM04", mediatorId: "M03", loanId: "L05", basisAmount: 8_00_000, percent: 1.0, amount: 8000, type: "recovery_linked", status: "clawed_back", date: "2026-07-15" },
  { id: "CM05", mediatorId: "M01", loanId: "L07", basisAmount: 80_00_000, percent: 1.25, amount: 100000, type: "milestone", status: "accrued", date: "2026-07-20" },
  { id: "CM06", mediatorId: "M03", loanId: "L09", basisAmount: 5_50_000, percent: 1.0, amount: 5500, type: "upfront", status: "paid", date: "2026-04-18" },
];

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "N01", event: "EMI Due", recipient: "Priya Krishnan", recipientType: "customer", channels: ["email", "whatsapp"], subject: "EMI due on 05 Sep — AF-CHN-2026-01044", body: "Dear Priya Krishnan, your EMI of ₹22,480 is due on 05 Sep 2026. Please ensure sufficient balance.", cc: ["Suresh Iyer"], status: "sent", createdAt: "2026-08-18T08:00:00", loanId: "L02", customerId: "C02" },
  { id: "N02", event: "15-Day Reminder", recipient: "Murugan Textiles", recipientType: "customer", channels: ["email", "whatsapp"], subject: "PDC cheque 441209 due on 05 Sep", body: "Cheque 441209 for ₹59,891 dated 05 Sep 2026 is due in 15 days. Kindly maintain balance.", cc: ["Accountant", "Mediator"], status: "sent", createdAt: "2026-08-21T09:00:00", loanId: "L01", customerId: "C01" },
  { id: "N03", event: "Cheque Bounce", recipient: "Sri Hari Transport", recipientType: "customer", channels: ["email", "whatsapp", "sms", "in_app"], subject: "Cheque 902211 bounced — insufficient funds", body: "Your cheque 902211 for ₹50,720 has been returned. Bounce charges of ₹750 + GST will be applied. Please regularise immediately.", cc: ["Suresh Iyer", "Divya Selvam"], status: "sent", createdAt: "2026-07-08T11:20:00", loanId: "L05", customerId: "C06" },
  { id: "N04", event: "Overdue", recipient: "Meenakshi Stores", recipientType: "customer", channels: ["email", "whatsapp", "sms"], subject: "Loan AF-MDU-2025-00890 is 39 days overdue", body: "Outstanding EMI plus penal interest is payable. Please contact your collection executive Divya Selvam.", cc: ["Collection Executive", "Branch Manager"], status: "sent", createdAt: "2026-08-18T07:30:00", loanId: "L08", customerId: "C17" },
  { id: "N05", event: "Loan Approved", recipient: "Balaji Electricals", recipientType: "customer", channels: ["email", "whatsapp", "sms"], subject: "Loan sanctioned — AF-CHN-2026-01202", body: "Congratulations. Your Agreement Sale Loan of ₹9,00,000 has been sanctioned. Agreement will be generated shortly.", cc: ["Accountant", "Auditor"], status: "sent", createdAt: "2026-08-14T16:40:00", loanId: "L14", customerId: "C11" },
  { id: "N06", event: "3-Day Reminder", recipient: "Mohammed Irfan", recipientType: "customer", channels: ["email", "whatsapp"], subject: "Cheque 556701 due in 3 days", body: "Cheque 556701 for ₹59,540 dated 25 Aug 2026 will be presented shortly.", cc: ["Accountant"], status: "queued", createdAt: "2026-08-22T08:00:00", loanId: "L06", customerId: "C07" },
  { id: "N07", event: "KYC Expiry", recipient: "Deepa Mohan", recipientType: "customer", channels: ["email", "sms"], subject: "Re-KYC required — Aadhaar expired", body: "Your KYC documents have expired. Please visit Trichy branch for re-KYC to keep your relationship active.", cc: ["Loan Officer"], status: "sent", createdAt: "2026-08-02T10:00:00", customerId: "C12" },
  { id: "N08", event: "Loan Closure", recipient: "Lakshmi Vilas Sweets", recipientType: "customer", channels: ["email"], subject: "Loan AF-CBE-2025-00612 closed", body: "Your loan has been closed. NOC and statement of account are available in the customer portal.", cc: ["Auditor"], status: "sent", createdAt: "2026-06-05T18:00:00", loanId: "L10", customerId: "C15" },
];

export const AUDIT_LOGS: AuditLog[] = [
  { id: "AU01", at: "2026-08-18T09:12:00", actor: "Suresh Iyer", role: "accountant", module: "Collections", action: "CREATE", entityId: "COL04", details: "Posted pending-approval cash receipt RCT-TRY-260818-002 for ₹25,000" },
  { id: "AU02", at: "2026-08-17T14:05:00", actor: "Arun Prakash", role: "loan_officer", module: "KYC", action: "VERIFY", entityId: "C21", details: "KYC verified for Shalini Devi — salary slip + PAN + Aadhaar" },
  { id: "AU03", at: "2026-08-16T11:40:00", actor: "Dr. Padma Venkatesh", role: "md", module: "Approvals", action: "APPROVE", entityId: "A09", details: "Moved Pacific Packers ₹15L PDC loan to MD Approval queue after credit note" },
  { id: "AU04", at: "2026-08-14T16:22:00", actor: "Lakshmi Narayanan", role: "branch_manager", module: "Sanction", action: "SANCTION", entityId: "L14", details: "Sanctioned ASL ₹9,00,000 to Balaji Electricals — within BM limit" },
  { id: "AU05", at: "2026-08-12T10:18:00", actor: "Nalini Krishnan", role: "auditor", module: "Accounting", action: "VIEW", entityId: "JV-0822", details: "Reviewed disbursement voucher for Revathi Spinning" },
  { id: "AU06", at: "2026-08-10T09:02:00", actor: "Divya Selvam", role: "collection_executive", module: "Cheques", action: "UPDATE", entityId: "CQ01", details: "Marked cheque 778201 as cleared" },
  { id: "AU07", at: "2026-08-08T13:55:00", actor: "Arun Prakash", role: "loan_officer", module: "Applications", action: "CREATE", entityId: "A11", details: "Created application APP-2026-00470 for Harish Babu" },
  { id: "AU08", at: "2026-07-20T15:10:00", actor: "Suresh Iyer", role: "accountant", module: "Disbursement", action: "POST", entityId: "L07", details: "Disbursed ₹80,00,000 to Revathi Spinning via multiple NEFT" },
];

export const LEDGER: LedgerAccount[] = [
  { code: "1000", name: "Cash on Hand", type: "asset", group: "Cash & Bank" },
  { code: "1010", name: "HDFC Current A/c", type: "asset", group: "Cash & Bank" },
  { code: "1020", name: "ICICI Collection A/c", type: "asset", group: "Cash & Bank" },
  { code: "1030", name: "SBI Disbursement A/c", type: "asset", group: "Cash & Bank" },
  { code: "1200", name: "Loans Outstanding", type: "asset", group: "Receivables" },
  { code: "1210", name: "Interest Receivable", type: "asset", group: "Receivables" },
  { code: "1220", name: "Penal Interest Receivable", type: "asset", group: "Receivables" },
  { code: "2000", name: "Mediator Commission Payable", type: "liability", group: "Payables" },
  { code: "2100", name: "GST Output", type: "liability", group: "Duties" },
  { code: "3000", name: "Share Capital", type: "equity", group: "Capital" },
  { code: "4000", name: "Interest Income", type: "income", group: "Income" },
  { code: "4010", name: "Penal Interest Income", type: "income", group: "Income" },
  { code: "4020", name: "Processing Fee Income", type: "income", group: "Income" },
  { code: "5000", name: "Mediator Commission Expense", type: "expense", group: "Expenses" },
  { code: "5100", name: "Bank Charges", type: "expense", group: "Expenses" },
];

export const JOURNALS: JournalEntry[] = [
  { id: "J01", voucherNo: "JV-2026-0822", date: "2026-07-20", narration: "Disbursement — Revathi Spinning AF-CBE-2026-01190", event: "Loan disbursement", postedBy: "Suresh Iyer", loanId: "L07", lines: [{ account: "Loans Outstanding", debit: 80_00_000, credit: 0 }, { account: "SBI Disbursement A/c", debit: 0, credit: 78_58_400 }, { account: "Processing Fee Income", debit: 0, credit: 120000 }, { account: "GST Output", debit: 0, credit: 21600 }] },
  { id: "J02", voucherNo: "JV-2026-0901", date: "2026-08-05", narration: "EMI collection — Murugan Textiles", event: "Interest + principal collection", postedBy: "Kavitha Rajan", loanId: "L01", lines: [{ account: "ICICI Collection A/c", debit: 59891, credit: 0 }, { account: "Interest Receivable", debit: 0, credit: 14120 }, { account: "Loans Outstanding", debit: 0, credit: 45771 }] },
  { id: "J03", voucherNo: "JV-2026-0914", date: "2026-08-10", narration: "Penal interest accrual — Sri Hari Transport", event: "Penal charge", postedBy: "Suresh Iyer", loanId: "L05", lines: [{ account: "Penal Interest Receivable", debit: 6840, credit: 0 }, { account: "Penal Interest Income", debit: 0, credit: 6840 }] },
  { id: "J04", voucherNo: "JV-2026-0918", date: "2026-07-08", narration: "Cheque bounce charges — 902211", event: "Cheque bounce", postedBy: "Suresh Iyer", loanId: "L05", lines: [{ account: "Loans Outstanding", debit: 885, credit: 0 }, { account: "Processing Fee Income", debit: 0, credit: 750 }, { account: "GST Output", debit: 0, credit: 135 }] },
  { id: "J05", voucherNo: "JV-2026-0712", date: "2026-01-22", narration: "Upfront commission — Ayesha Referral Desk", event: "Commission payment", postedBy: "Suresh Iyer", loanId: "L01", lines: [{ account: "Mediator Commission Expense", debit: 10800, credit: 0 }, { account: "HDFC Current A/c", debit: 0, credit: 10800 }] },
];

export const CHIT_GROUPS: ChitGroup[] = [
  {
    id: "CG01", name: "Aarohan Gold Chit — Chennai 10L", value: 10_00_000, members: 20, durationMonths: 20,
    installment: 50_000, startDate: "2025-12-01", endDate: "2027-07-01", status: "running", branchId: "BR-CHN",
    memberList: [
      { id: "CM1", customerId: "C02", ticketNo: 1, joiningDate: "2025-11-20", nominee: "R. Krishnan", status: "active" },
      { id: "CM2", customerId: "C07", ticketNo: 4, joiningDate: "2025-11-22", nominee: "Fathima Irfan", status: "prized", prizedMonth: 6, prizedAmount: 8_65_000 },
      { id: "CM3", customerId: "C13", ticketNo: 7, joiningDate: "2025-11-25", nominee: "P. Geetha", status: "active" },
      { id: "CM4", customerId: "C16", ticketNo: 11, joiningDate: "2025-11-28", nominee: "H. Divya", status: "active" },
      { id: "CM5", customerId: "C21", ticketNo: 15, joiningDate: "2025-12-01", nominee: "D. Kamala", status: "active" },
    ],
    auctions: [
      { id: "AU-C1", groupId: "CG01", month: 6, auctionDate: "2026-05-01", highestDiscount: 1_35_000, winnerMemberId: "CM2", prizeMoney: 8_65_000, dividendPerMember: 5400, foremanCommission: 50_000 },
      { id: "AU-C2", groupId: "CG01", month: 8, auctionDate: "2026-07-01", highestDiscount: 1_10_000, winnerMemberId: "CM3", prizeMoney: 8_90_000, dividendPerMember: 4400, foremanCommission: 50_000 },
    ],
  },
  {
    id: "CG02", name: "Madurai Silver Chit — 5L", value: 5_00_000, members: 25, durationMonths: 25,
    installment: 20_000, startDate: "2026-04-01", endDate: "2028-04-01", status: "running", branchId: "BR-MDU",
    memberList: [
      { id: "CM6", customerId: "C03", ticketNo: 2, joiningDate: "2026-03-20", nominee: "V. Selvi", status: "active" },
      { id: "CM7", customerId: "C09", ticketNo: 8, joiningDate: "2026-03-22", nominee: "G. Mallika", status: "active" },
      { id: "CM8", customerId: "C17", ticketNo: 14, joiningDate: "2026-03-25", nominee: "M. Selvam", status: "defaulted" },
    ],
    auctions: [
      { id: "AU-C3", groupId: "CG02", month: 4, auctionDate: "2026-07-01", highestDiscount: 48_000, winnerMemberId: "CM6", prizeMoney: 4_32_000, dividendPerMember: 1520, foremanCommission: 20_000 },
    ],
  },
  {
    id: "CG03", name: "Coimbatore Platinum Chit — 25L", value: 25_00_000, members: 20, durationMonths: 20,
    installment: 1_25_000, startDate: "2026-09-01", endDate: "2028-04-01", status: "forming", branchId: "BR-CBE",
    memberList: [
      { id: "CM9", customerId: "C10", ticketNo: 1, joiningDate: "2026-08-01", nominee: "R. Senthil", status: "active" },
      { id: "CM10", customerId: "C20", ticketNo: 2, joiningDate: "2026-08-10", nominee: "V. Radha", status: "active" },
    ],
    auctions: [],
  },
];

export const WORKFLOW_STAGES = [
  "Loan Application",
  "Document Upload",
  "KYC Verification",
  "Credit / Document Verification",
  "Accountant Review",
  "MD Approval",
  "Loan Sanction",
  "Loan ID Generation",
  "Agreement Generation",
  "Disbursement",
  "EMI Schedule Generation",
  "Collection",
  "Loan Closure",
] as const;

export const NAV = [
  { href: "/", label: "Executive Dashboard", icon: "LayoutDashboard", group: "Overview" },
  { href: "/customers", label: "Customer 360°", icon: "Users", group: "Origination" },
  { href: "/kyc", label: "KYC & Documents", icon: "ShieldCheck", group: "Origination" },
  { href: "/applications", label: "Loan Applications", icon: "FilePlus2", group: "Origination" },
  { href: "/verification", label: "Verification & Credit", icon: "ClipboardCheck", group: "Origination" },
  { href: "/products", label: "Loan Products", icon: "Layers", group: "Credit" },
  { href: "/interest", label: "Interest Engine", icon: "Percent", group: "Credit" },
  { href: "/approvals", label: "Approval & Sanction", icon: "Stamp", group: "Credit" },
  { href: "/loans", label: "Loan Book", icon: "BookMarked", group: "Credit" },
  { href: "/disbursements", label: "Disbursement", icon: "Banknote", group: "Credit" },
  { href: "/emi", label: "EMI & Schedule", icon: "CalendarClock", group: "Servicing" },
  { href: "/collections", label: "Collections", icon: "Wallet", group: "Servicing" },
  { href: "/overdue", label: "Overdue & Recovery", icon: "AlertTriangle", group: "Servicing" },
  { href: "/penal", label: "Penal Charges", icon: "CircleDollarSign", group: "Servicing" },
  { href: "/cheques", label: "Cheque / PDC", icon: "Receipt", group: "Servicing" },
  { href: "/mediators", label: "Mediators", icon: "Handshake", group: "Partners" },
  { href: "/commissions", label: "Commissions", icon: "BadgePercent", group: "Partners" },
  { href: "/chit", label: "Chit Fund", icon: "Coins", group: "Partners" },
  { href: "/accounting", label: "Finance & Accounting", icon: "BookOpen", group: "Finance" },
  { href: "/cash", label: "Cash & Bank", icon: "Landmark", group: "Finance" },
  { href: "/notifications", label: "Notification Center", icon: "Bell", group: "Insights" },
  { href: "/communication", label: "WhatsApp / Email", icon: "MessageSquare", group: "Insights" },
  { href: "/reports", label: "Report Center", icon: "BarChart3", group: "Insights" },
  { href: "/portal", label: "Customer Portal", icon: "Globe", group: "Insights" },
  { href: "/approval-center", label: "Approval Center", icon: "GitPullRequest", group: "Governance" },
  { href: "/audit", label: "Audit Trail", icon: "ScrollText", group: "Governance" },
  { href: "/roles", label: "Roles & Permissions", icon: "KeyRound", group: "Governance" },
  { href: "/branches", label: "Branch Management", icon: "Building2", group: "Governance" },
  { href: "/masters", label: "Master Data", icon: "Database", group: "Governance" },
  { href: "/settings", label: "Settings", icon: "Settings", group: "Governance" },
] as const;
