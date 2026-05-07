/**
 * DrugPicker — async Autocomplete for drug catalogue search.
 * - On match: sets drugId, clears customBrand
 * - On free-text: sets customBrand, clears drugId
 */

import { useState, useCallback } from "react";
import {
    Autocomplete,
    CircularProgress,
    TextField,
    Typography,
    Stack,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { drugsApi } from "@/api/drugs";
import type { DrugSearchResult } from "@/types/api";

interface DrugPickerValue {
    drugId: string | null;
    customBrand: string | null;
    displayName: string;
}

interface Props {
    value: DrugPickerValue;
    onChange: (v: DrugPickerValue) => void;
    label?: string;
    size?: "small" | "medium";
    error?: boolean;
    helperText?: string;
    disabled?: boolean;
}

export default function DrugPicker({
    value,
    onChange,
    label = "Drug",
    size = "small",
    error,
    helperText,
    disabled = false,
}: Props) {
    const [inputValue, setInputValue] = useState(value.displayName);

    const { data, isFetching } = useQuery({
        queryKey: ["drugs", "search", inputValue],
        queryFn: () => drugsApi.search(inputValue),
        enabled: inputValue.trim().length >= 1,
        staleTime: 60_000,
        placeholderData: (prev) => prev,
    });

    const options: DrugSearchResult[] = data?.drugs ?? [];

    const handleChange = useCallback(
        (_: unknown, newValue: DrugSearchResult | string | null) => {
            if (!newValue) {
                onChange({ drugId: null, customBrand: null, displayName: "" });
                return;
            }
            if (typeof newValue === "string") {
                // freeSolo — custom brand
                onChange({ drugId: null, customBrand: newValue, displayName: newValue });
            } else {
                const name = `${newValue.brandName}${newValue.strength ? ` ${newValue.strength}` : ""}`;
                onChange({ drugId: newValue.id, customBrand: null, displayName: name });
            }
        },
        [onChange],
    );

    return (
        <Autocomplete
            freeSolo
            disabled={disabled}
            options={options}
            getOptionLabel={(opt) =>
                typeof opt === "string"
                    ? opt
                    : `${opt.brandName}${opt.strength ? ` ${opt.strength}` : ""}`
            }
            filterOptions={(x) => x} // server-side filtering
            loading={isFetching}
            inputValue={inputValue}
            onInputChange={(_, v) => setInputValue(v)}
            onChange={handleChange}
            renderOption={(props, opt) => (
                <li {...props} key={opt.id}>
                    <Stack>
                        <Typography variant="body2" fontWeight={600}>
                            {opt.brandName}
                            {opt.strength && (
                                <Typography component="span" variant="caption" color="text.secondary" ml={0.5}>
                                    {opt.strength}
                                </Typography>
                            )}
                        </Typography>
                        {opt.genericName && (
                            <Typography variant="caption" color="text.secondary">
                                {opt.genericName}
                                {opt.form && ` · ${opt.form}`}
                            </Typography>
                        )}
                    </Stack>
                </li>
            )}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    size={size}
                    error={error}
                    helperText={helperText ?? (value.drugId ? "Matched from catalogue" : value.customBrand ? "Custom brand" : "")}
                    slotProps={{
                        input: {
                            ...params.InputProps,
                            endAdornment: (
                                <>
                                    {isFetching ? <CircularProgress size={16} /> : null}
                                    {params.InputProps.endAdornment}
                                </>
                            ),
                        },
                    }}
                />
            )}
        />
    );
}
