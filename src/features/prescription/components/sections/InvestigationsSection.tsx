import SimpleListSection from "./SimpleListSection";
import { useInvestigationMutations } from "../../hooks/usePrescription";
import type { PxInvestigation } from "@/types/api";

interface Props { pxId: string; items: PxInvestigation[]; readonly?: boolean; }

export default function InvestigationsSection({ pxId, items, readonly }: Props) {
    const raw = useInvestigationMutations(pxId);
    const mutations = {
        add: { mutateAsync: (d: { text: string; sortOrder: number }) => raw.add.mutateAsync({ investigationName: d.text, sortOrder: d.sortOrder }), isPending: raw.add.isPending },
        update: { mutateAsync: (d: { id: string; data: { text: string } }) => raw.update.mutateAsync({ id: d.id, data: { investigationName: d.data.text } }), isPending: raw.update.isPending },
        remove: { mutateAsync: (id: string) => raw.remove.mutateAsync(id), isPending: raw.remove.isPending },
    };
    return <SimpleListSection title="Investigations (I/X)" items={items} getLabel={(i) => i.investigationName} fieldLabel="Investigation" mutations={mutations} readonly={readonly} />;
}
