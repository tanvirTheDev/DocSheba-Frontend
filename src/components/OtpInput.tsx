import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { Box, FormHelperText, FormLabel, Stack } from "@mui/material";
import { palette, radius } from "@/theme/tokens";

interface Props {
    /** Number of digit boxes — default 6 */
    length?: number;
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
    helperText?: string;
    label?: string;
    disabled?: boolean;
    /** Passed to the first hidden input for form submission */
    name?: string;
    id?: string;
}

/**
 * Accessible 6-digit OTP input.
 * - Auto-advances focus on digit entry
 * - Retreats on Backspace
 * - Handles full-code paste
 * - Keyboard: only digits + Backspace + navigation keys accepted
 * - Works as a controlled component; exposes value as a single string
 */
export default function OtpInput({
    length = 6,
    value,
    onChange,
    error = false,
    helperText,
    label = "Verification code",
    disabled = false,
    name,
    id,
}: Props) {
    const boxes = Array.from({ length });
    const refs = useRef<(HTMLInputElement | null)[]>([]);
    const labelId = id ?? "otp-label";

    const chars = value.split("").slice(0, length);

    const updateAt = (index: number, char: string) => {
        const next = [...Array.from({ length }, (_, i) => chars[i] ?? "")];
        next[index] = char.replace(/\D/g, "").slice(0, 1);
        onChange(next.join(""));
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            if (chars[index]) {
                updateAt(index, "");
            } else if (index > 0) {
                updateAt(index - 1, "");
                refs.current[index - 1]?.focus();
            }
            return;
        }
        if (e.key === "ArrowLeft" && index > 0) {
            refs.current[index - 1]?.focus();
            return;
        }
        if (e.key === "ArrowRight" && index < length - 1) {
            refs.current[index + 1]?.focus();
            return;
        }
    };

    const handleInput = (index: number, inputValue: string) => {
        const digit = inputValue.replace(/\D/g, "").slice(-1);
        if (!digit) return;
        updateAt(index, digit);
        if (index < length - 1) refs.current[index + 1]?.focus();
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
        if (!pasted) return;
        onChange(pasted.padEnd(length, "").slice(0, length).replace(/\s/g, ""));
        // focus last filled box or the box after
        const focusIdx = Math.min(pasted.length, length - 1);
        refs.current[focusIdx]?.focus();
    };

    const borderColor = error ? palette.danger[500] : palette.grey[300];
    const focusBorderColor = error ? palette.danger[500] : palette.teal[500];
    const focusShadow = error
        ? "0 0 0 3px rgba(239,68,68,0.18)"
        : "0 0 0 3px rgba(28,159,193,0.22)";

    return (
        <Box>
            {label && (
                <FormLabel
                    id={labelId}
                    error={error}
                    sx={{ display: "block", mb: 1, fontSize: "0.875rem", fontWeight: 500 }}
                >
                    {label}
                </FormLabel>
            )}

            <Stack
                direction="row"
                spacing={1}
                role="group"
                aria-labelledby={labelId}
                aria-describedby={helperText ? `${labelId}-helper` : undefined}
            >
                {/* Hidden input to hold the full value for form submit + RHF */}
                <input type="hidden" name={name} value={value} readOnly />

                {boxes.map((_, i) => (
                    <Box
                        key={i}
                        component="input"
                        inputMode="numeric"
                        pattern="\d*"
                        maxLength={1}
                        autoComplete="one-time-code"
                        aria-label={`Digit ${i + 1} of ${length}`}
                        disabled={disabled}
                        ref={(el: HTMLInputElement | null) => {
                            refs.current[i] = el;
                        }}
                        value={chars[i] ?? ""}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleInput(i, e.target.value)
                        }
                        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) =>
                            handleKeyDown(i, e)
                        }
                        onPaste={handlePaste}
                        onFocus={(e: React.FocusEvent<HTMLInputElement>) =>
                            e.target.select()
                        }
                        sx={{
                            width: 44,
                            height: 52,
                            textAlign: "center",
                            fontSize: "1.25rem",
                            fontWeight: 600,
                            fontFamily: "monospace",
                            letterSpacing: 0,
                            border: `1.5px solid ${borderColor}`,
                            borderRadius: `${radius.md}px`,
                            outline: "none",
                            background: palette.white,
                            color: palette.grey[800],
                            transition: "border-color 150ms, box-shadow 150ms",
                            cursor: disabled ? "not-allowed" : "text",
                            opacity: disabled ? 0.5 : 1,
                            "&:focus": {
                                borderColor: focusBorderColor,
                                boxShadow: focusShadow,
                            },
                            // show filled boxes with a teal tint
                            ...(chars[i]
                                ? {
                                      borderColor: error
                                          ? palette.danger[500]
                                          : palette.teal[400],
                                      background: error ? palette.danger[50] : palette.teal[50],
                                  }
                                : {}),
                        }}
                    />
                ))}
            </Stack>

            {helperText && (
                <FormHelperText
                    id={`${labelId}-helper`}
                    error={error}
                    sx={{ mt: 0.75, mx: 0 }}
                >
                    {helperText}
                </FormHelperText>
            )}
        </Box>
    );
}
