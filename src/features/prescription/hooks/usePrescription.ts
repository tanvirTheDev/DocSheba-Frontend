/**
 * Prescription data hooks.
 *
 * Strategy: single cache entry per prescription ID via GET /prescriptions/:id
 * (which returns the full prescription with all sub-sections embedded).
 * All mutations invalidate this single cache key, keeping the UI consistent.
 */

import { useCallback, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { prescriptionsApi } from "@/api/prescriptions";
import type {
    CreatePrescriptionPayload,
    UpdatePrescriptionPayload,
    HistoryPayload,
    AddRxItemPayload,
    BmiRecordPayload,
} from "@/api/prescriptions";

// ─── Query keys ───────────────────────────────────────────────────────────────

export const prescriptionKeys = {
    detail: (id: string) => ["prescription", id] as const,
};

// ─── Read ─────────────────────────────────────────────────────────────────────

export function usePrescription(id: string | null | undefined) {
    return useQuery({
        queryKey: prescriptionKeys.detail(id ?? ""),
        queryFn: () => prescriptionsApi.getById(id!),
        enabled: Boolean(id),
        staleTime: 30_000,
    });
}

// ─── Root mutations ───────────────────────────────────────────────────────────

export function useCreatePrescription() {
    return useMutation({
        mutationFn: (data: CreatePrescriptionPayload) =>
            prescriptionsApi.create(data),
    });
}

export function useUpdatePrescription(pxId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: UpdatePrescriptionPayload) =>
            prescriptionsApi.update(pxId, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: prescriptionKeys.detail(pxId) });
        },
    });
}

export function usePrintPrescription(pxId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: () => prescriptionsApi.print(pxId),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: prescriptionKeys.detail(pxId) });
        },
    });
}

/** Debounced auto-save for headerTemplate / clinicalNotes */
export function useAutoSavePrescription(pxId: string) {
    const qc = useQueryClient();
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const mutation = useMutation({
        mutationFn: (data: UpdatePrescriptionPayload) =>
            prescriptionsApi.update(pxId, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: prescriptionKeys.detail(pxId) });
        },
    });

    const save = useCallback(
        (data: UpdatePrescriptionPayload) => {
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                mutation.mutate(data);
            }, 1000);
        },
        [mutation],
    );

    return { save, isSaving: mutation.isPending };
}

// ─── Section mutation factory ─────────────────────────────────────────────────

function useSectionMutations<TAdd, TUpdate extends object>(
    pxId: string,
    addFn: (pxId: string, data: TAdd) => Promise<unknown>,
    updateFn: (pxId: string, id: string, data: TUpdate) => Promise<unknown>,
    deleteFn: (pxId: string, id: string) => Promise<unknown>,
) {
    const qc = useQueryClient();
    const invalidate = () =>
        qc.invalidateQueries({ queryKey: prescriptionKeys.detail(pxId) });

    const add = useMutation({
        mutationFn: (data: TAdd) => addFn(pxId, data),
        onSuccess: invalidate,
    });

    const update = useMutation({
        mutationFn: ({ id, data }: { id: string; data: TUpdate }) =>
            updateFn(pxId, id, data),
        onSuccess: invalidate,
    });

    const remove = useMutation({
        mutationFn: (id: string) => deleteFn(pxId, id),
        onSuccess: invalidate,
    });

    return { add, update, remove };
}

// ─── Per-section hooks ────────────────────────────────────────────────────────

export function useChiefComplaintMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addChiefComplaint,
        prescriptionsApi.updateChiefComplaint,
        prescriptionsApi.deleteChiefComplaint,
    );
}

export function useUpsertHistory(pxId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: HistoryPayload) => prescriptionsApi.upsertHistory(pxId, data),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: prescriptionKeys.detail(pxId) }),
    });
}

export function useExaminationMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addExamination,
        prescriptionsApi.updateExamination,
        prescriptionsApi.deleteExamination,
    );
}

export function useDiagnosisMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addDiagnosis,
        prescriptionsApi.updateDiagnosis,
        prescriptionsApi.deleteDiagnosis,
    );
}

export function useInvestigationMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addInvestigation,
        prescriptionsApi.updateInvestigation,
        prescriptionsApi.deleteInvestigation,
    );
}

export function useRxItemMutations(pxId: string) {
    return useSectionMutations<AddRxItemPayload, Partial<AddRxItemPayload>>(
        pxId,
        prescriptionsApi.addRxItem,
        prescriptionsApi.updateRxItem,
        prescriptionsApi.deleteRxItem,
    );
}

export function useAdviceMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addAdvice,
        prescriptionsApi.updateAdvice,
        prescriptionsApi.deleteAdvice,
    );
}

export function useReportMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addReport,
        prescriptionsApi.updateReport,
        prescriptionsApi.deleteReport,
    );
}

export function useUpsertBmi(pxId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: BmiRecordPayload) => prescriptionsApi.upsertBmi(pxId, data),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: prescriptionKeys.detail(pxId) }),
    });
}

export function useDrugHistoryMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addDrugHistory,
        prescriptionsApi.updateDrugHistory,
        prescriptionsApi.deleteDrugHistory,
    );
}

export function usePlanMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addPlan,
        prescriptionsApi.updatePlan,
        prescriptionsApi.deletePlan,
    );
}

export function useNoteMutations(pxId: string) {
    return useSectionMutations(
        pxId,
        prescriptionsApi.addNote,
        prescriptionsApi.updateNote,
        prescriptionsApi.deleteNote,
    );
}
