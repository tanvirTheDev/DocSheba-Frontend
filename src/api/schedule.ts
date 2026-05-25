/**
 * Schedule API client.
 *
 * Backend mounts both public + authed handlers on /doctors/:doctorId/schedule.
 * The authed GET/PUT/DELETE key off :doctorId (the doctor's userId) and the
 * public GET shadows the authed one, so we always pass the real userId.
 *   GET/PUT /doctors/:userId/schedule
 *   DELETE  /doctors/:userId/schedule/hours/:hourId
 *   DELETE  /doctors/:userId/schedule/slots/:slotId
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
    /** GET /doctors/:userId/schedule — own schedule */
    getMySchedule: (userId: string) =>
        unwrap<ConsultationHour[]>(api.get(`/doctors/${userId}/schedule`)),

    /** GET /doctors/:doctorId/schedule — public view */
    getPublicSchedule: (doctorId: string) =>
        unwrap<ConsultationHour[]>(api.get(`/doctors/${doctorId}/schedule`)),

    /** PUT /doctors/:userId/schedule — replaces submitted days */
    upsertSchedule: (userId: string, payload: UpsertSchedulePayload) =>
        unwrap<ConsultationHour[]>(api.put(`/doctors/${userId}/schedule`, payload)),

    /** DELETE /doctors/:userId/schedule/hours/:hourId — removes a day + cascades slots */
    deleteHour: (userId: string, hourId: string) =>
        api.delete(`/doctors/${userId}/schedule/hours/${hourId}`),

    /** DELETE /doctors/:userId/schedule/slots/:slotId — removes a single slot */
    deleteSlot: (userId: string, slotId: string) =>
        api.delete(`/doctors/${userId}/schedule/slots/${slotId}`),
};
