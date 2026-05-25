/**
 * Hooks for doctor-side service management (all services, including inactive).
 * Backend service routes are keyed by the doctor's userId in the URL, so we
 * pull it from the auth store and pass it through.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    doctorsApi,
    type CreateDoctorServicePayload,
    type UpdateDoctorServicePayload,
} from "@/api/doctors";
import { useAuthStore } from "@/auth/store";

export const doctorServiceKeys = {
    myList: (userId: string) => ["doctorServices", "mine", userId] as const,
    publicList: (doctorId: string) => ["doctorServices", "public", doctorId] as const,
};

/** All services for the authenticated doctor (active + inactive). */
export function useDoctorAllServices() {
    const userId = useAuthStore((s) => s.user?.id);
    return useQuery({
        queryKey: doctorServiceKeys.myList(userId ?? ""),
        queryFn: () => doctorsApi.listMyServices(userId!),
        enabled: !!userId,
        staleTime: 60_000,
    });
}

export function useCreateService() {
    const qc = useQueryClient();
    const userId = useAuthStore((s) => s.user?.id);

    return useMutation({
        mutationFn: (data: CreateDoctorServicePayload) =>
            doctorsApi.createService(userId!, data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ["doctorServices", "mine"] });
        },
    });
}

export function useUpdateService() {
    const qc = useQueryClient();
    const userId = useAuthStore((s) => s.user?.id);

    return useMutation({
        mutationFn: ({
            serviceType,
            data,
        }: {
            serviceType: string;
            data: UpdateDoctorServicePayload;
        }) => doctorsApi.updateService(userId!, serviceType, data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ["doctorServices", "mine"] });
        },
    });
}

export function useDeleteService() {
    const qc = useQueryClient();
    const userId = useAuthStore((s) => s.user?.id);

    return useMutation({
        mutationFn: (serviceType: string) =>
            doctorsApi.deleteService(userId!, serviceType),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ["doctorServices", "mine"] });
        },
    });
}
