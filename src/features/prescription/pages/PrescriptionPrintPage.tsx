/**
 * PrescriptionPrintPage — full-page print view.
 * On mount: calls POST /:id/print to flip status → PRINTED (idempotent).
 * window.print() can be triggered by the user via browser or the "Print" button.
 */

import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Divider,
    Stack,
    Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { usePrescription, usePrintPrescription } from "../hooks/usePrescription";
import type { Prescription } from "@/types/api";

// ─── Print-only styles injected via a <style> tag ─────────────────────────────
const PRINT_STYLE = `
@media print {
  .no-print { display: none !important; }
  body { margin: 0; }
  .print-root { padding: 0 !important; }
}
`;

function PrintContent({ px }: { px: Prescription }) {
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
            className="print-root"
            sx={{
                width: "210mm",
                minHeight: "297mm",
                mx: "auto",
                p: 4,
                bgcolor: "background.paper",
                fontFamily: "inherit",
            }}
        >
            {/* Header */}
            <Box sx={{ borderBottom: "2px solid", borderColor: "primary.main", pb: 1, mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>
                    {dp?.clinicName ?? "DocSheba Clinic"}
                </Typography>
                {dp?.clinicAddress && (
                    <Typography variant="body2" color="text.secondary">{dp.clinicAddress}</Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                    {[dr?.name, dp?.qualifications, dp?.licenseNo ? `Reg: ${dp.licenseNo}` : null]
                        .filter(Boolean).join(" · ")}
                </Typography>
            </Box>

            {/* Patient info */}
            <Stack direction="row" spacing={3} flexWrap="wrap" mb={2}>
                {[
                    ["Patient", patient?.name],
                    ["Sex", pp?.sex],
                    ["DOB", pp?.dateOfBirth ? new Date(pp.dateOfBirth).toLocaleDateString("en-GB") : null],
                    ["Blood", pp?.bloodGroup],
                    ["Weight", pp?.weightKg ? `${pp.weightKg} kg` : null],
                    ["Date", new Date(px.prescriptionDate).toLocaleDateString("en-GB")],
                ].filter(([, v]) => v).map(([label, value]) => (
                    <Box key={label as string}>
                        <Typography variant="caption" color="text.secondary">{label}:</Typography>
                        <Typography variant="body2" fontWeight={500}>{value}</Typography>
                    </Box>
                ))}
            </Stack>
            <Divider sx={{ mb: 2 }} />

            <Stack spacing={1.5}>
                {/* Chief Complaints */}
                {px.chiefComplaints.length > 0 && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">C/C</Typography>
                        {px.chiefComplaints.map((c, i) => (
                            <Typography key={c.id} variant="body2">
                                {i + 1}. {c.complaint}
                                {c.duration ? ` — ${c.duration}${c.durationUnit ? ` ${c.durationUnit.toLowerCase()}` : ""}` : ""}
                            </Typography>
                        ))}
                    </Box>
                )}

                {/* History */}
                {px.history && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">H/O</Typography>
                        <Typography variant="body2">
                            {Object.entries(px.history)
                                .filter(([, v]) => typeof v === "boolean" && v)
                                .map(([k]) => k.toUpperCase())
                                .join(", ") || "—"}
                        </Typography>
                        {px.history.otherNotes && <Typography variant="body2">{px.history.otherNotes}</Typography>}
                    </Box>
                )}

                {/* Examinations */}
                {px.examinations.length > 0 && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">O/E</Typography>
                        <Stack direction="row" spacing={2} flexWrap="wrap">
                            {px.examinations.map((e) => (
                                <Typography key={e.id} variant="body2">
                                    {e.parameter}{e.value ? `: ${e.value}${e.unit ? ` ${e.unit}` : ""}` : ""}
                                </Typography>
                            ))}
                        </Stack>
                    </Box>
                )}

                {/* Diagnoses */}
                {px.diagnoses.length > 0 && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">Dx</Typography>
                        {px.diagnoses.map((d, i) => (
                            <Typography key={d.id} variant="body2">{i + 1}. {d.diagnosisText}</Typography>
                        ))}
                    </Box>
                )}

                {/* Investigations */}
                {px.investigations.length > 0 && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">I/X</Typography>
                        {px.investigations.map((inv) => (
                            <Typography key={inv.id} variant="body2">• {inv.investigationName}</Typography>
                        ))}
                    </Box>
                )}

                {/* Rx */}
                {px.rxItems.length > 0 && (
                    <>
                        <Divider />
                        <Box>
                            <Typography variant="h6" color="primary.main" fontWeight={700}>℞</Typography>
                            <Stack spacing={0.75}>
                                {px.rxItems.map((item, idx) => (
                                    <Box key={item.id}>
                                        <Typography variant="body2" fontWeight={600}>
                                            {idx + 1}. {drugName(item)}
                                        </Typography>
                                        {(item.dose || item.instruction || item.mealTime || item.duration) && (
                                            <Typography variant="body2" color="text.secondary" sx={{ pl: 2 }}>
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
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">Advice</Typography>
                        {px.advices.map((a) => (
                            <Box key={a.id}>
                                {a.adviceText && <Typography variant="body2">{a.adviceText}</Typography>}
                                <Stack direction="row" spacing={2}>
                                    {a.nextVisitDate && <Typography variant="body2">Next visit: {a.nextVisitDate.slice(0, 10)}</Typography>}
                                    {a.fee != null && <Typography variant="body2">Fee: ৳{a.fee}</Typography>}
                                    {a.doctorContact && <Typography variant="body2">Dr: {a.doctorContact}</Typography>}
                                    {a.emergencyContact && <Typography variant="body2">Emergency: {a.emergencyContact}</Typography>}
                                </Stack>
                            </Box>
                        ))}
                    </Box>
                )}

                {/* Plans */}
                {px.plans.length > 0 && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">Plan</Typography>
                        {px.plans.map((p) => <Typography key={p.id} variant="body2">• {p.planText}</Typography>)}
                    </Box>
                )}

                {/* Notes */}
                {px.notes.length > 0 && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">Notes</Typography>
                        {px.notes.map((n) => <Typography key={n.id} variant="body2">• {n.noteText}</Typography>)}
                    </Box>
                )}

                {px.clinicalNotes && (
                    <Box>
                        <Typography variant="caption" color="primary.main" fontWeight={700} display="block">Clinical Notes</Typography>
                        <Typography variant="body2">{px.clinicalNotes}</Typography>
                    </Box>
                )}
            </Stack>

            {/* Footer signature */}
            <Box sx={{ mt: 6, display: "flex", justifyContent: "flex-end" }}>
                {dp?.signatureImageUrl ? (
                    <img src={dp.signatureImageUrl} alt="signature" style={{ height: 48 }} />
                ) : (
                    <Box sx={{ borderTop: "1px solid #666", width: 120, textAlign: "center", pt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Doctor's Signature</Typography>
                    </Box>
                )}
            </Box>

            <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.disabled">
                    Rx ID: {px.id.slice(-8).toUpperCase()} · Generated by DocSheba
                </Typography>
            </Box>
        </Box>
    );
}

export default function PrescriptionPrintPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: px, isLoading, isError } = usePrescription(id);
    const printMutation = usePrintPrescription(id ?? "");

    // Mark as PRINTED on first load (idempotent — backend ignores if already PRINTED)
    useEffect(() => {
        if (px && px.status === "FINALIZED") {
            printMutation.mutate();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [px?.id, px?.status]);

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" pt={6}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !px) {
        return <Alert severity="error">Could not load prescription.</Alert>;
    }

    return (
        <>
            <style>{PRINT_STYLE}</style>

            {/* Toolbar (hidden on print) */}
            <Box className="no-print" sx={{ displayPrint: "none", px: 2, py: 1, borderBottom: "1px solid", borderColor: "divider", display: "flex", gap: 1 }}>
                <Button
                    size="small"
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate(`/dashboard/prescriptions/${id}`)}
                >
                    Back to builder
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    startIcon={<PrintIcon />}
                    onClick={() => window.print()}
                >
                    Print
                </Button>
            </Box>

            <PrintContent px={px} />
        </>
    );
}
