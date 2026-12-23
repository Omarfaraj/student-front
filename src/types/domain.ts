export type PlanTier = "starter" | "growth" | "pro";
export type BillingCycle = "monthly" | "termly" | "annual";
export type WhatsAppMode = "shared" | "dedicated";
export type StaffRole = "super_admin" | "owner" | "admin" | "bursar" | "teacher";

export type PupilStatus =
  | "applicant"
  | "docs_pending"
  | "waitlisted"
  | "active"
  | "transferred"
  | "graduated"
  | "withdrawn";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type PaymentMethod = "mobile_money" | "bank_transfer" | "cash" | "card" | "other";

export interface School {
  id: number;
  name: string;
  slug: string;
  joinCode: string;
  countryCode: string;
  currency: string;
  address: string;
  officePhone: string;
  paymentInstructions: string;
  faqHandbook: string;
  whatsappMode: WhatsAppMode;
  waPhoneNumberId: string | null;
  status: "pilot" | "active" | "past_due" | "suspended";
  planTier: PlanTier;
  billingCycle: BillingCycle;
  ratePerPupil: number;
  minMonthlyFee: number;
  currentTermName: string;
  createdAt: string;
}

export interface SchoolClass {
  id: number;
  schoolId: number;
  gradeLevel: string;
  streamName: string;
  capacity: number;
  termTuition: number;
}

export interface Guardian {
  id: number;
  schoolId: number;
  whatsappPhone: string;
  fullName: string;
  relationship: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  createdAt: string;
}

export interface PupilDocument {
  id: number;
  schoolId: number;
  pupilId: number;
  docType: "birth_certificate" | "guardian_id" | "passport_photo" | "other";
  fileName: string;
  storageKey?: string | null;
  previewUrl?: string | null;
  aiExtracted: {
    fullName: string | null;
    dateOfBirth: string | null;
    gender: "female" | "male" | "other" | null;
    birthCertNumber: string | null;
    isBlurryOrUnreadable: boolean;
    confidenceNotes: string;
  } | null;
  verificationStatus: "pending" | "verified" | "rejected_blurry";
  createdAt: string;
}

export interface Pupil {
  id: number;
  schoolId: number;
  primaryGuardianId: number;
  classId: number | null;
  admissionNo: string | null;
  fullName: string;
  dateOfBirth: string;
  gender: "female" | "male" | "other";
  birthCertNo: string | null;
  gradeAppliedFor: string;
  allergies: string;
  medicalConditions: string;
  consentSignedAt: string | null;
  status: PupilStatus;
  enrolledAt: string | null;
  createdAt: string;
}

export interface FeeInvoice {
  id: number;
  schoolId: number;
  pupilId: number;
  termName: string;
  invoiceNo: string;
  lineItems: Array<{ label: string; amount: number }>;
  discountAmount: number;
  totalDue: number;
  amountPaid: number;
  dueDate: string;
  status: "unpaid" | "partial" | "paid" | "overdue";
  createdAt: string;
}

export interface PaymentRecord {
  id: number;
  schoolId: number;
  invoiceId: number;
  pupilId: number;
  amount: number;
  method: PaymentMethod;
  txReference: string;
  proofFileName: string | null;
  proofStorageKey?: string | null;
  proofPreviewUrl?: string | null;
  aiParsed: {
    amount: number | null;
    transactionReference: string | null;
    paymentDate: string | null;
    method: PaymentMethod;
    isBlurryOrUnreadable: boolean;
  } | null;
  receiptNo: string | null;
  verificationStatus: "pending" | "verified" | "rejected";
  paidAt: string;
}

export interface AttendanceRecord {
  id: number;
  schoolId: number;
  pupilId: number;
  classId: number;
  date: string;
  status: AttendanceStatus;
  reason: string | null;
  parentNotifiedAt: string | null;
}

export interface WhatsAppChatMessage {
  id: string;
  direction: "inbound" | "outbound";
  text: string;
  attachment?: {
    label: string;
    url: string;
    kind: "pdf" | "image";
  };
  buttons?: Array<{ id: string; title: string }>;
  timestamp: string;
}

export interface WhatsAppSession {
  id: number;
  schoolId: number;
  whatsappPhone: string;
  activeFlow: "menu" | "registration" | "payment_slip" | "faq" | "human_handoff";
  flowStep: string;
  draft: Record<string, string>;
  messages: WhatsAppChatMessage[];
  updatedAt: string;
}

export interface TenantUsage {
  schoolId: number;
  waTemplatesSent: number;
  aiExtractionsCount: number;
}

export interface WhatsAppInboundMessage {
  phoneNumberId: string;
  fromPhone: string;
  messageId: string;
  type: "text" | "image" | "document" | "interactive";
  text?: string;
  interactiveReplyId?: string;
  mediaId?: string;
  mediaCaption?: string;
  mediaFileName?: string;
  storageKey?: string;
  mimeType?: string;
}

export interface StaffUser {
  id: number;
  schoolId: number | null; // null for platform super_admin
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  assignedClassIds: number[];
  passwordHash: string;
  isActive: boolean;
  createdAt: string;
}

export interface SessionUser {
  userId: number;
  schoolId: number | null;
  fullName: string;
  email: string;
  role: StaffRole;
  assignedClassIds: number[];
}

export type BroadcastAudience = "all_active" | "class" | "overdue_fees";

export interface BroadcastRecord {
  id: number;
  schoolId: number;
  audience: BroadcastAudience;
  targetClassId: number | null;
  title: string;
  message: string;
  recipientCount: number;
  sentByEmail: string;
  liveDeliveredCount: number;
  createdAt: string;
}

export interface AssessmentRecord {
  id: number;
  schoolId: number;
  pupilId: number;
  termName: string;
  subject: string;
  score: number;
  grade: string;
  teacherRemark: string;
  sentToParentAt: string | null;
  createdAt: string;
}
