import { bookAppointmentSchema } from "./schemas";

const FUTURE_DATE = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(); // +2 hours
const PAST_DATE = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // yesterday

const base = {
    doctorId: "cldxyz123",
    serviceId: "svcabc456",
    serviceType: "IN_PERSON",
    fee: 500,
    paymentMethod: "CASH",
    appointmentDate: FUTURE_DATE,
};

describe("bookAppointmentSchema", () => {
    it("accepts a valid booking", () => {
        expect(bookAppointmentSchema.safeParse(base).success).toBe(true);
    });

    it("rejects a past appointmentDate", () => {
        const r = bookAppointmentSchema.safeParse({ ...base, appointmentDate: PAST_DATE });
        expect(r.success).toBe(false);
        if (!r.success) {
            const paths = r.error.issues.map((i) => i.path[0]);
            expect(paths).toContain("appointmentDate");
        }
    });

    it("rejects missing serviceId", () => {
        const r = bookAppointmentSchema.safeParse({ ...base, serviceId: "" });
        expect(r.success).toBe(false);
    });

    it("rejects a negative fee", () => {
        const r = bookAppointmentSchema.safeParse({ ...base, fee: -100 });
        expect(r.success).toBe(false);
    });

    it("rejects a zero fee", () => {
        const r = bookAppointmentSchema.safeParse({ ...base, fee: 0 });
        expect(r.success).toBe(false);
    });

    it("rejects an invalid serviceType", () => {
        const r = bookAppointmentSchema.safeParse({ ...base, serviceType: "TELEPATHY" });
        expect(r.success).toBe(false);
    });

    it("rejects an invalid paymentMethod", () => {
        const r = bookAppointmentSchema.safeParse({ ...base, paymentMethod: "BITCOIN" });
        expect(r.success).toBe(false);
    });

    it("accepts optional chiefComplaint", () => {
        expect(
            bookAppointmentSchema.safeParse({ ...base, chiefComplaint: "Headache" }).success,
        ).toBe(true);
    });

    it("accepts chiefComplaint as null", () => {
        expect(
            bookAppointmentSchema.safeParse({ ...base, chiefComplaint: null }).success,
        ).toBe(true);
    });
});
