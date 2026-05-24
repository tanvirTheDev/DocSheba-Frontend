/**
 * Templates hooks — one section per template kind.
 * All lists query the doctor's own + shared.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    templatesApi,
    type AdviceTemplatePayload,
    type DrugTemplatePayload,
    type TreatmentTemplatePayload,
    type PrescriptionTemplatePayload,
} from "@/api/templates";

const keys = {
    advice: ["templates", "advice"] as const,
    drug: ["templates", "drug"] as const,
    treatment: ["templates", "treatment"] as const,
    prescription: ["templates", "prescription"] as const,
};

// ── Advice ────────────────────────────────────────────────────────────────────

export function useAdviceTemplates() {
    return useQuery({ queryKey: keys.advice, queryFn: templatesApi.listAdvice });
}

export function useAdviceTemplateMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: keys.advice });
    return {
        create: useMutation({
            mutationFn: (data: AdviceTemplatePayload) => templatesApi.createAdvice(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<AdviceTemplatePayload> }) =>
                templatesApi.updateAdvice(id, data),
            onSuccess: invalidate,
        }),
        remove: useMutation({
            mutationFn: (id: string) => templatesApi.deleteAdvice(id),
            onSuccess: invalidate,
        }),
    };
}

// ── Drug ──────────────────────────────────────────────────────────────────────

export function useDrugTemplates() {
    return useQuery({ queryKey: keys.drug, queryFn: templatesApi.listDrug });
}

export function useDrugTemplateMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: keys.drug });
    return {
        create: useMutation({
            mutationFn: (data: DrugTemplatePayload) => templatesApi.createDrug(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<DrugTemplatePayload> }) =>
                templatesApi.updateDrug(id, data),
            onSuccess: invalidate,
        }),
        remove: useMutation({
            mutationFn: (id: string) => templatesApi.deleteDrug(id),
            onSuccess: invalidate,
        }),
    };
}

// ── Treatment ─────────────────────────────────────────────────────────────────

export function useTreatmentTemplates() {
    return useQuery({ queryKey: keys.treatment, queryFn: templatesApi.listTreatment });
}

export function useTreatmentTemplateMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: keys.treatment });
    return {
        create: useMutation({
            mutationFn: (data: TreatmentTemplatePayload) => templatesApi.createTreatment(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<TreatmentTemplatePayload> }) =>
                templatesApi.updateTreatment(id, data),
            onSuccess: invalidate,
        }),
        remove: useMutation({
            mutationFn: (id: string) => templatesApi.deleteTreatment(id),
            onSuccess: invalidate,
        }),
    };
}

// ── Prescription ──────────────────────────────────────────────────────────────

export function usePrescriptionTemplates() {
    return useQuery({ queryKey: keys.prescription, queryFn: templatesApi.listPrescription });
}

export function usePrescriptionTemplateMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: keys.prescription });
    return {
        create: useMutation({
            mutationFn: (data: PrescriptionTemplatePayload) =>
                templatesApi.createPrescription(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({
                id,
                data,
            }: { id: string; data: Partial<PrescriptionTemplatePayload> }) =>
                templatesApi.updatePrescription(id, data),
            onSuccess: invalidate,
        }),
        remove: useMutation({
            mutationFn: (id: string) => templatesApi.deletePrescription(id),
            onSuccess: invalidate,
        }),
    };
}
