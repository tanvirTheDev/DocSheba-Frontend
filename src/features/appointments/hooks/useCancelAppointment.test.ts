import { isCancelDisabled } from "./useCancelAppointment";
import type { AppointmentStatus } from "@/types/enums";

describe("isCancelDisabled", () => {
    const shouldBlock: AppointmentStatus[] = ["COMPLETED", "CANCELLED", "IN_PROGRESS"];
    const shouldAllow: AppointmentStatus[] = ["PENDING", "CONFIRMED"];

    it.each(shouldBlock)("blocks cancel for status %s", (status) => {
        expect(isCancelDisabled(status)).toBe(true);
    });

    it.each(shouldAllow)("allows cancel for status %s", (status) => {
        expect(isCancelDisabled(status)).toBe(false);
    });
});
