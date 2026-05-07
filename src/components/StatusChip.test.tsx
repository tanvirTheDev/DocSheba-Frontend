import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import theme from "@/theme";
import StatusChip from "./StatusChip";

function wrap(ui: React.ReactElement) {
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe("StatusChip", () => {
    // ── AppointmentStatus ──────────────────────────────────────────────────
    it.each([
        ["PENDING", "Pending"],
        ["CONFIRMED", "Confirmed"],
        ["IN_PROGRESS", "In Progress"],
        ["COMPLETED", "Completed"],
        ["CANCELLED", "Cancelled"],
    ] as const)("renders AppointmentStatus %s → %s", (value, label) => {
        wrap(<StatusChip value={value} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    // ── PaymentStatus ──────────────────────────────────────────────────────
    it.each([
        ["PENDING", "Pending"],
        ["PAID", "Paid"],
        ["FAILED", "Failed"],
        ["REFUNDED", "Refunded"],
    ] as const)("renders PaymentStatus %s → %s", (value, label) => {
        wrap(<StatusChip value={value} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    // ── PrescriptionStatus ─────────────────────────────────────────────────
    it.each([
        ["DRAFT", "Draft"],
        ["FINALIZED", "Finalized"],
        ["PRINTED", "Printed"],
    ] as const)("renders PrescriptionStatus %s → %s", (value, label) => {
        wrap(<StatusChip value={value} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    // ── SubscriptionStatus ─────────────────────────────────────────────────
    it.each([
        ["ACTIVE", "Active"],
        ["TRIAL", "Trial"],
        ["PAST_DUE", "Past Due"],
        ["EXPIRED", "Expired"],
        ["CANCELLED", "Cancelled"],
    ] as const)("renders SubscriptionStatus %s → %s", (value, label) => {
        wrap(<StatusChip value={value} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    // ── AccountStatus ──────────────────────────────────────────────────────
    it.each([
        ["ACTIVE", "Active"],
        ["PENDING", "Pending"],
        ["INACTIVE", "Inactive"],
        ["SUSPENDED", "Suspended"],
    ] as const)("renders AccountStatus %s → %s", (value, label) => {
        wrap(<StatusChip value={value} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    // ── ServiceType ────────────────────────────────────────────────────────
    it.each([
        ["IN_PERSON", "In Person"],
        ["VIDEO_CALL", "Video Call"],
        ["AUDIO_CALL", "Audio Call"],
        ["CHAT", "Chat"],
        ["HOME_VISIT", "Home Visit"],
        ["REPORT_REVIEW", "Report Review"],
    ] as const)("renders ServiceType %s → %s", (value, label) => {
        wrap(<StatusChip value={value} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    it("renders nothing when value is null", () => {
        const { container } = wrap(<StatusChip value={null} />);
        expect(container.firstChild).toBeNull();
    });

    it("accepts a label override", () => {
        wrap(<StatusChip value="COMPLETED" label="Done!" />);
        expect(screen.getByText("Done!")).toBeInTheDocument();
    });
});
