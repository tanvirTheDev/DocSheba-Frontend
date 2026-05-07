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
import type { DoctorProfile, DoctorService } from "@/types/api";
import type { ServiceType } from "@/types/enums";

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

    /** GET /doctors/doctor/services  — returns all services including inactive */
    listMyServices: () =>
        unwrap<DoctorService[]>(api.get("/doctors/doctor/services")),

    /** POST /doctors/doctor/services */
    createService: (data: CreateDoctorServicePayload) =>
        unwrap<DoctorService>(api.post("/doctors/doctor/services", data)),

    /**
     * PATCH /doctors/doctor/services/:serviceType
     * Backend uses serviceType (e.g. "VIDEO_CALL") as the natural key.
     */
    updateService: (serviceType: string, data: UpdateDoctorServicePayload) =>
        unwrap<DoctorService>(api.patch(`/doctors/doctor/services/${serviceType}`, data)),

    /**
     * DELETE /doctors/doctor/services/:serviceType
     */
    deleteService: (serviceType: string) =>
        api.delete(`/doctors/doctor/services/${serviceType}`),

    // ── Services — public read (patient booking) ──────────────────────────────

    /** GET /doctors/doctors/:doctorId/services  — public, active services only */
    listServicesPublic: (doctorId: string) =>
        unwrap<DoctorService[]>(api.get(`/doctors/doctors/${doctorId}/services`)),
};
