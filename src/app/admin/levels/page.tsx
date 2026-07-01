"use client";

import { Plus, Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { iconMap, Level } from "@/lib/data";
import { useDemoStore } from "@/store/demo-store";

const emptyLevel: Level = {
  id: "",
  name: "",
  icon: "Medal",
  minPoints: 0,
  color: "#168a5b",
  benefits: [],
};

export default function AdminLevelsPage() {
  const { levels, addLevel, updateLevel } = useDemoStore();
  const [draft, setDraft] = useState<Level>(emptyLevel);
  const [benefits, setBenefits] = useState("");

  function editLevel(level: Level) {
    setDraft(level);
    setBenefits(level.benefits.join(", "));
  }

  function saveLevel(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const nextLevel = {
      ...draft,
      benefits: benefits
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    if (draft.id) {
      updateLevel(nextLevel);
    } else {
      addLevel({ ...nextLevel, id: crypto.randomUUID() });
    }

    setDraft(emptyLevel);
    setBenefits("");
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Gestion de niveles</h1>
      <form className="mt-6 grid gap-3 rounded-lg bg-white p-4 shadow-sm" onSubmit={saveLevel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Nombre" value={draft.name} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setDraft({ ...draft, icon: e.target.value })} placeholder="Icono lucide" value={draft.icon} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" min={0} onChange={(e) => setDraft({ ...draft, minPoints: Number(e.target.value) })} placeholder="Puntos minimos" type="number" value={draft.minPoints} />
          <input className="h-11 rounded-lg border border-stone-200 px-3" onChange={(e) => setDraft({ ...draft, color: e.target.value })} type="color" value={draft.color} />
          <input className="h-11 rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700" onChange={(e) => setBenefits(e.target.value)} placeholder="Beneficios separados por coma" value={benefits} />
        </div>
        <Button type="submit">
          {draft.id ? <Save className="size-4" /> : <Plus className="size-4" />}
          {draft.id ? "Guardar cambios" : "Crear nivel"}
        </Button>
      </form>

      <div className="mt-6 grid gap-4">
        {levels.map((level) => {
          const Icon = iconMap[level.icon as keyof typeof iconMap] ?? iconMap.Medal;
          return (
            <article className="rounded-lg bg-white p-5 shadow-sm" key={level.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="grid size-12 place-items-center rounded-lg bg-stone-100">
                    <Icon className="size-7" style={{ color: level.color }} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black">{level.name}</h2>
                    <p className="text-sm text-stone-500">Desde {level.minPoints} puntos</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {level.benefits.map((benefit) => (
                        <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-800" key={benefit}>
                          {benefit}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <Button onClick={() => editLevel(level)} size="sm" type="button" variant="outline">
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
