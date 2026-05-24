/**
 * SaaS Plans API client — Phase 9.
 * NOTE: backend saas-plan controllers return BARE payloads (no {success,data}
 * envelope), so we read res.data directly instead of using unwrap().
 */

import { api } from "@/api/client";
import type { SaasPlan, PlanFeatures } from "@/types/api";
import type { PlanTier } from "@/types/enums";

export interface SaasPlanPayload {
    name: string;
    tier: PlanTier;
    monthlyPrice: number;
    yearlyPrice: number;
    maxDoctors: number;
    maxPatients: number;
    maxStorageGb: number;
    maxAppointments: number;
    features: PlanFeatures;
    isActive?: boolean;
}

export const saasPlansApi = {
    /** GET /saas/plans — bare array */
    list: async (): Promise<SaasPlan[]> => {
        const res = await api.get<SaasPlan[]>("/saas/plans");
        return res.data;
    },

    /** GET /saas/plans/:id — bare plan */
    getById: async (id: string): Promise<SaasPlan> => {
        const res = await api.get<SaasPlan>(`/saas/plans/${id}`);
        return res.data;
    },

    /** POST /saas/plans — bare created plan */
    create: async (data: SaasPlanPayload): Promise<SaasPlan> => {
        const res = await api.post<SaasPlan>("/saas/plans", data);
        return res.data;
    },

    /** PATCH /saas/plans/:id — bare updated plan */
    update: async (id: string, data: Partial<SaasPlanPayload>): Promise<SaasPlan> => {
        const res = await api.patch<SaasPlan>(`/saas/plans/${id}`, data);
        return res.data;
    },

    /** DELETE /saas/plans/:id — soft deactivate */
    deactivate: (id: string) => api.delete(`/saas/plans/${id}`),
};
