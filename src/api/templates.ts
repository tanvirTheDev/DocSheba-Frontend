/**
 * Templates API client — Phase 7.
 * Four template kinds, each with own CRUD endpoints.
 */

import { api, unwrap } from "@/api/client";
import type {
    AdviceTemplate,
    DrugTemplate,
    TreatmentTemplate,
    PrescriptionTemplate,
} from "@/types/api";

const BASE = "/templates";

// ── Advice ────────────────────────────────────────────────────────────────────

export interface AdviceTemplatePayload {
    templateName: string;
    adviceText: string;
    isShared?: boolean;
}

// ── Drug template item (used in create/update payload) ────────────────────────

export interface DrugTemplateItemPayload {
    drugId?: string | null;
    customBrand?: string | null;
    dose?: string | null;
    instruction?: string | null;
    mealTime?: string | null;
    duration?: string | null;
    sortOrder?: number;
}

export interface DrugTemplatePayload {
    templateName: string;
    isShared?: boolean;
    items: DrugTemplateItemPayload[];
}

// ── Treatment ─────────────────────────────────────────────────────────────────

export interface TreatmentTemplatePayload {
    templateName: string;
    treatmentNotes: string;
    isShared?: boolean;
}

// ── Prescription template item ────────────────────────────────────────────────

export interface PrescriptionTemplateItemPayload {
    drugId?: string | null;
    customBrand?: string | null;
    diagnosisText?: string | null;
    adviceText?: string | null;
    dose?: string | null;
    instruction?: string | null;
    mealTime?: string | null;
    duration?: string | null;
    sortOrder?: number;
}

export interface PrescriptionTemplatePayload {
    templateName: string;
    isShared?: boolean;
    items?: PrescriptionTemplateItemPayload[];
}

// ── API client ────────────────────────────────────────────────────────────────

export const templatesApi = {
    // Advice
    listAdvice: () => unwrap<AdviceTemplate[]>(api.get(`${BASE}/advice`)),
    getAdvice: (id: string) => unwrap<AdviceTemplate>(api.get(`${BASE}/advice/${id}`)),
    createAdvice: (data: AdviceTemplatePayload) =>
        unwrap<AdviceTemplate>(api.post(`${BASE}/advice`, data)),
    updateAdvice: (id: string, data: Partial<AdviceTemplatePayload>) =>
        unwrap<AdviceTemplate>(api.patch(`${BASE}/advice/${id}`, data)),
    deleteAdvice: (id: string) => api.delete(`${BASE}/advice/${id}`),

    // Drug templates (note: backend route is /templates/drugs)
    listDrug: () => unwrap<DrugTemplate[]>(api.get(`${BASE}/drugs`)),
    getDrug: (id: string) => unwrap<DrugTemplate>(api.get(`${BASE}/drugs/${id}`)),
    createDrug: (data: DrugTemplatePayload) =>
        unwrap<DrugTemplate>(api.post(`${BASE}/drugs`, data)),
    updateDrug: (id: string, data: Partial<DrugTemplatePayload>) =>
        unwrap<DrugTemplate>(api.patch(`${BASE}/drugs/${id}`, data)),
    deleteDrug: (id: string) => api.delete(`${BASE}/drugs/${id}`),

    // Treatment
    listTreatment: () => unwrap<TreatmentTemplate[]>(api.get(`${BASE}/treatments`)),
    getTreatment: (id: string) =>
        unwrap<TreatmentTemplate>(api.get(`${BASE}/treatments/${id}`)),
    createTreatment: (data: TreatmentTemplatePayload) =>
        unwrap<TreatmentTemplate>(api.post(`${BASE}/treatments`, data)),
    updateTreatment: (id: string, data: Partial<TreatmentTemplatePayload>) =>
        unwrap<TreatmentTemplate>(api.patch(`${BASE}/treatments/${id}`, data)),
    deleteTreatment: (id: string) => api.delete(`${BASE}/treatments/${id}`),

    // Prescription
    listPrescription: () =>
        unwrap<PrescriptionTemplate[]>(api.get(`${BASE}/prescriptions`)),
    getPrescription: (id: string) =>
        unwrap<PrescriptionTemplate>(api.get(`${BASE}/prescriptions/${id}`)),
    createPrescription: (data: PrescriptionTemplatePayload) =>
        unwrap<PrescriptionTemplate>(api.post(`${BASE}/prescriptions`, data)),
    updatePrescription: (id: string, data: Partial<PrescriptionTemplatePayload>) =>
        unwrap<PrescriptionTemplate>(api.patch(`${BASE}/prescriptions/${id}`, data)),
    deletePrescription: (id: string) => api.delete(`${BASE}/prescriptions/${id}`),
};
