/**
 * Appointment API client.
 * Endpoints: GET /, POST /, GET /:id, DELETE /:id (cancel)
 */

import { api, unwrap } from "@/api/client";
import type {
    Appointment,
    AppointmentListResponse,
    ApiMeta,
} from "@/types/api";
import type { AppointmentStatus, ServiceType } from "@/types/enums";

// ─── Query params ─────────────────────────────────────────────────────────────

export interface ListAppointmentsParams {
    page?: number;
    limit?: number;
    status?: AppointmentStatus;
    serviceType?: ServiceType;
    /** YYYY-MM-DD */
    date?: string;
    doctorId?: string;
    patientId?: string;
}

// ─── Update payload ───────────────────────────────────────────────────────────

export interface UpdateAppointmentPayload {
    status?: AppointmentStatus;
    appointmentDate?: string;
    location?: string | null;
    chiefComplaint?: string | null;
    notes?: string | null;
    paymentMethod?: string;
    paymentStatus?: boolean;
}

// ─── Create payload ───────────────────────────────────────────────────────────

export interface CreateAppointmentPayload {
    patientId: string;
    doctorId: string;
    serviceId?: string;
    serviceType: ServiceType;
    fee: number;
    paymentMethod: string;
    appointmentDate: string; // ISO datetime string
    chiefComplaint?: string | null;
    location?: string | null;
    notes?: string | null;
    referralAgentId?: string | null;
    isFollowUp?: boolean;
    previousApptId?: string | null;
}

// ─── Client ───────────────────────────────────────────────────────────────────

export const appointmentsApi = {
    /**
     * GET /appointments
     * Backend envelope: { data: Appointment[], meta: ApiMeta }
     * The `meta` field is a sibling of `data` in the envelope, not nested inside it,
     * so we cannot use the standard `unwrap()` helper here.
     */
    list: async (params?: ListAppointmentsParams): Promise<AppointmentListResponse> => {
        const res = await api.get<{
            data: Appointment[];
            meta: ApiMeta;
            success: boolean;
        }>("/appointments", { params });
        return {
            appointments: res.data.data,
            meta: res.data.meta,
        };
    },

    /** GET /appointments/:id */
    getById: (id: string) =>
        unwrap<Appointment>(api.get(`/appointments/${id}`)),

    /** POST /appointments */
    create: (data: CreateAppointmentPayload) =>
        unwrap<Appointment>(api.post("/appointments", data)),

    /** PATCH /appointments/:id */
    update: (id: string, data: UpdateAppointmentPayload) =>
        unwrap<Appointment>(api.patch(`/appointments/${id}`, data)),

    /** DELETE /appointments/:id — soft cancel */
    cancel: (id: string) =>
        unwrap<Appointment>(api.delete(`/appointments/${id}`)),

    /** POST /appointments/:id/call/start — moves to IN_PROGRESS, generates callRoomId */
    startCall: (id: string) =>
        unwrap<Appointment>(api.post(`/appointments/${id}/call/start`)),

    /** POST /appointments/:id/call/end — moves to COMPLETED, records duration */
    endCall: (id: string) =>
        unwrap<Appointment>(api.post(`/appointments/${id}/call/end`)),
};
