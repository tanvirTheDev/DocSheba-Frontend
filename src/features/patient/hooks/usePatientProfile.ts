/**
 * usePatientProfile + useUpsertPatientProfile
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { patientsApi, type UpsertPatientProfilePayload } from "@/api/patients";

export const patientProfileKeys = {
    detail: (userId: string) => ["patientProfile", userId] as const,
};

export function usePatientProfile(userId: string | null | undefined) {
    return useQuery({
        queryKey: patientProfileKeys.detail(userId ?? ""),
        queryFn: () => patientsApi.getProfile(userId!),
        enabled: Boolean(userId),
        staleTime: 60_000,
    });
}

export function useUpsertPatientProfile(userId: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (data: UpsertPatientProfilePayload) =>
            patientsApi.upsertProfile(userId, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: patientProfileKeys.detail(userId) });
        },
    });
}
