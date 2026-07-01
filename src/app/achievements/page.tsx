"use client";

import { Lock } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { iconMap } from "@/lib/data";
import { useDemoStore } from "@/store/demo-store";

export default function AchievementsPage() {
  const achievements = useDemoStore((state) => state.achievements);

  return (
    <AppShell>
      <div className="px-5 py-6">
        <h1 className="text-3xl font-black">Logros</h1>
        <p className="mt-1 text-stone-500">Insignias desbloqueadas y proximos hitos.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {achievements.map((achievement) => {
            const Icon = iconMap[achievement.badge as keyof typeof iconMap] ?? Lock;
            return (
              <article
                className={`rounded-lg bg-white p-5 shadow-sm ${achievement.unlocked ? "" : "opacity-50 grayscale"}`}
                key={achievement.id}
              >
                <div className="flex items-start gap-4">
                  <div className="grid size-14 place-items-center rounded-lg bg-amber-100">
                    {achievement.unlocked ? (
                      <Icon className="size-8 text-amber-700" />
                    ) : (
                      <Lock className="size-7 text-stone-500" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-black">
                      {achievement.unlocked ? achievement.name : "Logro oculto"}
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">{achievement.description}</p>
                    <p className="mt-3 text-sm font-black text-emerald-700">{achievement.reward}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
