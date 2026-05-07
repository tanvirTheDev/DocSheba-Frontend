/**
 * useDoctorProfile + useUpdateDoctorProfile
 * Keyed by userId (the doctor's User.id — same as auth store user.id).
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { doctorsApi, type UpsertDoctorProfilePayload } from "@/api/doctors";

export const doctorProfileKeys = {
    detail: (userId: string) => ["doctorProfile", userId] as const,
};

export function useDoctorProfile(userId: string | null | undefined) {
    return useQuery({
        queryKey: doctorProfileKeys.detail(userId ?? ""),
        queryFn: () => doctorsApi.getProfile(userId!),
        enabled: Boolean(userId),
        staleTime: 60_000,
    });
}

export function useUpdateDoctorProfile(userId: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (data: UpsertDoctorProfilePayload) =>
            doctorsApi.updateProfile(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: doctorProfileKeys.detail(userId) });
        },
    });
}
