"use client";

import { Plus, Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Reward } from "@/lib/data";
import { useDemoStore } from "@/store/demo-store";

const emptyReward: Reward = {
  id: "",
  name: "",
  description: "",
  image: "Gift",
  cost: 900,
  stock: 10,
};

export default function AdminRewardsPage() {
  const { rewards, addReward, updateReward } = useDemoStore();
  const [draft, setDraft] = useState<Reward>(emptyReward);

  function saveReward(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) return;

    if (draft.id) {
      updateReward(draft);
    } else {
      addReward({ ...draft, id: crypto.randomUUID() });
    }

    setDraft(emptyReward);
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Gestion de recompensas</h1>
      <form className="mt-6 grid gap-3 rounded-lg bg-white p-4 shadow-sm" onSubmit={saveReward}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Nombre" value={draft.name} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, image: e.target.value })} placeholder="Icono lucide, ej: Gift" value={draft.image} />
        </div>
        <textarea className="min-h-24 rounded-lg border border-stone-200 p-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Descripcion" value={draft.description} />
        <div className="grid gap-3 sm:grid-cols-3">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" min={0} onChange={(e) => setDraft({ ...draft, cost: Number(e.target.value) })} placeholder="Costo" type="number" value={draft.cost} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" min={0} onChange={(e) => setDraft({ ...draft, stock: Number(e.target.value) })} placeholder="Stock" type="number" value={draft.stock ?? 0} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, expiresAt: e.target.value })} placeholder="Vencimiento opcional" value={draft.expiresAt ?? ""} />
        </div>
        <Button type="submit">
          {draft.id ? <Save className="size-4" /> : <Plus className="size-4" />}
          {draft.id ? "Guardar cambios" : "Crear recompensa"}
        </Button>
      </form>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {rewards.map((reward) => (
          <article className="rounded-lg bg-white p-4 shadow-sm" key={reward.id}>
            <h2 className="font-black">{reward.name}</h2>
            <p className="text-sm text-stone-500">{reward.description}</p>
            <div className="mt-3 flex items-center justify-between gap-3 text-sm font-semibold">
              <span>{reward.cost} puntos</span>
              <Button onClick={() => setDraft(reward)} size="sm" type="button" variant="outline">
                Editar
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
