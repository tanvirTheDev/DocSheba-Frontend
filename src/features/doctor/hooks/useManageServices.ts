/**
 * Hooks for doctor-side service management (all services, including inactive).
 * Separate from the patient-side useDoctorServices which uses the public endpoint.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    doctorsApi,
    type CreateDoctorServicePayload,
    type UpdateDoctorServicePayload,
} from "@/api/doctors";

export const doctorServiceKeys = {
    myList: () => ["doctorServices", "mine"] as const,
    publicList: (doctorId: string) => ["doctorServices", "public", doctorId] as const,
};

/** All services for the authenticated doctor (active + inactive). */
export function useDoctorAllServices() {
    return useQuery({
        queryKey: doctorServiceKeys.myList(),
        queryFn: doctorsApi.listMyServices,
        staleTime: 60_000,
    });
}

export function useCreateService() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateDoctorServicePayload) =>
            doctorsApi.createService(data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: doctorServiceKeys.myList() });
        },
    });
}

export function useUpdateService() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({
            serviceType,
            data,
        }: {
            serviceType: string;
            data: UpdateDoctorServicePayload;
        }) => doctorsApi.updateService(serviceType, data),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: doctorServiceKeys.myList() });
        },
    });
}

export function useDeleteService() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (serviceType: string) =>
            doctorsApi.deleteService(serviceType),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: doctorServiceKeys.myList() });
        },
    });
}
