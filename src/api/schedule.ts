/**
 * Schedule API client.
 *
 * Endpoints (all under /api/v1, prefixed by /doctors because doctorRoutes
 * is mounted at /doctors in the main router):
 *   GET    /doctors/doctor/schedule                    — own schedule (DOCTOR auth)
 *   PUT    /doctors/doctor/schedule                    — upsert days  (DOCTOR auth)
 *   DELETE /doctors/doctor/schedule/hours/:hourId      — remove a day block (DOCTOR auth)
 *   DELETE /doctors/doctor/schedule/slots/:slotId      — remove one slot (DOCTOR auth)
 *   GET    /doctors/doctors/:doctorId/schedule         — public view (no auth)
 */

import { api, unwrap } from "@/api/client";
import type { ConsultationHour } from "@/types/api";

// ─── Payload types ─────────────────────────────────────────────────────────────

export interface ConsultationSlotPayload {
    label?: string;
    startTime: string;   // "HH:MM" 24-hour
    endTime: string;     // "HH:MM" 24-hour
    serviceType: string; // ServiceType enum value
    maxPatients?: number;
}

export interface ConsultationHourPayload {
    dayOfWeek: number;  // 0 = Sun … 6 = Sat
    isOpen: boolean;
    slots: ConsultationSlotPayload[];
}

export interface UpsertSchedulePayload {
    schedule: ConsultationHourPayload[];
}

// ─── Client ────────────────────────────────────────────────────────────────────

export const scheduleApi = {
    /** GET /doctors/doctor/schedule — DOCTOR auth required */
    getMySchedule: () =>
        unwrap<ConsultationHour[]>(api.get("/doctors/doctor/schedule")),

    /** GET /doctors/doctors/:doctorId/schedule — public, no auth */
    getPublicSchedule: (doctorId: string) =>
        unwrap<ConsultationHour[]>(api.get(`/doctors/doctors/${doctorId}/schedule`)),

    /** PUT /doctors/doctor/schedule — replaces submitted days */
    upsertSchedule: (payload: UpsertSchedulePayload) =>
        unwrap<ConsultationHour[]>(api.put("/doctors/doctor/schedule", payload)),

    /** DELETE /doctors/doctor/schedule/hours/:hourId — removes a day + cascades slots */
    deleteHour: (hourId: string) =>
        api.delete(`/doctors/doctor/schedule/hours/${hourId}`),

    /** DELETE /doctors/doctor/schedule/slots/:slotId — removes a single slot */
    deleteSlot: (slotId: string) =>
        api.delete(`/doctors/doctor/schedule/slots/${slotId}`),
};
