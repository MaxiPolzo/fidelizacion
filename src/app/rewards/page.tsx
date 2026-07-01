"use client";

import { CheckCircle2, Gift, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { iconMap, rewards as fallbackRewards } from "@/lib/data";
import { createRedemption, DbRedemption, DbReward } from "@/lib/redemptions";
import { supabase } from "@/lib/supabase";
import { formatPoints } from "@/lib/utils";

export default function RewardsPage() {
  const { profile, user, refreshProfile } = useAuth();
  const [rewards, setRewards] = useState<DbReward[]>([]);
  const [activeRedemption, setActiveRedemption] = useState<DbRedemption | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const points = profile?.points ?? 0;
  const restaurantId = profile?.restaurant_id ?? process.env.NEXT_PUBLIC_RESTAURANT_ID;

  const displayRewards = useMemo(() => {
    if (rewards.length > 0) return rewards;

    return fallbackRewards.map((reward) => ({
      id: reward.id,
      restaurant_id: restaurantId ?? "",
      name: reward.name,
      description: reward.description,
      image_icon: reward.image,
      cost: reward.cost,
      stock: reward.stock ?? null,
      expires_at: reward.expiresAt ?? null,
      is_active: true,
    }));
  }, [restaurantId, rewards]);

  useEffect(() => {
    async function loadData() {
      if (!user || !restaurantId) return;
      setLoading(true);

      const [{ data: rewardRows }, { data: pendingRows }] = await Promise.all([
        supabase
          .from("rewards")
          .select("*")
          .eq("restaurant_id", restaurantId)
          .eq("is_active", true)
          .order("cost", { ascending: true }),
        supabase
          .from("redemptions")
          .select("*, rewards(name, description, image_icon, cost)")
          .eq("user_id", user.id)
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(1),
      ]);

      setRewards((rewardRows ?? []) as DbReward[]);
      setActiveRedemption(((pendingRows ?? [])[0] as DbRedemption | undefined) ?? null);
      setLoading(false);
    }

    loadData();
  }, [restaurantId, user]);

  useEffect(() => {
    if (!activeRedemption) return;

    const channel = supabase
      .channel(`redemption-${activeRedemption.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "redemptions",
          filter: `id=eq.${activeRedemption.id}`,
        },
        (payload) => {
          const next = payload.new as DbRedemption;
          setActiveRedemption((current) => (current ? { ...current, ...next } : next));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeRedemption]);

  async function onRedeem(reward: DbReward) {
    if (!user || !profile) return;
    setMessage(null);

    const result = await createRedemption({
      reward,
      userId: user.id,
      currentPoints: points,
    });

    if (result.error) {
      setMessage(result.error);
      return;
    }

    if (result.redemption) {
      setActiveRedemption(result.redemption);
      await refreshProfile();
    }
  }

  async function closeRedemption() {
    if (!activeRedemption) return;

    if (activeRedemption.status !== "pending") {
      await supabase.from("redemptions").delete().eq("id", activeRedemption.id);
    }

    setActiveRedemption(null);
  }

  const used = activeRedemption?.status === "used";

  return (
    <AppShell>
      <div className="px-5 py-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black">Recompensas</h1>
            <p className="mt-1 text-stone-500">{formatPoints(points)} puntos disponibles</p>
          </div>
          <Gift className="size-8 text-emerald-700" />
        </div>

        {message && (
          <div className="mt-5 rounded-lg bg-rose-50 p-4 text-sm font-semibold text-rose-700">
            {message}
          </div>
        )}

        {activeRedemption && (
          <section className="fixed inset-0 z-30 grid place-items-center bg-stone-950/60 p-5">
            <div className="w-full max-w-md rounded-lg bg-white p-6 text-center shadow-xl">
              <button
                aria-label="Cerrar codigo"
                className="ml-auto grid size-9 place-items-center rounded-lg hover:bg-stone-100"
                onClick={closeRedemption}
                type="button"
              >
                <X className="size-5" />
              </button>
              {used ? (
                <>
                  <CheckCircle2 className="mx-auto size-14 text-emerald-700" />
                  <h2 className="mt-4 text-2xl font-black">Codigo utilizado</h2>
                  <p className="mt-2 text-sm text-stone-500">Fue canjeado con exito. Ya podes cerrar esta pantalla.</p>
                  <Button className="mt-6 w-full" onClick={closeRedemption}>
                    Cerrar codigo
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm font-black text-emerald-700">Mostra este codigo al trabajador</p>
                  <h2 className="mt-4 break-all rounded-lg bg-stone-100 p-5 text-4xl font-black tracking-widest">
                    {activeRedemption.code}
                  </h2>
                  <p className="mt-4 text-sm text-stone-500">
                    El trabajador debe ingresarlo desde su panel admin para canjearlo.
                  </p>
                </>
              )}
            </div>
          </section>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {displayRewards.map((reward) => {
            const Icon = iconMap[reward.image_icon as keyof typeof iconMap] ?? Gift;
            const disabled = loading || points < reward.cost || reward.stock === 0 || Boolean(activeRedemption);

            return (
              <article className="rounded-lg bg-white p-5 shadow-sm" key={reward.id}>
                <div className="flex items-start justify-between">
                  <div className="grid size-14 place-items-center rounded-lg bg-emerald-50">
                    <Icon className="size-8 text-emerald-700" />
                  </div>
                  <span className="rounded-lg bg-stone-100 px-2 py-1 text-xs font-black">
                    {reward.cost} pts
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-black">{reward.name}</h2>
                <p className="mt-1 text-sm text-stone-500">{reward.description}</p>
                <div className="mt-4 flex items-center justify-between text-sm text-stone-500">
                  <span>Stock {reward.stock ?? "sin limite"}</span>
                  {reward.expires_at && <span>vence {new Date(reward.expires_at).toLocaleDateString("es-AR")}</span>}
                </div>
                <Button className="mt-4 w-full" disabled={disabled} onClick={() => onRedeem(reward)}>
                  Canjear
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
