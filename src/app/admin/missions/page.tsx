"use client";

import { Plus, Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Mission, MissionType } from "@/lib/data";
import { useDemoStore } from "@/store/demo-store";

const emptyMission: Mission = {
  id: "",
  name: "",
  description: "",
  type: "weekly",
  goal: 1,
  progress: 0,
  rewardPoints: 100,
  expiresAt: "7 dias",
};

export default function AdminMissionsPage() {
  const { missions, addMission, updateMission } = useDemoStore();
  const [draft, setDraft] = useState<Mission>(emptyMission);

  function saveMission(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) return;

    if (draft.id) {
      updateMission(draft);
    } else {
      addMission({ ...draft, id: crypto.randomUUID() });
    }

    setDraft(emptyMission);
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Gestion de misiones</h1>
      <form className="mt-6 grid gap-3 rounded-lg bg-white p-4 shadow-sm" onSubmit={saveMission}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Nombre" value={draft.name} />
          <select className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, type: e.target.value as MissionType })} value={draft.type}>
            <option value="daily">Diaria</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensual</option>
          </select>
        </div>
        <textarea className="min-h-24 rounded-lg border border-stone-200 p-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Descripcion" value={draft.description} />
        <div className="grid gap-3 sm:grid-cols-3">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" min={1} onChange={(e) => setDraft({ ...draft, goal: Number(e.target.value) })} placeholder="Objetivo" type="number" value={draft.goal} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" min={0} onChange={(e) => setDraft({ ...draft, rewardPoints: Number(e.target.value) })} placeholder="Puntos" type="number" value={draft.rewardPoints} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, expiresAt: e.target.value })} placeholder="Vencimiento" value={draft.expiresAt} />
        </div>
        <Button type="submit">
          {draft.id ? <Save className="size-4" /> : <Plus className="size-4" />}
          {draft.id ? "Guardar cambios" : "Crear mision"}
        </Button>
      </form>

      <div className="mt-5 grid gap-3">
        {missions.map((mission) => (
          <article className="rounded-lg bg-white p-4 shadow-sm" key={mission.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-black">{mission.name}</h2>
                <p className="text-sm text-stone-500">{mission.description}</p>
              </div>
              <Button onClick={() => setDraft(mission)} type="button" variant="outline">
                Editar
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
