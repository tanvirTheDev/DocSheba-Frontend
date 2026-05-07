/**
 * Patient API client.
 * Endpoints: GET/PUT /:userId/profile
 */

import { api, unwrap } from "@/api/client";
import type { PatientProfile } from "@/types/api";

export interface UpsertPatientProfilePayload {
    dateOfBirth?: string | null;
    sex?: "MALE" | "FEMALE" | "OTHER" | null;
    bloodGroup?: string | null;
    address?: string | null;
    weightKg?: number | null;
    heightCm?: number | null;
}

export const patientsApi = {
    /** GET /patients/:userId/profile */
    getProfile: (userId: string) =>
        unwrap<PatientProfile>(api.get(`/patients/${userId}/profile`)),

    /** PUT /patients/:userId/profile */
    upsertProfile: (userId: string, data: UpsertPatientProfilePayload) =>
        unwrap<PatientProfile>(api.put(`/patients/${userId}/profile`, data)),
};
