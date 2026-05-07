/**
 * Generic API envelope returned by the Express backend.
 * Backend convention: `{ success, message, data, meta? }`.
 * If the backend introduces typegen we'll replace these by-hand types.
 */

export interface ApiSuccess<T> {
    success: true;
    message?: string;
    data: T;
    meta?: Record<string, unknown>;
}

export interface ApiFailure {
    success: false;
    message: string;
    errors?: Record<string, string[]> | string[];
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export class ApiError extends Error {
    public status: number;
    public errors?: ApiFailure["errors"];

    constructor(message: string, status: number, errors?: ApiFailure["errors"]) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.errors = errors;
    }
}

// ─── Shared response shapes ────────────────────────────────────────────────────
// Derived from backend Prisma select objects in modules/*/services.ts

import type {
    AppointmentStatus,
    PaymentMethod,
    ServiceType,
    PrescriptionStatus,
    DurationUnit,
} from "@/types/enums";
import type { Role } from "@/types/role";

// Pagination meta returned alongside list endpoints
export interface ApiMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

// ── User snippets embedded in other resources ──────────────────────────────────

export interface UserSnippet {
    id: string;
    name: string;
    email: string;
    phone: string | null;
}

export interface UserSnippetWithRole extends UserSnippet {
    role: Role;
}

// ── Doctor ────────────────────────────────────────────────────────────────────

export interface DoctorProfile {
    id: string;
    userId: string;
    // Media
    coverImageUrl: string | null;
    profileImageUrl: string | null;
    signatureImageUrl: string | null;
    // Basic info
    bio: string | null;
    specialties: string[];
    experienceYears: number | null;
    // Credentials
    qualifications: string | null;
    licenseNo: string | null;
    isBmdcVerified: boolean;
    // Clinic
    clinicName: string | null;
    clinicAddress: string | null;
    clinicPhone: string | null;
    clinicWebsite: string | null;
    // Fees
    followUpFee: number | null;
    // Availability
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;
    user: UserSnippetWithRole;
}

export interface DoctorService {
    id: string;
    doctorId: string;
    serviceType: ServiceType;
    /** Decimal from backend — coerce to number */
    fee: number;
    duration: number; // minutes
    isActive: boolean;
    description: string | null;
    createdAt: string;
    updatedAt: string;
}

// ── Patient ───────────────────────────────────────────────────────────────────

export type Sex = "MALE" | "FEMALE" | "OTHER";

export interface PatientProfile {
    id: string;
    userId: string;
    regNo: string | null;
    dateOfBirth: string | null; // ISO date string
    sex: Sex | null;
    bloodGroup: string | null;
    address: string | null;
    weightKg: number | null;
    heightCm: number | null;
    createdAt: string;
    updatedAt: string;
}

// ── Appointment ───────────────────────────────────────────────────────────────

export interface Appointment {
    id: string;
    patientId: string;
    doctorId: string;
    bookedById: string;
    serviceId: string | null;
    serviceType: ServiceType;
    serialNo: number;
    /** Decimal from backend — coerce to number */
    fee: number;
    status: AppointmentStatus;
    paymentMethod: PaymentMethod;
    paymentStatus: boolean;
    appointmentDate: string; // ISO datetime
    location: string | null;
    chiefComplaint: string | null;
    notes: string | null;
    callRoomId: string | null;
    callStartedAt: string | null;
    callEndedAt: string | null;
    callDurationMin: number | null;
    callRecordingUrl: string | null;
    isFollowUp: boolean;
    previousApptId: string | null;
    createdAt: string;
    updatedAt: string;
    // Joined relations
    patient: UserSnippet;
    doctor: {
        id: string;
        name: string;
        doctorProfile: { specialties: string[]; clinicName: string | null } | null;
    };
    bookedBy: { id: string; name: string; role: Role };
    service: { id: string; serviceType: ServiceType; fee: number; duration: number } | null;
}

export interface AppointmentListResponse {
    appointments: Appointment[];
    meta: ApiMeta;
}

// ── Schedule ──────────────────────────────────────────────────────────────────

export interface ConsultationSlot {
    id: string;
    consultationHourId: string;
    label: string | null;
    startTime: string; // "HH:MM" 24-hour
    endTime: string;   // "HH:MM" 24-hour
    serviceType: ServiceType;
    maxPatients: number | null;
}

export interface ConsultationHour {
    id: string;
    doctorId: string; // DoctorProfile.id
    dayOfWeek: number; // 0 = Sun … 6 = Sat
    isOpen: boolean;
    slots: ConsultationSlot[];
}

// ── Prescription (patient read-only summary in Phase 4) ───────────────────────

