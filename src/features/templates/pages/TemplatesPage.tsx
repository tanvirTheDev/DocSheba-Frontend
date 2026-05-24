/**
 * TemplatesPage — hub with 4 tabs.
 * Reduces repetitive typing for doctors. Templates can be shared clinic-wide.
 */

import { useState } from "react";
import { Box, Tab, Tabs } from "@mui/material";
import PageHeader from "@/components/PageHeader";
import AdviceTemplateTab from "../components/AdviceTemplateTab";
import DrugTemplateTab from "../components/DrugTemplateTab";
import TreatmentTemplateTab from "../components/TreatmentTemplateTab";
import PrescriptionTemplateTab from "../components/PrescriptionTemplateTab";

type TabKey = "advice" | "drug" | "treatment" | "prescription";

export default function TemplatesPage() {
    const [tab, setTab] = useState<TabKey>("advice");

    return (
        <Box maxWidth={900}>
            <PageHeader
                title="Templates"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Templates" },
                ]}
            />

            <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
                <Tabs
                    value={tab}
                    onChange={(_, v: TabKey) => setTab(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    <Tab label="Advice" value="advice" />
                    <Tab label="Drug" value="drug" />
                    <Tab label="Treatment" value="treatment" />
                    <Tab label="Prescription" value="prescription" />
                </Tabs>
            </Box>

            {tab === "advice" && <AdviceTemplateTab />}
            {tab === "drug" && <DrugTemplateTab />}
            {tab === "treatment" && <TreatmentTemplateTab />}
            {tab === "prescription" && <PrescriptionTemplateTab />}
        </Box>
    );
}
