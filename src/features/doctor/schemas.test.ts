import { doctorServiceSchema, doctorProfileSchema } from "./schemas";

// ─── doctorServiceSchema ──────────────────────────────────────────────────────

describe("doctorServiceSchema", () => {
    const base = {
        serviceType: "IN_PERSON",
        fee: 500,
        duration: 30,
        isActive: true,
    };

    it("accepts a valid service", () => {
        expect(doctorServiceSchema.safeParse(base).success).toBe(true);
    });

    it("rejects a zero fee", () => {
        const r = doctorServiceSchema.safeParse({ ...base, fee: 0 });
        expect(r.success).toBe(false);
        if (!r.success) expect(r.error.issues[0]!.path).toContain("fee");
    });

    it("rejects a negative fee", () => {
        const r = doctorServiceSchema.safeParse({ ...base, fee: -100 });
        expect(r.success).toBe(false);
    });

    it("rejects a zero duration", () => {
        const r = doctorServiceSchema.safeParse({ ...base, duration: 0 });
        expect(r.success).toBe(false);
        if (!r.success) expect(r.error.issues[0]!.path).toContain("duration");
    });

    it("rejects a negative duration", () => {
        const r = doctorServiceSchema.safeParse({ ...base, duration: -5 });
        expect(r.success).toBe(false);
    });

    it("rejects a non-integer duration", () => {
        const r = doctorServiceSchema.safeParse({ ...base, duration: 15.5 });
        expect(r.success).toBe(false);
    });

    it("rejects an invalid serviceType", () => {
        const r = doctorServiceSchema.safeParse({ ...base, serviceType: "TELEPATHY" });
        expect(r.success).toBe(false);
        if (!r.success) expect(r.error.issues[0]!.path).toContain("serviceType");
    });

    it("accepts each valid ServiceType value", () => {
        const types = [
            "IN_PERSON",
            "VIDEO_CALL",
            "AUDIO_CALL",
            "CHAT",
            "HOME_VISIT",
            "REPORT_REVIEW",
        ];
        for (const t of types) {
            expect(doctorServiceSchema.safeParse({ ...base, serviceType: t }).success).toBe(
                true,
            );
        }
    });

    it("accepts optional description", () => {
        expect(
            doctorServiceSchema.safeParse({ ...base, description: "Detailed consult" }).success,
        ).toBe(true);
    });

    it("accepts empty description string", () => {
        expect(
            doctorServiceSchema.safeParse({ ...base, description: "" }).success,
        ).toBe(true);
    });

    it("defaults isActive to true when omitted", () => {
        const { isActive: _, ...noActive } = base;
        const r = doctorServiceSchema.safeParse(noActive);
        expect(r.success).toBe(true);
        if (r.success) expect(r.data.isActive).toBe(true);
    });
});

// ─── doctorProfileSchema ──────────────────────────────────────────────────────

describe("doctorProfileSchema", () => {
    it("accepts all optional fields empty", () => {
        expect(doctorProfileSchema.safeParse({}).success).toBe(true);
    });

    it("accepts a full valid profile", () => {
        const r = doctorProfileSchema.safeParse({
            specialties: ["Cardiology", "Internal Medicine"],
            bio: "Experienced cardiologist with 10 years of practice.",
            experienceYears: 10,
            qualifications: "MBBS, MD",
            licenseNo: "BD-12345",
            clinicName: "Heart Care",
            clinicAddress: "123 Dhaka Road, Bangladesh",
            clinicPhone: "01812345678",
            followUpFee: 500,
            isAvailable: true,
        });
        expect(r.success).toBe(true);
    });

    it("accepts empty string fields (treats as omitted)", () => {
        expect(
            doctorProfileSchema.safeParse({ qualifications: "", clinicName: "" }).success,
        ).toBe(true);
    });

    it("accepts empty specialties array", () => {
        expect(
            doctorProfileSchema.safeParse({ specialties: [] }).success,
        ).toBe(true);
    });

    it("rejects bio shorter than 10 chars (non-empty)", () => {
        const r = doctorProfileSchema.safeParse({ bio: "Too short" });
        expect(r.success).toBe(false);
    });

    it("rejects clinicAddress shorter than 5 chars (non-empty)", () => {
        const r = doctorProfileSchema.safeParse({ clinicAddress: "AB" });
        expect(r.success).toBe(false);
    });
});
