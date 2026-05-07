/**
 * Prescription API client.
 * Phase 4: read-only summary list for patients.
 * Phase 6: full builder (create/update/print + all sub-sections).
 */

import { api, unwrap } from "@/api/client";
import type { PrescriptionSummary, ApiMeta } from "@/types/api";

export interface PrescriptionListResponse {
    prescriptions: PrescriptionSummary[];
    meta: ApiMeta;
}

export interface ListPrescriptionsParams {
    page?: number;
    limit?: number;
    appointmentId?: string;
}

export const prescriptionsApi = {
    /** GET /prescriptions/:id — full prescription (patient reads their own) */
    getById: (id: string) =>
        unwrap<PrescriptionSummary>(api.get(`/prescriptions/${id}`)),
};
