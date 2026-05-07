import SimpleListSection from "./SimpleListSection";
import { usePlanMutations } from "../../hooks/usePrescription";
import type { PxPlan } from "@/types/api";

interface Props { pxId: string; items: PxPlan[]; readonly?: boolean; }

export default function PlansSection({ pxId, items, readonly }: Props) {
    const raw = usePlanMutations(pxId);
    const mutations = {
        add: { mutateAsync: (d: { text: string; sortOrder: number }) => raw.add.mutateAsync({ planText: d.text, sortOrder: d.sortOrder }), isPending: raw.add.isPending },
        update: { mutateAsync: (d: { id: string; data: { text: string } }) => raw.update.mutateAsync({ id: d.id, data: { planText: d.data.text } }), isPending: raw.update.isPending },
        remove: { mutateAsync: (id: string) => raw.remove.mutateAsync(id), isPending: raw.remove.isPending },
    };
    return <SimpleListSection title="Plans" items={items} getLabel={(i) => i.planText} fieldLabel="Plan" mutations={mutations} readonly={readonly} />;
}
