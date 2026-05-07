import SimpleListSection from "./SimpleListSection";
import { useNoteMutations } from "../../hooks/usePrescription";
import type { PxNote } from "@/types/api";

interface Props { pxId: string; items: PxNote[]; readonly?: boolean; }

export default function NotesSection({ pxId, items, readonly }: Props) {
    const raw = useNoteMutations(pxId);
    const mutations = {
        add: { mutateAsync: (d: { text: string; sortOrder: number }) => raw.add.mutateAsync({ noteText: d.text, sortOrder: d.sortOrder }), isPending: raw.add.isPending },
        update: { mutateAsync: (d: { id: string; data: { text: string } }) => raw.update.mutateAsync({ id: d.id, data: { noteText: d.data.text } }), isPending: raw.update.isPending },
        remove: { mutateAsync: (id: string) => raw.remove.mutateAsync(id), isPending: raw.remove.isPending },
    };
    return <SimpleListSection title="Notes" items={items} getLabel={(i) => i.noteText} fieldLabel="Note" mutations={mutations} readonly={readonly} />;
}