export interface PrescriptionSummary {
    id: string;
    appointmentId: string;
    status: PrescriptionStatus;
    createdAt: string;
    updatedAt: string;
    appointment: {
        id: string;
        appointmentDate: string;
        doctor: { id: string; name: string };
        chiefComplaint: string | null;
    } | null;
}

// ── Prescription sub-section models ───────────────────────────────────────────

export interface PxChiefComplaint {
    id: string;
    prescriptionId: string;
    complaint: string;
    duration: string | null;
    durationUnit: DurationUnit | null;
    sortOrder: number;
}

export interface PxHistory {
    id: string;
    prescriptionId: string;
    htn: boolean;
    dm: boolean;
    copd: boolean;
    ihd: boolean;
    ckd: boolean;
    cld: boolean;
    tobaccoChewing: boolean;
    smoking: boolean;
    cvd: boolean;
    asthma: boolean;
    malignancy: boolean;
    allergy: boolean;
    psychiatricDisorder: boolean;
    drugAbuse: boolean;
    depression: boolean;
    otherNotes: string | null;
}

export interface PxExamination {
    id: string;
    prescriptionId: string;
    parameter: string;
    value: string | null;
    unit: string | null;
    sortOrder: number;
}

export interface PxDiagnosis {
    id: string;
    prescriptionId: string;
    diagnosisText: string;
    sortOrder: number;
}

export interface PxInvestigation {
    id: string;
    prescriptionId: string;
    investigationName: string;
    sortOrder: number;
}

export interface DrugSearchResult {
    id: string;
    brandName: string;
    genericName: string | null;
    strength: string | null;
    form: string | null;
}

export interface PxRxItem {
    id: string;
    prescriptionId: string;
    drugId: string | null;
    customBrand: string | null;
    itemNo: number;
    dose: string | null;
    instruction: string | null;
    duration: string | null;
    sortOrder: number;
    drug?: DrugSearchResult | null;
}

export interface PxAdvice {
    id: string;
    prescriptionId: string;
    adviceText: string | null;
    nextVisitDate: string | null;
    fee: number | null;
    visitNo: number | null;
    doctorContact: string | null;
    emergencyContact: string | null;
    sortOrder: number;
}

export interface PxReportEntry {
    id: string;
    prescriptionId: string;
    reportName: string;
    reportDate: string | null;
    resultValue: string | null;
    unit: string | null;
}

export interface PxBmiRecord {
    id: string;
    prescriptionId: string;
    weightKg: number | null;
    heightFeet: number | null;
    heightInches: number | null;
    bmiValue: number | null;
    bmiClass: string | null;
    idealWeightKg: number | null;
    insulin: number | null;
    qScore: number | null;
    wwi: number | null;
    bild: number | null;
}

export interface PxDrugHistory {
    id: string;
    prescriptionId: string;
    drugName: string;
    details: string | null;
    sortOrder: number;
}

export interface PxPlan {
    id: string;
    prescriptionId: string;
    planText: string;
    sortOrder: number;
}

export interface PxNote {
    id: string;
    prescriptionId: string;
    noteText: string;
    sortOrder: number;
}

// ── Full Prescription (GET /prescriptions/:id) ────────────────────────────────

export interface Prescription {
    id: string;
    appointmentId: string;
    doctorId: string;
    patientId: string;
    prescriptionDate: string;
    status: PrescriptionStatus;
    headerTemplate: string | null;
    clinicalNotes: string | null;
    createdAt: string;
    updatedAt: string;
    // Sub-sections (included in full response)
    chiefComplaints: PxChiefComplaint[];
    history: PxHistory | null;
    examinations: PxExamination[];
    diagnoses: PxDiagnosis[];
    investigations: PxInvestigation[];
    rxItems: PxRxItem[];
    advices: PxAdvice[];
    reportEntries: PxReportEntry[];
    bmiRecord: PxBmiRecord | null;
    drugHistories: PxDrugHistory[];
    plans: PxPlan[];
    notes: PxNote[];
    // Appointment context (from prescriptionFullInclude)
    appointment: {
        id: string;
        appointmentDate: string;
        serviceType: ServiceType;
        fee: number;
        doctor: {
            id: string;
            name: string;
            doctorProfile: {
                // Note: backend services.ts selects `specialty` (old field name)
                specialty: string | null;
                qualifications: string | null;
                licenseNo: string | null;
                signatureImageUrl: string | null;
                clinicName: string | null;
                clinicAddress: string | null;
            } | null;
        };
        patient: {
            id: string;
            name: string;
            patientProfile: {
                regNo: string | null;
                dateOfBirth: string | null;
                sex: string | null;
                bloodGroup: string | null;
                weightKg: number | null;
                heightCm: number | null;
            } | null;
        };
    };
}
