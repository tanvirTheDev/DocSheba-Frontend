/**
 * Doctor API client.
 *
 * Two URL namespaces (all prefixed by /doctors because doctorRoutes is mounted
 * at /doctors in the main router):
 *   /doctors/doctor/*          — authenticated doctor's own resources
 *   /doctors/doctors/:userId/* — public-read endpoints (profile, schedule, services)
 *
 * The backend PATCH/DELETE for services use :serviceType (the enum value, e.g.
 * "VIDEO_CALL") as the natural key — NOT the row UUID — because serviceType is
 * unique per doctor.
 */

import { api, unwrap } from "@/api/client";
import type { DoctorProfile, DoctorService, AdminUser } from "@/types/api";
import type { ServiceType } from "@/types/enums";

/** Doctor directory item — user fields + a public profile summary. */
export interface DoctorDirectoryItem extends AdminUser {
    doctorProfile: {
        specialties: string[];
        qualifications: string | null;
        bio: string | null;
        clinicName: string | null;
        clinicAddress: string | null;
        profileImageUrl: string | null;
        experienceYears: number | null;
        isAvailable: boolean;
    } | null;
}

// ─── Payload types ────────────────────────────────────────────────────────────

export interface UpsertDoctorProfilePayload {
    // Media
    coverImageUrl?: string;
    profileImageUrl?: string;
    signatureImageUrl?: string;
    // Basic info
    bio?: string;
    specialties?: string[];
    experienceYears?: number;
    // Credentials
    qualifications?: string;
    licenseNo?: string;
    // Clinic
    clinicName?: string;
    clinicAddress?: string;
    clinicPhone?: string;
    clinicWebsite?: string;
    // Fees
    followUpFee?: number;
    // Availability
    isAvailable?: boolean;
}

export interface CreateDoctorServicePayload {
    serviceType: ServiceType;
    fee: number;
    duration: number;
    description?: string;
    isActive?: boolean;
}

export interface UpdateDoctorServicePayload {
    fee?: number;
    duration?: number;
    description?: string | null;
    isActive?: boolean;
}

// ─── Client ───────────────────────────────────────────────────────────────────

export const doctorsApi = {
    // ── Profile ────────────────────────────────────────────────────────────────

    /** GET /doctors/doctor/profile  — authenticated DOCTOR (own full profile) */
    getMyProfile: () =>
        unwrap<DoctorProfile>(api.get("/doctors/doctor/profile")),

    /** GET /doctors/doctors/:userId/profile  — public */
    getProfile: (userId: string) =>
        unwrap<DoctorProfile>(api.get(`/doctors/doctors/${userId}/profile`)),

    /** PATCH /doctors/doctor/profile  — authenticated DOCTOR (updates own profile) */
    updateProfile: (data: UpsertDoctorProfilePayload) =>
        unwrap<DoctorProfile>(api.patch("/doctors/doctor/profile", data)),

    // ── Services — doctor's own management (authenticated) ────────────────────
    // Backend mounts both public + authed handlers on /doctors/:doctorId/services.
    // The authed POST/PATCH/DELETE check the :doctorId (the doctor's userId)
    // against the token, so we must pass the real userId — not a literal.

    /** GET /doctors/:userId/services  — all services incl. inactive */
    listMyServices: (userId: string) =>
        unwrap<DoctorService[]>(api.get(`/doctors/${userId}/services`)),

    /** POST /doctors/:userId/services */
    createService: (userId: string, data: CreateDoctorServicePayload) =>
        unwrap<DoctorService>(api.post(`/doctors/${userId}/services`, data)),

    /**
     * PATCH /doctors/:userId/services/:serviceType
     * Backend uses serviceType (e.g. "VIDEO_CALL") as the natural key.
     */
    updateService: (userId: string, serviceType: string, data: UpdateDoctorServicePayload) =>
        unwrap<DoctorService>(api.patch(`/doctors/${userId}/services/${serviceType}`, data)),

    /** DELETE /doctors/:userId/services/:serviceType */
    deleteService: (userId: string, serviceType: string) =>
        api.delete(`/doctors/${userId}/services/${serviceType}`),

    // ── Public read (patient booking) ─────────────────────────────────────────

    /** GET /doctors  — public directory of active doctors */
    listDoctorsPublic: () =>
        unwrap<DoctorDirectoryItem[]>(api.get("/doctors")),

    /** GET /doctors/:doctorId/services  — public view */
    listServicesPublic: (doctorId: string) =>
        unwrap<DoctorService[]>(api.get(`/doctors/${doctorId}/services`)),
};
