import { Chip } from "@mui/material";
import type { PrescriptionStatus } from "@/types/enums";

const COLOR: Record<PrescriptionStatus, "default" | "warning" | "success"> = {
    DRAFT: "warning",
    FINALIZED: "default",
    PRINTED: "success",
};

export default function PrescriptionStatusChip({ status }: { status: PrescriptionStatus }) {
    return (
        <Chip
            label={status.charAt(0) + status.slice(1).toLowerCase()}
            size="small"
            color={COLOR[status]}
            variant="outlined"
        />
    );
}
