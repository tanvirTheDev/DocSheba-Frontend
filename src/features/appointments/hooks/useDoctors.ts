/**
 * useDoctors — fetch all active DOCTOR-role users for the patient booking picker.
 */

import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/api/users";

export function useDoctors() {
    return useQuery({
        queryKey: ["doctors", "active"],
        queryFn: () =>
            usersApi.list({ role: "DOCTOR", status: "ACTIVE", limit: 100 }),
        staleTime: 300_000, // 5 min — doctor list rarely changes mid-session
    });
}
