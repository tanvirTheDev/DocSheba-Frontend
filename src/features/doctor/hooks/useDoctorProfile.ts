/**
 * useDoctorProfile       — public profile by userId (patient-facing)
 * useMyDoctorProfile     — authenticated doctor's own full profile
 * useUpdateDoctorProfile — PATCH own profile
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { doctorsApi, type UpsertDoctorProfilePayload } from "@/api/doctors";

export const doctorProfileKeys = {
    my: ["doctorProfile", "me"] as const,
    detail: (userId: string) => ["doctorProfile", userId] as const,
};

/** Authenticated doctor fetching own profile — uses GET /doctor/profile */
export function useMyDoctorProfile() {
    return useQuery({
        queryKey: doctorProfileKeys.my,
        queryFn: () => doctorsApi.getMyProfile(),
        staleTime: 60_000,
    });
}

/** Public profile by userId — patient-facing */
export function useDoctorProfile(userId: string | null | undefined) {
    return useQuery({
        queryKey: doctorProfileKeys.detail(userId ?? ""),
        queryFn: () => doctorsApi.getProfile(userId!),
        enabled: Boolean(userId),
        staleTime: 60_000,
    });
}

export function useUpdateDoctorProfile() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (data: UpsertDoctorProfilePayload) =>
            doctorsApi.updateProfile(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: doctorProfileKeys.my });
        },
    });
}
