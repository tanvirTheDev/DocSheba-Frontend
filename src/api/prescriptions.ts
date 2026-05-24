/**
 * Prescription API client — Phase 6.
 * All sub-section endpoints are prefixed by /prescriptions/:prescriptionId/…
 */

import { api, unwrap } from "@/api/client";
import type {
    Prescription,
    PrescriptionSummary,
    PxChiefComplaint,
    PxHistory,
    PxExamination,
    PxDiagnosis,
    PxInvestigation,
    PxRxItem,
    PxAdvice,
    PxReportEntry,
    PxBmiRecord,
    PxDrugHistory,
    PxPlan,
    PxNote,
    ApiMeta,
} from "@/types/api";
import type { PrescriptionStatus, DurationUnit } from "@/types/enums";

// ── Root ─────────────────────────────────────────────────────────────────────

export interface CreatePrescriptionPayload {
    appointmentId: string;
    headerTemplate?: string | null;
    clinicalNotes?: string | null;
}

export interface UpdatePrescriptionPayload {
    status?: PrescriptionStatus;
    headerTemplate?: string | null;
    clinicalNotes?: string | null;
}

export interface PrescriptionListResponse {
    prescriptions: PrescriptionSummary[];
    meta: ApiMeta;
}

// ── Section payloads ──────────────────────────────────────────────────────────

export interface AddChiefComplaintPayload {
    complaint: string;
    duration?: string | null;
    durationUnit?: DurationUnit | null;
    sortOrder?: number;
}

export type HistoryPayload = Partial<{
    htn: boolean; dm: boolean; copd: boolean; ihd: boolean;
    ckd: boolean; cld: boolean; tobaccoChewing: boolean; smoking: boolean;
    cvd: boolean; asthma: boolean; malignancy: boolean; allergy: boolean;
    psychiatricDisorder: boolean; drugAbuse: boolean; depression: boolean;
    otherNotes: string | null;
}>;

export interface AddExaminationPayload {
    parameter: string;
    value?: string | null;
    unit?: string | null;
    sortOrder?: number;
}

export interface AddDiagnosisPayload {
    diagnosisText: string;
    sortOrder?: number;
}

export interface AddInvestigationPayload {
    investigationName: string;
    sortOrder?: number;
}

export interface AddRxItemPayload {
    drugId?: string | null;
    customBrand?: string | null;
    itemNo: number;
    dose?: string | null;
    instruction?: string | null;
    mealTime?: string | null;
    duration?: string | null;
    sortOrder?: number;
}

export interface AddAdvicePayload {
    adviceText?: string | null;
    nextVisitDate?: string | null;
    fee?: number | null;
    visitNo?: number | null;
    doctorContact?: string | null;
    emergencyContact?: string | null;
    sortOrder?: number;
}

export interface AddReportEntryPayload {
    reportName: string;
    reportDate?: string | null;
    resultValue?: string | null;
    unit?: string | null;
}

export interface BmiRecordPayload {
    weightKg?: number | null;
    heightFeet?: number | null;
    heightInches?: number | null;
    insulin?: number | null;
    qScore?: number | null;
    wwi?: number | null;
    bild?: number | null;
}

export interface AddDrugHistoryPayload {
    drugName: string;
    details?: string | null;
    sortOrder?: number;
}

export interface AddPlanPayload {
    planText: string;
    sortOrder?: number;
}

export interface AddNotePayload {
    noteText: string;
    sortOrder?: number;
}

// ── API client ────────────────────────────────────────────────────────────────

const BASE = "/prescriptions";

