"use client";

import { CalendarDays, Coins } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Progress } from "@/components/ui/progress";
import { useDemoStore } from "@/store/demo-store";

const typeLabel = {
  daily: "Diaria",
  weekly: "Semanal",
  monthly: "Mensual",
};

export default function ChallengesPage() {
  const missions = useDemoStore((state) => state.missions);

  return (
    <AppShell>
      <div className="px-5 py-6">
        <h1 className="text-3xl font-black">Desafios</h1>
        <p className="mt-1 text-stone-500">Misiones diarias, semanales y mensuales.</p>
        <div className="mt-6 grid gap-4">
          {missions.map((mission) => (
            <article className="rounded-lg bg-white p-5 shadow-sm" key={mission.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-800">
                    {typeLabel[mission.type]}
                  </span>
                  <h2 className="mt-3 text-xl font-black">{mission.name}</h2>
                  <p className="mt-1 text-sm text-stone-500">{mission.description}</p>
                </div>
                <div className="rounded-lg bg-amber-100 p-3 text-amber-900">
                  <Coins className="size-6" />
                </div>
              </div>
              <Progress className="mt-5" value={(mission.progress / mission.goal) * 100} />
              <div className="mt-3 flex items-center justify-between text-sm font-semibold text-stone-500">
                <span>{mission.progress}/{mission.goal}</span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="size-4" /> {mission.expiresAt}
                </span>
                <span>+{mission.rewardPoints} pts</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
