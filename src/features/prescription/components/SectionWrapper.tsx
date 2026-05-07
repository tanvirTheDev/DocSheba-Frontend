/**
 * SectionWrapper — collapsible Accordion shell for each clinical section.
 * All section components use this as their container.
 */

import { useState, type ReactNode } from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Stack,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";

interface Props {
    title: string;
    /** Badge count shown next to title */
    count?: number;
    /** Show an Add button in the header */
    onAdd?: () => void;
    addLabel?: string;
    /** Disable editing (FINALIZED/PRINTED) */
    readonly?: boolean;
    children: ReactNode;
    defaultExpanded?: boolean;
}

export default function SectionWrapper({
    title,
    count,
    onAdd,
    addLabel = "Add",
    readonly = false,
    children,
    defaultExpanded = false,
}: Props) {
    const [expanded, setExpanded] = useState(defaultExpanded);

    return (
        <Accordion
            expanded={expanded}
            onChange={(_, v) => setExpanded(v)}
            disableGutters
            elevation={0}
            sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                "&:before": { display: "none" },
                "&.Mui-expanded": { borderColor: "primary.light" },
            }}
        >
            <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{ minHeight: 48, "& .MuiAccordionSummary-content": { alignItems: "center" } }}
            >
                <Stack direction="row" alignItems="center" spacing={1} flexGrow={1} mr={1}>
                    <Typography variant="subtitle2" fontWeight={700}>
                        {title}
                    </Typography>
                    {count !== undefined && count > 0 && (
                        <Typography
                            variant="caption"
                            sx={{
                                bgcolor: "primary.main",
                                color: "primary.contrastText",
                                borderRadius: "10px",
                                px: 0.75,
                                py: 0.1,
                                lineHeight: 1.6,
                                fontWeight: 600,
                            }}
                        >
                            {count}
                        </Typography>
                    )}
                    <Box flexGrow={1} />
                    {onAdd && !readonly && (
                        <Button
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!expanded) setExpanded(true);
                                onAdd();
                            }}
                            sx={{ mr: 1 }}
                        >
                            {addLabel}
                        </Button>
                    )}
                </Stack>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, pb: 2 }}>
                {children}
            </AccordionDetails>
        </Accordion>
    );
}
