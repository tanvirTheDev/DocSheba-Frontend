/**
 * PrescriptionBuilderPage — two-pane builder.
 * Left: collapsible section editors.  Right: live A4 preview.
 *
 * Status machine: DRAFT → FINALIZED → PRINTED
 * FINALIZED/PRINTED = readonly (no edits allowed).
 */

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Divider,
    Grid,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import LockIcon from "@mui/icons-material/Lock";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useSnackbar } from "notistack";

import PageHeader from "@/components/PageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
    usePrescription,
    useUpdatePrescription,
    usePrintPrescription,
    useAutoSavePrescription,
} from "../hooks/usePrescription";
import { useApiError } from "@/hooks/useApiError";

import PrescriptionStatusChip from "../components/PrescriptionStatusChip";
import PrescriptionPreview from "../components/PrescriptionPreview";

import ChiefComplaintsSection from "../components/sections/ChiefComplaintsSection";
import HistorySection from "../components/sections/HistorySection";
import ExaminationsSection from "../components/sections/ExaminationsSection";
import DiagnosesSection from "../components/sections/DiagnosesSection";
import InvestigationsSection from "../components/sections/InvestigationsSection";
import RxSection from "../components/sections/RxSection";
import AdviceSection from "../components/sections/AdviceSection";
import ReportsSection from "../components/sections/ReportsSection";
import BmiSection from "../components/sections/BmiSection";
import DrugHistorySection from "../components/sections/DrugHistorySection";
import PlansSection from "../components/sections/PlansSection";
import NotesSection from "../components/sections/NotesSection";

export default function PrescriptionBuilderPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();

    const { data: px, isLoading, isError } = usePrescription(id);
    const updateMutation = useUpdatePrescription(id ?? "");
    const printMutation = usePrintPrescription(id ?? "");
    const { save: autoSave } = useAutoSavePrescription(id ?? "");

    const [clinicalNotes, setClinicalNotes] = useState<string>("");
    const [notesSeeded, setNotesSeeded] = useState(false);
    const [finalizeOpen, setFinalizeOpen] = useState(false);

    // Seed freetext once data loads
    if (px && !notesSeeded) {
        setClinicalNotes(px.clinicalNotes ?? "");
        setNotesSeeded(true);
    }

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" pt={6}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !px) {
        return (
            <Alert severity="error">
                Could not load prescription. Go back and try again.
            </Alert>
        );
    }

    const readonly = px.status === "FINALIZED" || px.status === "PRINTED";

    const handleFinalize = async () => {
        try {
            await updateMutation.mutateAsync({ status: "FINALIZED" });
            enqueueSnackbar("Prescription finalized.", { variant: "success" });
            setFinalizeOpen(false);
        } catch (err) { notify(err); }
    };

    const handlePrint = async () => {
        try {
            await printMutation.mutateAsync();
            navigate(`/dashboard/prescriptions/${id}/print`);
        } catch (err) { notify(err); }
    };

    const handleClinicalNotesChange = (value: string) => {
        setClinicalNotes(value);
        autoSave({ clinicalNotes: value || null });
    };

    return (
        <Box>
            <PageHeader
                title="Prescription Builder"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Prescriptions", to: "/dashboard/prescriptions" },
                    { label: px.id.slice(-8).toUpperCase() },
                ]}
                actions={
                    <Stack direction="row" spacing={1} alignItems="center">
                        <PrescriptionStatusChip status={px.status} />
                        <Button
                            size="small"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/dashboard/prescriptions")}
                        >
                            Back
                        </Button>
                        {px.status === "DRAFT" && (
                            <Button
                                size="small"
                                variant="outlined"
                                color="warning"
                                startIcon={<LockIcon />}
                                onClick={() => setFinalizeOpen(true)}
                            >
                                Finalize
                            </Button>
                        )}
                        {(px.status === "FINALIZED" || px.status === "PRINTED") && (
                            <Button
                                size="small"
                                variant="contained"
                                startIcon={<PrintIcon />}
                                loading={printMutation.isPending}
                                onClick={handlePrint}
                            >
                                Print
                            </Button>
                        )}
                    </Stack>
                }
            />

            <Grid container spacing={2} sx={{ mt: 0.5 }}>
                {/* ── Left pane: section editors ── */}
                <Grid item xs={12} md={7}>
                    <Stack spacing={1}>
                        {readonly && (
                            <Alert severity="info" icon={<LockIcon fontSize="small" />}>
                                Prescription is {px.status.toLowerCase()} — editing disabled.
                            </Alert>
                        )}

                        <ChiefComplaintsSection pxId={px.id} items={px.chiefComplaints} readonly={readonly} />
                        <HistorySection pxId={px.id} history={px.history} readonly={readonly} />
                        <ExaminationsSection pxId={px.id} items={px.examinations} readonly={readonly} />
                        <DiagnosesSection pxId={px.id} items={px.diagnoses} readonly={readonly} />
                        <InvestigationsSection pxId={px.id} items={px.investigations} readonly={readonly} />
                        <RxSection pxId={px.id} items={px.rxItems} readonly={readonly} />
                        <AdviceSection pxId={px.id} items={px.advices} readonly={readonly} />
                        <ReportsSection pxId={px.id} items={px.reportEntries} readonly={readonly} />
                        <BmiSection pxId={px.id} record={px.bmiRecord} readonly={readonly} />
                        <DrugHistorySection pxId={px.id} items={px.drugHistories} readonly={readonly} />
                        <PlansSection pxId={px.id} items={px.plans} readonly={readonly} />
                        <NotesSection pxId={px.id} items={px.notes} readonly={readonly} />

                        <Divider />

                        {/* Clinical notes freetext (auto-saved) */}
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700} mb={0.5}>
                                Clinical Notes
                            </Typography>
                            <TextField
                                multiline
                                rows={3}
                                size="small"
                                fullWidth
                                placeholder="Additional clinical notes…"
                                value={clinicalNotes}
                                onChange={(e) => handleClinicalNotesChange(e.target.value)}
                                disabled={readonly}
                            />
                        </Box>
                    </Stack>
                </Grid>

                {/* ── Right pane: live A4 preview ── */}
                <Grid item xs={12} md={5}>
                    <Box
                        sx={{
                            position: { md: "sticky" },
                            top: { md: 80 },
                        }}
                    >
                        <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
                            Live Preview
                        </Typography>
                        <PrescriptionPreview prescription={px} />
                    </Box>
                </Grid>
            </Grid>

            {/* Finalize confirm dialog */}
            <ConfirmDialog
                open={finalizeOpen}
                title="Finalize prescription"
                message="Finalizing will lock all sections and prevent further editing. Proceed?"
                confirmLabel="Finalize"
                confirmColor="warning"
                loading={updateMutation.isPending}
                onConfirm={handleFinalize}
                onCancel={() => setFinalizeOpen(false)}
            />
        </Box>
    );
}
