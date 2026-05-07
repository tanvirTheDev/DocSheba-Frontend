/**
 * Doctor feature Zod schemas — mirroring the backend's
 * upsertDoctorProfileSchema and createDoctorServiceSchema.
 */

import { z } from "zod";
import { ServiceType } from "@/types/enums";

// ─── Doctor Profile ───────────────────────────────────────────────────────────

export const doctorProfileSchema = z.object({
    // Basic info
    bio: z
        .string()
        .trim()
        .min(10, "At least 10 characters")
        .max(1000)
        .optional()
        .or(z.literal("")),
    specialties: z
        .array(z.string().trim().min(1).max(100))
        .max(20, "Maximum 20 specialties")
        .optional(),
    experienceYears: z.coerce
        .number({ invalid_type_error: "Enter a number" })
        .int("Must be a whole number")
        .min(0)
        .max(80)
        .optional()
        .or(z.literal("" as unknown as number)),
    // Credentials
    qualifications: z
        .string()
        .trim()
        .min(2, "At least 2 characters")
        .max(500)
        .optional()
        .or(z.literal("")),
    licenseNo: z
        .string()
        .trim()
        .min(2, "At least 2 characters")
        .max(100)
        .optional()
        .or(z.literal("")),
    // Clinic
    clinicName: z
        .string()
        .trim()
        .min(1, "At least 1 character")
        .max(200)
        .optional()
        .or(z.literal("")),
    clinicAddress: z
        .string()
        .trim()
        .min(1, "At least 1 character")
        .max(500)
        .optional()
        .or(z.literal("")),
    clinicPhone: z
        .string()
        .trim()
        .regex(/^(?:\+8801|01)[3-9]\d{8}$/, "Invalid BD phone number")
        .optional()
        .or(z.literal("")),
    clinicWebsite: z
        .string()
        .trim()
        .url("Invalid URL")
        .optional()
        .or(z.literal("")),
    // Fees
    followUpFee: z.coerce
        .number({ invalid_type_error: "Enter a number" })
        .nonnegative("Cannot be negative")
        .optional()
        .or(z.literal("" as unknown as number)),
    // Availability
    isAvailable: z.boolean().optional(),
});

export type DoctorProfileInput = z.infer<typeof doctorProfileSchema>;

// ─── Doctor Service ───────────────────────────────────────────────────────────

export const doctorServiceSchema = z.object({
    serviceType: z.enum(
        ServiceType as unknown as [string, ...string[]],
        { errorMap: () => ({ message: "Select a valid service type" }) },
    ),
    fee: z.coerce
        .number({ invalid_type_error: "Fee is required" })
        .positive("Fee must be greater than 0"),
    duration: z.coerce
        .number({ invalid_type_error: "Duration is required" })
        .int("Must be a whole number")
        .positive("Duration must be greater than 0"),
    description: z.string().trim().max(500).optional().or(z.literal("")),
    isActive: z.boolean().default(true),
});

export type DoctorServiceInput = z.infer<typeof doctorServiceSchema>;

// ─── Consultation Slot (schedule editor) ──────────────────────────────────────

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const scheduleSlotSchema = z
    .object({
        label: z.string().trim().max(50).optional().or(z.literal("")),
        startTime: z.string().regex(TIME_REGEX, "HH:MM format required (e.g. 09:00)"),
        endTime: z.string().regex(TIME_REGEX, "HH:MM format required (e.g. 10:00)"),
        serviceType: z.enum(
            ServiceType as unknown as [string, ...string[]],
            { errorMap: () => ({ message: "Select a valid service type" }) },
        ),
        maxPatients: z.coerce
            .number({ invalid_type_error: "Enter a number" })
            .int("Must be a whole number")
            .positive("Must be at least 1")
            .nullable()
            .optional(),
    })
    .refine((d) => !d.startTime || !d.endTime || d.startTime < d.endTime, {
        message: "End time must be after start time",
        path: ["endTime"],
    });

export type ScheduleSlotInput = z.infer<typeof scheduleSlotSchema>;
