/**
 * PrescriptionPreview — live A4-proportioned preview of the prescription.
 * Mirrors the print layout. Updated in real-time as sub-sections change.
 */

import { Box, Divider, Stack, Typography } from "@mui/material";
import type { Prescription } from "@/types/api";

interface Props {
    prescription: Prescription;
}

function PreviewRow({ label, value }: { label: string; value: React.ReactNode }) {
    if (!value) return null;
    return (
        <Stack direction="row" spacing={0.5}>
            <Typography variant="caption" fontWeight={600} sx={{ minWidth: 90, color: "text.secondary" }}>
                {label}:
            </Typography>
            <Typography variant="caption">{value}</Typography>
        </Stack>
    );
}

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Box>
            <Typography
                variant="caption"
                fontWeight={700}
                sx={{
                    display: "block",
                    color: "primary.main",
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                    mb: 0.25,
                }}
            >
                {title}
            </Typography>
            {children}
        </Box>
    );
}

export default function PrescriptionPreview({ prescription: px }: Props) {
    const doc = px.appointment;
    const dr = doc?.doctor;
    const dp = dr?.doctorProfile;
    const patient = doc?.patient;
    const pp = patient?.patientProfile;

    const drugName = (item: Prescription["rxItems"][number]) =>
        item.customBrand ??
        (item.drug ? `${item.drug.brandName}${item.drug.strength ? ` ${item.drug.strength}` : ""}` : "Unknown");

    return (
        <Box
            sx={{
                /* A4 proportions — 210mm × 297mm ≈ 1:1.414 */
                width: "100%",
                aspectRatio: "210 / 297",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                overflow: "hidden",
                fontFamily: "inherit",
                display: "flex",
                flexDirection: "column",
            }}
        >
            {/* ── Header ── */}
            <Box sx={{ bgcolor: "primary.main", color: "primary.contrastText", px: 2, py: 1 }}>
                <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
                    {dp?.clinicName ?? "DocSheba Clinic"}
                </Typography>
                {dp?.clinicAddress && (
                    <Typography variant="caption" sx={{ opacity: 0.85 }}>{dp.clinicAddress}</Typography>
                )}
                <Typography variant="caption" sx={{ opacity: 0.85, display: "block" }}>
                    {[dr?.name, dp?.qualifications, dp?.licenseNo ? `Reg: ${dp.licenseNo}` : null]
                        .filter(Boolean).join(" · ")}
                </Typography>
            </Box>

            {/* ── Patient strip ── */}
            <Box sx={{ px: 2, py: 0.75, bgcolor: "grey.50", borderBottom: "1px solid", borderColor: "divider" }}>
                <Stack direction="row" spacing={2} flexWrap="wrap">
                    <PreviewRow label="Patient" value={patient?.name} />
                    {pp?.sex && <PreviewRow label="Sex" value={pp.sex} />}
                    {pp?.dateOfBirth && (
                        <PreviewRow
                            label="DOB"
                            value={new Date(pp.dateOfBirth).toLocaleDateString("en-GB")}
                        />
                    )}
                    {pp?.bloodGroup && <PreviewRow label="Blood" value={pp.bloodGroup} />}
                    {pp?.weightKg && <PreviewRow label="Wt" value={`${pp.weightKg} kg`} />}
                    <PreviewRow label="Date" value={new Date(px.prescriptionDate).toLocaleDateString("en-GB")} />
                </Stack>
            </Box>

            {/* ── Body (scrollable) ── */}
            <Box sx={{ flex: 1, overflow: "auto", px: 2, py: 1 }}>
                <Stack spacing={1}>

                    {/* Chief Complaints */}
                    {px.chiefComplaints.length > 0 && (
                        <SectionBlock title="C/C">
                            {px.chiefComplaints.map((c, i) => (
                                <Typography key={c.id} variant="caption" display="block">
                                    {i + 1}. {c.complaint}
                                    {c.duration ? ` — ${c.duration}${c.durationUnit ? ` ${c.durationUnit.toLowerCase()}` : ""}` : ""}
                                </Typography>
                            ))}
                        </SectionBlock>
                    )}

                    {/* History */}
                    {px.history && (
                        <SectionBlock title="H/O">
                            <Typography variant="caption">
                                {Object.entries(px.history)
                                    .filter(([, v]) => typeof v === "boolean" && v)
                                    .map(([k]) => k.toUpperCase())
                                    .join(", ") || "—"}
                            </Typography>
                            {px.history.otherNotes && (
                                <Typography variant="caption" display="block">{px.history.otherNotes}</Typography>
                            )}
                        </SectionBlock>
                    )}

                    {/* Examinations */}
                    {px.examinations.length > 0 && (
                        <SectionBlock title="O/E">
                            <Stack direction="row" spacing={1.5} flexWrap="wrap">
                                {px.examinations.map((e) => (
                                    <Typography key={e.id} variant="caption">
                                        {e.parameter}{e.value ? `: ${e.value}${e.unit ? ` ${e.unit}` : ""}` : ""}
                                    </Typography>
                                ))}
                            </Stack>
                        </SectionBlock>
                    )}

                    {/* Diagnoses */}
                    {px.diagnoses.length > 0 && (
                        <SectionBlock title="Dx">
                            {px.diagnoses.map((d, i) => (
                                <Typography key={d.id} variant="caption" display="block">
                                    {i + 1}. {d.diagnosisText}
                                </Typography>
                            ))}
                        </SectionBlock>
                    )}

                    {/* Investigations */}
                    {px.investigations.length > 0 && (
                        <SectionBlock title="I/X">
                            {px.investigations.map((inv) => (
                                <Typography key={inv.id} variant="caption" display="block">
                                    • {inv.investigationName}
                                </Typography>
                            ))}
                        </SectionBlock>
                    )}

                    {/* Rx */}
                    {px.rxItems.length > 0 && (
                        <>
                            <Divider />
                            <Box>
                                <Typography
                                    variant="subtitle2"
                                    fontWeight={700}
                                    sx={{ color: "primary.main", mb: 0.5 }}
                                >
                                    ℞
                                </Typography>
                                <Stack spacing={0.5}>
                                    {px.rxItems.map((item, idx) => (
                                        <Box key={item.id}>
                                            <Typography variant="caption" fontWeight={600}>
                                                {idx + 1}. {drugName(item)}
                                            </Typography>
                                            {(item.dose || item.instruction || item.mealTime || item.duration) && (
                                                <Typography variant="caption" color="text.secondary" display="block" sx={{ pl: 1.5 }}>
                                                    {[item.dose, item.instruction, item.mealTime, item.duration].filter(Boolean).join(" · ")}
                                                </Typography>
                                            )}
                                        </Box>
                                    ))}
                                </Stack>
                            </Box>
                            <Divider />
                        </>
                    )}

                    {/* Advice */}
                    {px.advices.length > 0 && (
                        <SectionBlock title="Advice">
                            {px.advices.map((a) => (
                                <Box key={a.id}>
                                    {a.adviceText && <Typography variant="caption" display="block">{a.adviceText}</Typography>}
                                    <Stack direction="row" spacing={1}>
                                        {a.nextVisitDate && (
                                            <Typography variant="caption" color="text.secondary">
                                                Next visit: {a.nextVisitDate.slice(0, 10)}
                                            </Typography>
                                        )}
                                        {a.fee != null && (
                                            <Typography variant="caption" color="text.secondary">Fee: ৳{a.fee}</Typography>
                                        )}
                                    </Stack>
                                </Box>
                            ))}
                        </SectionBlock>
                    )}

                    {/* Plans */}
                    {px.plans.length > 0 && (
                        <SectionBlock title="Plan">
                            {px.plans.map((p) => (
                                <Typography key={p.id} variant="caption" display="block">• {p.planText}</Typography>
                            ))}
                        </SectionBlock>
                    )}

                    {/* Notes */}
                    {px.notes.length > 0 && (
                        <SectionBlock title="Notes">
                            {px.notes.map((n) => (
                                <Typography key={n.id} variant="caption" display="block">• {n.noteText}</Typography>
                            ))}
                        </SectionBlock>
                    )}

                    {/* Clinical notes freetext */}
                    {px.clinicalNotes && (
                        <SectionBlock title="Clinical Notes">
                            <Typography variant="caption">{px.clinicalNotes}</Typography>
                        </SectionBlock>
                    )}
                </Stack>
            </Box>

            {/* ── Footer ── */}
            <Box sx={{ borderTop: "1px solid", borderColor: "divider", px: 2, py: 0.75 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                    <Typography variant="caption" color="text.secondary">
                        Rx ID: {px.id.slice(-8).toUpperCase()}
                    </Typography>
                    {dp?.signatureImageUrl ? (
                        <img src={dp.signatureImageUrl} alt="signature" style={{ height: 32 }} />
                    ) : (
                        <Box sx={{ borderTop: "1px solid", borderColor: "text.secondary", width: 80, mt: 2 }}>
                            <Typography variant="caption" color="text.secondary">Signature</Typography>
                        </Box>
                    )}
                </Stack>
            </Box>
        </Box>
    );
}
