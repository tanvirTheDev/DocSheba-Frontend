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
    specialty: string | null;
    qualifications: string | null;
    licenseNo: string | null;
    signatureImageUrl: string | null;
    clinicName: string | null;
    clinicAddress: string | null;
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
        doctorProfile: { specialty: string | null; clinicName: string | null } | null;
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
