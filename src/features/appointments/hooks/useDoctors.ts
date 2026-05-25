/**
 * useDoctors — fetch all active DOCTOR-role users for the patient booking picker.
 */

import { useQuery } from "@tanstack/react-query";
import { doctorsApi } from "@/api/doctors";

export function useDoctors() {
    return useQuery({
        queryKey: ["doctors", "active"],
        // Public directory — patients cannot hit the admin-only GET /users.
        queryFn: async () => ({ users: await doctorsApi.listDoctorsPublic() }),
        staleTime: 300_000, // 5 min — doctor list rarely changes mid-session
    });
}
