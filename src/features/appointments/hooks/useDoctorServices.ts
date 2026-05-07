/**
 * useDoctorServices — fetches the active services for a given doctor.
 * Used in the booking flow to populate the service picker.
 */

import { useQuery } from "@tanstack/react-query";
import { doctorsApi } from "@/api/doctors";

export const doctorServiceKeys = {
    all: ["doctorServices"] as const,
    list: (doctorId: string) => [...doctorServiceKeys.all, doctorId] as const,
};

export function useDoctorServices(doctorId: string | null | undefined) {
    return useQuery({
        queryKey: doctorServiceKeys.list(doctorId ?? ""),
        queryFn: () => doctorsApi.listServicesPublic(doctorId!),
        enabled: Boolean(doctorId),
        staleTime: 60_000,
        select: (services) => services.filter((s) => s.isActive),
    });
}
