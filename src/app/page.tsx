"use client";

import { Bell, ChevronRight, Flame, Gift, Sparkles, Star } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getLevelProgress, iconMap } from "@/lib/data";
import { formatPoints } from "@/lib/utils";
import { useDemoStore } from "@/store/demo-store";

export default function HomePage() {
  const { restaurant, customer, missions, rewards } = useDemoStore();
  const { profile } = useAuth();
  const displayName = profile?.full_name.split(" ")[0] ?? customer.name;
  const points = profile?.points ?? customer.points;
  const streakWeeks = profile?.current_streak ?? customer.streakWeeks;
  const level = getLevelProgress(points);
  const mainMission = missions[0];
  const LevelIcon = iconMap[level.current.icon as keyof typeof iconMap];

  return (
    <AppShell>
      <section
        className="relative min-h-[270px] overflow-hidden bg-stone-900 px-5 pb-7 pt-5 text-white sm:rounded-b-[28px]"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.72)), url(${restaurant.banner})`,
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid size-12 place-items-center rounded-lg bg-white text-lg font-black text-emerald-800">
              {restaurant.logo}
            </div>
            <div>
              <p className="text-sm text-white/75">Hola, {displayName}</p>
              <h1 className="text-2xl font-black">{restaurant.name}</h1>
            </div>
          </div>
          <Button aria-label="Notificaciones" size="icon" variant="secondary">
            <Bell className="size-5" />
          </Button>
        </header>

        <div className="mt-10 grid gap-4 rounded-lg bg-white/95 p-4 text-stone-950 shadow-xl sm:grid-cols-[1fr_auto]">
          <div>
            <div className="flex items-center gap-2">
              <LevelIcon className="size-5" style={{ color: level.current.color }} />
              <strong>Nivel {level.current.name}</strong>
            </div>
            <div className="mt-3 flex items-end justify-between gap-3">
              <span className="text-3xl font-black">{formatPoints(points)}</span>
              <span className="text-sm text-stone-500">{level.pointsToNext} pts para {level.next.name}</span>
            </div>
            <Progress className="mt-3" value={level.progress} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:w-48">
            <div className="rounded-lg bg-emerald-50 p-3">
              <Flame className="size-5 text-orange-600" />
              <strong className="block text-xl">{streakWeeks}</strong>
              <span className="text-xs text-stone-500">semanas</span>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <Star className="size-5 text-amber-600" />
              <strong className="block text-xl">{level.progress}%</strong>
              <span className="text-xs text-stone-500">avance</span>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-6 px-5 py-6">
        <section className="rounded-lg bg-emerald-800 p-5 text-white shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-emerald-100">Objetivo principal</p>
              <h2 className="mt-1 text-xl font-black">{mainMission.name}</h2>
              <p className="mt-2 text-sm text-emerald-50">{mainMission.description}</p>
            </div>
            <Sparkles className="size-7 shrink-0 text-amber-300" />
          </div>
          <Progress
            className="mt-4 bg-emerald-950/50 [&>div]:bg-amber-300"
            value={(mainMission.progress / mainMission.goal) * 100}
          />
          <p className="mt-2 text-sm text-emerald-100">
            Te faltan {mainMission.goal - mainMission.progress} visitas para completarla
          </p>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black">Misiones activas</h2>
            <a className="flex items-center text-sm font-bold text-emerald-700" href="/challenges">
              Ver todas <ChevronRight className="size-4" />
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {missions.slice(0, 3).map((mission) => (
              <article className="rounded-lg bg-white p-4 shadow-sm" key={mission.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-black">{mission.name}</h3>
                    <p className="mt-1 text-sm text-stone-500">{mission.description}</p>
                  </div>
                  <span className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-black text-amber-800">
                    +{mission.rewardPoints}
                  </span>
                </div>
                <Progress className="mt-4" value={(mission.progress / mission.goal) * 100} />
                <p className="mt-2 text-xs font-semibold text-stone-500">
                  {mission.progress}/{mission.goal} · vence {mission.expiresAt}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-black">Recompensas cercanas</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {rewards.slice(0, 3).map((reward) => {
              const Icon = iconMap[reward.image as keyof typeof iconMap] ?? Gift;
              return (
                <article className="rounded-lg bg-white p-4 shadow-sm" key={reward.id}>
                  <Icon className="size-8 text-emerald-700" />
                  <h3 className="mt-3 font-black">{reward.name}</h3>
                  <p className="text-sm text-stone-500">{reward.cost} pts</p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
