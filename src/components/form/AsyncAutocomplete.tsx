/**
 * AsyncAutocomplete — MUI Autocomplete that fetches options lazily via a search query.
 * Wired to React Hook Form.
 *
 * Features:
 * - Debounced search (300 ms default)
 * - Loading state
 * - "No options" fallback
 * - Controlled via RHF Controller
 *
 * Usage:
 *   <AsyncAutocomplete
 *     name="drugId"
 *     label="Drug"
 *     control={control}
 *     fetchOptions={async (q) => {
 *       const res = await drugApi.search(q);
 *       return res.map(d => ({ value: d.id, label: `${d.brandName} (${d.genericName})` }));
 *     }}
 *   />
 */

import { useEffect, useRef, useState } from "react";
import {
    Autocomplete,
    CircularProgress,
    TextField,
    type AutocompleteProps,
} from "@mui/material";
import {
    Controller,
    type Control,
    type FieldValues,
    type Path,
} from "react-hook-form";

export interface AutocompleteOption {
    value: string | number;
    label: string;
    /** Optional extra data you want to access via onSelect */
    meta?: unknown;
}

interface AsyncAutocompleteProps<T extends FieldValues>
    extends Omit<
        AutocompleteProps<AutocompleteOption, false, false, false>,
        "options" | "renderInput" | "value" | "onChange"
    > {
    name: Path<T>;
    control: Control<T>;
    label: string;
    /** Called with the current search query; should resolve to an array of options */
    fetchOptions: (query: string) => Promise<AutocompleteOption[]>;
    helperText?: string;
    placeholder?: string;
    debounceMs?: number;
    /** Minimum character count before fetching. Default 1. */
    minChars?: number;
}

export default function AsyncAutocomplete<T extends FieldValues>({
    name,
    control,
    label,
    fetchOptions,
    helperText,
    placeholder,
    debounceMs = 300,
    minChars = 1,
    ...rest
}: AsyncAutocompleteProps<T>) {
    const [options, setOptions] = useState<AutocompleteOption[]>([]);
    const [loading, setLoading] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => {
        if (inputValue.length < minChars) {
            setOptions([]);
            return;
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(async () => {
            setLoading(true);
            try {
                const result = await fetchOptions(inputValue);
                setOptions(result);
            } catch {
                setOptions([]);
            } finally {
                setLoading(false);
            }
        }, debounceMs);

        return () => clearTimeout(timer.current);
    }, [inputValue, fetchOptions, debounceMs, minChars]);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Autocomplete
                    {...rest}
                    options={options}
                    loading={loading}
                    inputValue={inputValue}
                    onInputChange={(_, val) => setInputValue(val)}
                    value={
                        options.find((o) => o.value === field.value) ?? null
                    }
                    onChange={(_, selected) => {
                        field.onChange(selected?.value ?? null);
                    }}
                    isOptionEqualToValue={(opt, val) => opt.value === val.value}
                    getOptionLabel={(opt) => opt.label}
                    noOptionsText={
                        inputValue.length < minChars
                            ? `Type at least ${minChars} character${minChars > 1 ? "s" : ""}…`
                            : "No options"
                    }
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label={label}
                            placeholder={placeholder}
                            error={Boolean(fieldState.error)}
                            helperText={fieldState.error?.message ?? helperText}
                            slotProps={{
                                input: {
                                    ...params.InputProps,
                                    endAdornment: (
                                        <>
                                            {loading && (
                                                <CircularProgress color="inherit" size={14} />
                                            )}
                                            {params.InputProps.endAdornment}
                                        </>
                                    ),
                                },
                            }}
                        />
                    )}
                />
            )}
        />
    );
}
