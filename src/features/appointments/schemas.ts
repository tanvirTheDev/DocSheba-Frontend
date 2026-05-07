/**
 * Appointment Zod schemas — mirrors the backend createAppointmentSchema exactly.
 * Source: ../DocSheba-backend/src/modules/appointments/schema.ts
 */

import { z } from "zod";
import { ServiceType, PaymentMethod } from "@/types/enums";

// ─── Book Appointment (patient-facing form) ───────────────────────────────────

export const bookAppointmentSchema = z.object({
    /** ID of the doctor being booked */
    doctorId: z.string().min(1, "Doctor is required."),

    /** DoctorService id — drives fee + serviceType auto-fill */
    serviceId: z.string().min(1, "Please select a service."),

    serviceType: z.enum(
        ServiceType as unknown as [string, ...string[]],
        { errorMap: () => ({ message: "Select a valid service type." }) },
    ),

    // Backend Prisma Decimal is serialised as a string in JSON — coerce handles both.
    fee: z.coerce
        .number({ invalid_type_error: "Fee must be a number." })
        .int("Fee must be a whole number.")
        .positive("Fee must be positive."),

    paymentMethod: z.enum(
        PaymentMethod as unknown as [string, ...string[]],
        { errorMap: () => ({ message: "Select a payment method." }) },
    ),

    appointmentDate: z
        .string()
        .min(1, "Date & time is required.")
        .refine((v) => {
            const d = new Date(v);
            return !isNaN(d.getTime()) && d > new Date();
        }, "Appointment date must be in the future."),

    chiefComplaint: z.string().trim().max(500).optional().nullable(),
    location: z.string().trim().max(200).optional().nullable(),
    notes: z.string().trim().max(1000).optional().nullable(),
    isFollowUp: z.boolean().default(false),
    previousApptId: z.string().optional().nullable(),
});

export type BookAppointmentInput = z.infer<typeof bookAppointmentSchema>;

// ─── Patient profile ──────────────────────────────────────────────────────────

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;

export const patientProfileSchema = z.object({
    dateOfBirth: z
        .string()
        .optional()
        .nullable()
        .refine(
            (v) => !v || (new Date(v) <= new Date()),
            "Date of birth cannot be in the future.",
        ),
    sex: z.enum(["MALE", "FEMALE", "OTHER"]).optional().nullable(),
    bloodGroup: z
        .string()
        .toUpperCase()
        .refine((v) => !v || BLOOD_GROUPS.includes(v as (typeof BLOOD_GROUPS)[number]), {
            message: "Invalid blood group.",
        })
        .optional()
        .nullable(),
    address: z.string().trim().min(3, "Address must be at least 3 characters.").max(500).optional().nullable(),
    weightKg: z
        .number({ invalid_type_error: "Weight must be a number." })
        .positive("Weight must be positive.")
        .max(500)
        .optional()
        .nullable(),
    heightCm: z
        .number({ invalid_type_error: "Height must be a number." })
        .positive("Height must be positive.")
        .max(300)
        .optional()
        .nullable(),
});

export type PatientProfileInput = z.infer<typeof patientProfileSchema>;
