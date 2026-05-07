import SimpleListSection from "./SimpleListSection";
import { useDiagnosisMutations } from "../../hooks/usePrescription";
import type { PxDiagnosis } from "@/types/api";

interface Props { pxId: string; items: PxDiagnosis[]; readonly?: boolean; }

export default function DiagnosesSection({ pxId, items, readonly }: Props) {
    const raw = useDiagnosisMutations(pxId);
    const mutations = {
        add: { mutateAsync: (d: { text: string; sortOrder: number }) => raw.add.mutateAsync({ diagnosisText: d.text, sortOrder: d.sortOrder }), isPending: raw.add.isPending },
        update: { mutateAsync: (d: { id: string; data: { text: string } }) => raw.update.mutateAsync({ id: d.id, data: { diagnosisText: d.data.text } }), isPending: raw.update.isPending },
        remove: { mutateAsync: (id: string) => raw.remove.mutateAsync(id), isPending: raw.remove.isPending },
    };
    return <SimpleListSection title="Diagnoses (D/X)" items={items} getLabel={(i) => i.diagnosisText} fieldLabel="Diagnosis" mutations={mutations} readonly={readonly} />;
}