export const prescriptionsApi = {
    // ── Root ──────────────────────────────────────────────────────────────────

    /** POST /prescriptions — create DRAFT for an appointment */
    create: (data: CreatePrescriptionPayload) =>
        unwrap<Prescription>(api.post(BASE, data)),

    /** GET /prescriptions/:id — full prescription with all sub-sections */
    getById: (id: string) =>
        unwrap<Prescription>(api.get(`${BASE}/${id}`)),

    /** PATCH /prescriptions/:id — update metadata or promote status */
    update: (id: string, data: UpdatePrescriptionPayload) =>
        unwrap<Prescription>(api.patch(`${BASE}/${id}`, data)),

    /** POST /prescriptions/:id/print — mark PRINTED, return print-ready data */
    print: (id: string) =>
        unwrap<Prescription>(api.post(`${BASE}/${id}/print`)),

    // ── Chief Complaints ──────────────────────────────────────────────────────

    listChiefComplaints: (pxId: string) =>
        unwrap<PxChiefComplaint[]>(api.get(`${BASE}/${pxId}/chief-complaints`)),
    addChiefComplaint: (pxId: string, data: AddChiefComplaintPayload) =>
        unwrap<PxChiefComplaint>(api.post(`${BASE}/${pxId}/chief-complaints`, data)),
    updateChiefComplaint: (pxId: string, id: string, data: Partial<AddChiefComplaintPayload>) =>
        unwrap<PxChiefComplaint>(api.patch(`${BASE}/${pxId}/chief-complaints/${id}`, data)),
    deleteChiefComplaint: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/chief-complaints/${id}`),

    // ── History (upsert) ──────────────────────────────────────────────────────

    getHistory: (pxId: string) =>
        unwrap<PxHistory>(api.get(`${BASE}/${pxId}/history`)),
    upsertHistory: (pxId: string, data: HistoryPayload) =>
        unwrap<PxHistory>(api.put(`${BASE}/${pxId}/history`, data)),

    // ── Examinations ──────────────────────────────────────────────────────────

    listExaminations: (pxId: string) =>
        unwrap<PxExamination[]>(api.get(`${BASE}/${pxId}/examinations`)),
    addExamination: (pxId: string, data: AddExaminationPayload) =>
        unwrap<PxExamination>(api.post(`${BASE}/${pxId}/examinations`, data)),
    updateExamination: (pxId: string, id: string, data: Partial<AddExaminationPayload>) =>
        unwrap<PxExamination>(api.patch(`${BASE}/${pxId}/examinations/${id}`, data)),
    deleteExamination: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/examinations/${id}`),

    // ── Diagnoses ─────────────────────────────────────────────────────────────

    listDiagnoses: (pxId: string) =>
        unwrap<PxDiagnosis[]>(api.get(`${BASE}/${pxId}/diagnoses`)),
    addDiagnosis: (pxId: string, data: AddDiagnosisPayload) =>
        unwrap<PxDiagnosis>(api.post(`${BASE}/${pxId}/diagnoses`, data)),
    updateDiagnosis: (pxId: string, id: string, data: Partial<AddDiagnosisPayload>) =>
        unwrap<PxDiagnosis>(api.patch(`${BASE}/${pxId}/diagnoses/${id}`, data)),
    deleteDiagnosis: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/diagnoses/${id}`),

    // ── Investigations ────────────────────────────────────────────────────────

    listInvestigations: (pxId: string) =>
        unwrap<PxInvestigation[]>(api.get(`${BASE}/${pxId}/investigations`)),
    addInvestigation: (pxId: string, data: AddInvestigationPayload) =>
        unwrap<PxInvestigation>(api.post(`${BASE}/${pxId}/investigations`, data)),
    updateInvestigation: (pxId: string, id: string, data: Partial<AddInvestigationPayload>) =>
        unwrap<PxInvestigation>(api.patch(`${BASE}/${pxId}/investigations/${id}`, data)),
    deleteInvestigation: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/investigations/${id}`),

    // ── Rx Items ──────────────────────────────────────────────────────────────

    listRxItems: (pxId: string) =>
        unwrap<PxRxItem[]>(api.get(`${BASE}/${pxId}/rx`)),
    addRxItem: (pxId: string, data: AddRxItemPayload) =>
        unwrap<PxRxItem>(api.post(`${BASE}/${pxId}/rx`, data)),
    updateRxItem: (pxId: string, id: string, data: Partial<AddRxItemPayload>) =>
        unwrap<PxRxItem>(api.patch(`${BASE}/${pxId}/rx/${id}`, data)),
    deleteRxItem: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/rx/${id}`),

    // ── Advice ────────────────────────────────────────────────────────────────

    listAdvice: (pxId: string) =>
        unwrap<PxAdvice[]>(api.get(`${BASE}/${pxId}/advice`)),
    addAdvice: (pxId: string, data: AddAdvicePayload) =>
        unwrap<PxAdvice>(api.post(`${BASE}/${pxId}/advice`, data)),
    updateAdvice: (pxId: string, id: string, data: Partial<AddAdvicePayload>) =>
        unwrap<PxAdvice>(api.patch(`${BASE}/${pxId}/advice/${id}`, data)),
    deleteAdvice: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/advice/${id}`),

    // ── Reports ───────────────────────────────────────────────────────────────

    listReports: (pxId: string) =>
        unwrap<PxReportEntry[]>(api.get(`${BASE}/${pxId}/reports`)),
    addReport: (pxId: string, data: AddReportEntryPayload) =>
        unwrap<PxReportEntry>(api.post(`${BASE}/${pxId}/reports`, data)),
    updateReport: (pxId: string, id: string, data: Partial<AddReportEntryPayload>) =>
        unwrap<PxReportEntry>(api.patch(`${BASE}/${pxId}/reports/${id}`, data)),
    deleteReport: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/reports/${id}`),

    // ── BMI (upsert) ──────────────────────────────────────────────────────────

    getBmi: (pxId: string) =>
        unwrap<PxBmiRecord>(api.get(`${BASE}/${pxId}/bmi`)),
    upsertBmi: (pxId: string, data: BmiRecordPayload) =>
        unwrap<PxBmiRecord>(api.put(`${BASE}/${pxId}/bmi`, data)),

    // ── Drug History ──────────────────────────────────────────────────────────

    listDrugHistory: (pxId: string) =>
        unwrap<PxDrugHistory[]>(api.get(`${BASE}/${pxId}/drug-history`)),
    addDrugHistory: (pxId: string, data: AddDrugHistoryPayload) =>
        unwrap<PxDrugHistory>(api.post(`${BASE}/${pxId}/drug-history`, data)),
    updateDrugHistory: (pxId: string, id: string, data: Partial<AddDrugHistoryPayload>) =>
        unwrap<PxDrugHistory>(api.patch(`${BASE}/${pxId}/drug-history/${id}`, data)),
    deleteDrugHistory: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/drug-history/${id}`),

    // ── Plans ─────────────────────────────────────────────────────────────────

    listPlans: (pxId: string) =>
        unwrap<PxPlan[]>(api.get(`${BASE}/${pxId}/plans`)),
    addPlan: (pxId: string, data: AddPlanPayload) =>
        unwrap<PxPlan>(api.post(`${BASE}/${pxId}/plans`, data)),
    updatePlan: (pxId: string, id: string, data: Partial<AddPlanPayload>) =>
        unwrap<PxPlan>(api.patch(`${BASE}/${pxId}/plans/${id}`, data)),
    deletePlan: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/plans/${id}`),

    // ── Notes ─────────────────────────────────────────────────────────────────

    listNotes: (pxId: string) =>
        unwrap<PxNote[]>(api.get(`${BASE}/${pxId}/notes`)),
    addNote: (pxId: string, data: AddNotePayload) =>
        unwrap<PxNote>(api.post(`${BASE}/${pxId}/notes`, data)),
    updateNote: (pxId: string, id: string, data: Partial<AddNotePayload>) =>
        unwrap<PxNote>(api.patch(`${BASE}/${pxId}/notes/${id}`, data)),
    deleteNote: (pxId: string, id: string) =>
        api.delete(`${BASE}/${pxId}/notes/${id}`),
};
