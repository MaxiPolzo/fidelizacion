"use client";

import { Plus, Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Achievement, iconMap } from "@/lib/data";
import { useDemoStore } from "@/store/demo-store";

const emptyAchievement: Achievement = {
  id: "",
  name: "",
  description: "",
  badge: "Trophy",
  reward: "",
  unlocked: false,
};

export default function AdminAchievementsPage() {
  const { achievements, addAchievement, updateAchievement } = useDemoStore();
  const [draft, setDraft] = useState<Achievement>(emptyAchievement);

  function saveAchievement(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) return;

    if (draft.id) {
      updateAchievement(draft);
    } else {
      addAchievement({ ...draft, id: crypto.randomUUID() });
    }

    setDraft(emptyAchievement);
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Gestion de logros</h1>
      <form className="mt-6 grid gap-3 rounded-lg bg-white p-4 shadow-sm" onSubmit={saveAchievement}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Nombre" value={draft.name} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, badge: e.target.value })} placeholder="Icono lucide" value={draft.badge} />
        </div>
        <textarea className="min-h-24 rounded-lg border border-stone-200 p-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Descripcion" value={draft.description} />
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, reward: e.target.value })} placeholder="Recompensa" value={draft.reward} />
          <label className="flex h-11 items-center gap-2 rounded-lg border border-stone-200 px-3 text-sm font-black">
            <input checked={draft.unlocked} onChange={(e) => setDraft({ ...draft, unlocked: e.target.checked })} type="checkbox" />
            Desbloqueado
          </label>
        </div>
        <Button type="submit">
          {draft.id ? <Save className="size-4" /> : <Plus className="size-4" />}
          {draft.id ? "Guardar cambios" : "Crear logro"}
        </Button>
      </form>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {achievements.map((achievement) => {
          const Icon = iconMap[achievement.badge as keyof typeof iconMap] ?? iconMap.Trophy;
          return (
            <article className="rounded-lg bg-white p-4 shadow-sm" key={achievement.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Icon className="size-7 text-amber-700" />
                  <div>
                    <h2 className="font-black">{achievement.name}</h2>
                    <p className="text-sm text-stone-500">{achievement.description}</p>
                    <p className="mt-2 text-sm font-black text-emerald-700">{achievement.reward}</p>
                  </div>
                </div>
                <Button onClick={() => setDraft(achievement)} size="sm" type="button" variant="outline">
                  Editar
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
