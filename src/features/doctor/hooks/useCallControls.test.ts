import { isCallAllowed, isEndCallAllowed } from "./useUpdateAppointment";
import type { Appointment } from "@/types/api";

type ApptSnippet = Pick<Appointment, "serviceType" | "status">;

// ─── isCallAllowed ────────────────────────────────────────────────────────────

describe("isCallAllowed", () => {
    const callTypes: ApptSnippet["serviceType"][] = ["VIDEO_CALL", "AUDIO_CALL"];
    const nonCallTypes: ApptSnippet["serviceType"][] = [
        "IN_PERSON",
        "CHAT",
        "HOME_VISIT",
        "REPORT_REVIEW",
    ];

    it.each(callTypes)(
        "allows %s when status is CONFIRMED",
        (serviceType) => {
            expect(isCallAllowed({ serviceType, status: "CONFIRMED" })).toBe(true);
        },
    );

    it.each(nonCallTypes)(
        "blocks %s even when status is CONFIRMED",
        (serviceType) => {
            expect(isCallAllowed({ serviceType, status: "CONFIRMED" })).toBe(false);
        },
    );

    const nonConfirmedStatuses: ApptSnippet["status"][] = [
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
    ];

    it.each(nonConfirmedStatuses)(
        "blocks VIDEO_CALL when status is %s",
        (status) => {
            expect(isCallAllowed({ serviceType: "VIDEO_CALL", status })).toBe(false);
        },
    );
});

// ─── isEndCallAllowed ─────────────────────────────────────────────────────────

describe("isEndCallAllowed", () => {
    const callTypes: ApptSnippet["serviceType"][] = ["VIDEO_CALL", "AUDIO_CALL"];

    it.each(callTypes)(
        "allows %s when status is IN_PROGRESS",
        (serviceType) => {
            expect(isEndCallAllowed({ serviceType, status: "IN_PROGRESS" })).toBe(true);
        },
    );

    it("blocks VIDEO_CALL when status is CONFIRMED", () => {
        expect(
            isEndCallAllowed({ serviceType: "VIDEO_CALL", status: "CONFIRMED" }),
        ).toBe(false);
    });

    it("blocks VIDEO_CALL when status is COMPLETED", () => {
        expect(
            isEndCallAllowed({ serviceType: "VIDEO_CALL", status: "COMPLETED" }),
        ).toBe(false);
    });

    it("blocks IN_PERSON even when status is IN_PROGRESS", () => {
        expect(
            isEndCallAllowed({ serviceType: "IN_PERSON", status: "IN_PROGRESS" }),
        ).toBe(false);
    });
});
