/**
 * useAppointments — paginated list of appointments for the current user.
 * Role scoping is handled server-side.
 */

import { useQuery } from "@tanstack/react-query";
import { appointmentsApi, type ListAppointmentsParams } from "@/api/appointments";

export const appointmentKeys = {
    all: ["appointments"] as const,
    lists: () => [...appointmentKeys.all, "list"] as const,
    list: (params: ListAppointmentsParams) =>
        [...appointmentKeys.lists(), params] as const,
    detail: (id: string) => [...appointmentKeys.all, "detail", id] as const,
};

export function useAppointments(params: ListAppointmentsParams = {}) {
    return useQuery({
        queryKey: appointmentKeys.list(params),
        queryFn: () => appointmentsApi.list(params),
        staleTime: 30_000,
    });
}

export function useAppointment(id: string | null | undefined) {
    return useQuery({
        queryKey: appointmentKeys.detail(id ?? ""),
        queryFn: () => appointmentsApi.getById(id!),
        enabled: Boolean(id),
        staleTime: 30_000,
    });
}
