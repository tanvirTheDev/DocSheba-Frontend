/**
 * BMI calculation utilities — mirrors backend calcBmi logic exactly.
 * Uses feet/inches for height (matching backend BmiRecord model).
 */

export interface BmiResult {
    bmiValue: number;
    bmiClass: string;
    idealWeightKg: number;
}

/**
 * Calculate BMI, class, and ideal weight.
 * Returns null if height is 0 or not provided.
 */
export function calcBmi(
    weightKg: number,
    heightFeet: number,
    heightInches: number,
): BmiResult | null {
    const totalInches = heightFeet * 12 + heightInches;
    const heightM = totalInches * 0.0254;
    if (heightM <= 0) return null;

    const bmi = weightKg / (heightM * heightM);

    let bmiClass = "Underweight";
    if (bmi >= 30) bmiClass = "Obese";
    else if (bmi >= 25) bmiClass = "Overweight";
    else if (bmi >= 18.5) bmiClass = "Normal";

    // Devine formula ideal body weight (simplified)
    const idealWeightKg = parseFloat((50 + 2.3 * (totalInches - 60)).toFixed(1));

    return {
        bmiValue: parseFloat(bmi.toFixed(1)),
        bmiClass,
        idealWeightKg,
    };
}

export function bmiClassColor(bmiClass: string | null): "success" | "warning" | "error" | "default" {
    switch (bmiClass) {
        case "Normal": return "success";
        case "Overweight": return "warning";
        case "Obese": return "error";
        default: return "default";
    }
}
