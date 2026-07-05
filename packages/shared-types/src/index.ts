/**
 * @customer-screen/shared-types
 *
 * Canonical DTOs for the BFF <-> SPA data contracts (§10 of the Technical Design).
 * Both the BFF (Node 20) and the SPA (Vue 3) import from this package so the
 * contract stays in one place.
 *
 * Rules:
 *  - No runtime dependencies — pure type declarations only.
 *  - Every field that can be absent at runtime is typed `| undefined` (not `?`)
 *    so the consumer is forced to handle it explicitly.
 */

// ── Error envelope ────────────────────────────────────────────────────────────

export * from './enums';
import { InteractionType } from './enums';

export interface BffError {
  code: string;
  message: string;
  traceId: string;
  /** HTTP status code returned by SAP, when applicable */
  sapStatus?: number;
}

export interface BffErrorResponse {
  error: BffError;
}

// ── Health ────────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
  stage: string;
  timestamp: string; // ISO 8601
}

// ── Account ───────────────────────────────────────────────────────────────────

export interface Account {
  /** C4C Technical UUID, e.g. "019dee63-dbf5-7002-..." */
  id: string;
  /** Customer-facing display ID, e.g. "1000000" */
  displayId: string;
  formattedName: string;
  /** ECC Customer ID — used for financial/collections/industries endpoints */
   extensions: {Z_ECCAccountCode: string}  
 
  lifeCycleStatus: string;
  lifeCycleStatusDescription: string;
}

// ── Contacts ─────────────────────────────────────────────────────────────────

export interface AddContactRequest {
  accountId: string;
  formattedName: string;
  functionalTitleDescription?: string;
  phone?: string;
  mobileFormattedNumber?: string;
  email?: string;
}

export interface Contact {
  id: string;
  displayId?: string;
  formattedName: string;
  mobileFormattedNumber?: string;
  isContactPersonFor?: {
    accountId: string;
    functionalTitleDescription?: string;
  }[];
}

// ── Recent Interactions ───────────────────────────────────────────────────────



export interface RecentInteraction {
  type: InteractionType;
  id: string;
  displayId: string;
  updatedOn: string; // ISO 8601
  category: string;
  owner: string;
  info: string;
  /** Commbox Call ID — only present for CTI-triggered calls */
  callId?: string 
  status: string;
}

// ── Quote Follow-Up ───────────────────────────────────────────────────────────

export interface QuoteFollowUpRow {
  displayId: string;
  documentDate: string; // ISO 8601 date
  // totalValues: number;
 owner: {
  partyId: string;
  partyDisplayId: string;
  partyName: string;
  email?: string;
};
  lifeCycleStatus: string;
  progressStatus: string;
  validityPeriod: {
    startDate: string;
    endDate: string;
  };
}

// export interface QuoteFollowUpsResponse {
//   rows: QuoteFollowUpRow[];
//   // totalValue: number;
// }

// ── Visits ────────────────────────────────────────────────────────────────────

export interface Visit {
  id: string;
  status: string;
  scheduledStartDateTime: string; // ISO 8601
  owner: {
    formattedName: string;
  };
  organizer?: {
    formattedName: string;
  };
  notes?: {
    plainContent: string;
  }[];
}

// ── Open Leads ────────────────────────────────────────────────────────────────

export interface OpenLead {
  id: string;
  name: string;
    expectedRevenueAmount?: {
    content: number;
    currencyCode: string;
  };
  owner: {
    id: string;
    displayId: string;
    addressId: string;
    determinationMethod: string;
    formattedName: string;
    email: string;
  };
   adminData: {
    updatedOn: string; // ISO 8601
  };


}

// ── Financial Snapshot (ECC) ──────────────────────────────────────────────────

export interface FinancialSnapshot {
  currentSales: number;
  prevSales: number;
  currentQuotes: number;
  prevQuotes: number;
  /** Percentage 0-100 */
  fulfillmentRate: number;
  currency: string;
}

// ── Collections Alert (ECC) ───────────────────────────────────────────────────

export interface CollectionsAlert {
  active: boolean;
  message: string | undefined;
}

// ── Industries (ECC) ─────────────────────────────────────────────────────────

export interface Industries {
  industry: string;
  subIndustry: string;
}

// ── Employees ─────────────────────────────────────────────────────────────────

export interface Employee {
  id: string;
  displayId?: string;
  formattedName: string;
}

// ── Write — Phone Call ────────────────────────────────────────────────────────

export interface PhoneCallRequest {
  accountId: string;
  contactId: string;
  subject: string;
  /** "Inbound" | "Outbound" */
  direction: string;
  phoneNumber?: string | undefined;
  dueDateTime?: string;
  /** "איך טופל?" — description of how the call was handled */
  primaryNote?: string;
  /** "מה הצעתי ללקוח מעבר למבוקש?" — upsale/cross-sale note */
  upsaleNote?: string;
  notes?: string;
  quotationNumber?: string | undefined;
  /** ILS value — triggers Z1124 auto-create when > 1500 */
  quotationValue?: number | undefined;
  /** Optional extra recipients for the SES distribution email */
  recipients?: string[];
}


export interface PhoneCallResponse {
  phoneCallId: string;
  /** Only present when auto-created by business rule */
  quoteFollowUpId: string | undefined;
  emailSent: boolean;
  message: string;
}

// ── Write — Quote Follow-Up Task ─────────────────────────────────────────────

// export interface QuoteFollowUpRequest {
//   accountId: string;
//   contactId: string;
//   quotationNumber: string;
//   dueDateTime: string; // ISO 8601
//   notes: string;
// }
export interface ReminderTaskRequest{
  accountId: string;
  contactId: string;
  description?: string | undefined;
  dueDateTime?: string | undefined;
  notes?: string | undefined;
  employeeId?: string | undefined;
  quotationNumber?: string | undefined;
}

// export interface BulkQuoteFollowUpRequest {
//   accountId: string;
//   items: Omit<QuoteFollowUpRequest, 'accountId'>[];
// }

export interface TaskResponse {
  taskId: string;
  emailSent: boolean;
  message: string;
}

// ── Write — Reminder Task ─────────────────────────────────────────────────────

export interface ReminderRequest {
  accountId: string;
  contactId: string;
  dueDateTime: string; // ISO 8601 — defaults to next Israeli business day
  notes: string;
}
