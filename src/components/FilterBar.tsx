/**
 * FilterBar — a horizontal row of filter controls that lives above a DataTable.
 *
 * Provides a search TextField + an optional array of extra filter slots.
 * Debounces the search input (300 ms) so the parent doesn't query on every keystroke.
 *
 * Usage:
 *   <FilterBar
 *     search={search}
 *     onSearchChange={setSearch}
 *     placeholder="Search patients…"
 *     filters={[
 *       <TextField select label="Status" value={status} onChange={…}>…</TextField>,
 *     ]}
 *     actions={<Button>Export</Button>}
 *   />
 */

import { useEffect, useRef, useState } from "react";
import {
    Box,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Tooltip,
    type SxProps,
    type Theme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

interface FilterBarProps {
    /** Controlled search value from the parent */
    search?: string;
    onSearchChange?: (value: string) => void;
    placeholder?: string;
    /** Additional filter controls (selects, date pickers, etc.) */
    filters?: React.ReactNode[];
    /** Right-aligned action buttons (e.g. Export) */
    actions?: React.ReactNode;
    sx?: SxProps<Theme>;
    /** Debounce delay in ms. Default 300. */
    debounceMs?: number;
}

export default function FilterBar({
    search = "",
    onSearchChange,
    placeholder = "Search…",
    filters,
    actions,
    sx,
    debounceMs = 300,
}: FilterBarProps) {
    // Local state so typing feels instant; debounced value propagates up.
    const [localSearch, setLocalSearch] = useState(search);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    // Keep local in sync when parent resets the search
    useEffect(() => {
        setLocalSearch(search);
    }, [search]);

    const handleChange = (val: string) => {
        setLocalSearch(val);
        if (!onSearchChange) return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => onSearchChange(val), debounceMs);
    };

    const handleClear = () => {
        handleChange("");
        onSearchChange?.("");
    };

    return (
        <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ sm: "center" }}
            flexWrap="wrap"
            sx={{ mb: 2, ...sx }}
        >
            {/* Search input */}
            <TextField
                size="small"
                value={localSearch}
                onChange={(e) => handleChange(e.target.value)}
                placeholder={placeholder}
                sx={{ minWidth: 220, flex: { sm: "0 0 auto" } }}
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" color="action" />
                            </InputAdornment>
                        ),
                        endAdornment: localSearch ? (
                            <InputAdornment position="end">
                                <Tooltip title="Clear search">
                                    <IconButton size="small" onClick={handleClear} edge="end" aria-label="clear search">
                                        <ClearIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </InputAdornment>
                        ) : null,
                    },
                }}
            />

            {/* Extra filter slots */}
            {filters?.map((filter, idx) => (
                <Box key={idx} sx={{ flexShrink: 0 }}>
                    {filter}
                </Box>
            ))}

            {/* Push actions to the right */}
            {actions && (
                <>
                    <Box sx={{ flex: 1, display: { xs: "none", sm: "block" } }} />
                    <Box sx={{ flexShrink: 0 }}>{actions}</Box>
                </>
            )}
        </Stack>
    );
}
