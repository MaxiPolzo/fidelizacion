import { supabase } from "@/lib/supabase";
import { makeRedemptionCode } from "@/lib/utils";

export type DbReward = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  image_icon: string;
  cost: number;
  stock: number | null;
  expires_at: string | null;
  is_active: boolean;
};

export type DbRedemption = {
  id: string;
  restaurant_id: string;
  user_id: string;
  reward_id: string;
  code: string;
  status: "pending" | "used" | "expired" | "cancelled";
  created_at: string;
  validated_at: string | null;
  validated_by: string | null;
  rewards?: Pick<DbReward, "name" | "description" | "image_icon" | "cost"> | null;
};

export async function findRedemptionByCode(code: string) {
  const normalized = code.trim().toUpperCase();

  const { data, error } = await supabase
    .from("redemptions")
    .select("*, rewards(name, description, image_icon, cost)")
    .eq("code", normalized)
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: "Codigo no encontrado" };
  }

  return { redemption: data as DbRedemption };
}

export async function createRedemption(params: {
  reward: DbReward;
  userId: string;
  currentPoints: number;
}) {
  const { reward, userId, currentPoints } = params;

  if (currentPoints < reward.cost) {
    return { error: "Puntos insuficientes" };
  }

  if (reward.stock === 0) {
    return { error: "Sin stock disponible" };
  }

  const code = makeRedemptionCode();

  const { data: redemption, error: redemptionError } = await supabase
    .from("redemptions")
    .insert({
      restaurant_id: reward.restaurant_id,
      user_id: userId,
      reward_id: reward.id,
      code,
      status: "pending",
    })
    .select("*, rewards(name, description, image_icon, cost)")
    .single();

  if (redemptionError) {
    return { error: redemptionError.message };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ points: currentPoints - reward.cost })
    .eq("id", userId);

  if (profileError) {
    return { error: profileError.message };
  }

  if (typeof reward.stock === "number") {
    await supabase
      .from("rewards")
      .update({ stock: Math.max(reward.stock - 1, 0) })
      .eq("id", reward.id);
  }

  return { redemption: redemption as DbRedemption };
}

export async function validateRedemptionCode(code: string, employeeId: string) {
  const normalized = code.trim().toUpperCase();

  const { data: redemption, error: findError } = await supabase
    .from("redemptions")
    .select("id, status")
    .eq("code", normalized)
    .maybeSingle();

  if (findError) {
    return { ok: false, message: findError.message };
  }

  if (!redemption) {
    return { ok: false, message: "Codigo no encontrado" };
  }

  if (redemption.status !== "pending") {
    return { ok: false, message: "Codigo utilizado" };
  }

  const { error: updateError } = await supabase
    .from("redemptions")
    .update({
      status: "used",
      validated_at: new Date().toISOString(),
      validated_by: employeeId,
    })
    .eq("id", redemption.id)
    .eq("status", "pending");

  if (updateError) {
    return { ok: false, message: updateError.message };
  }

  return { ok: true, message: "Codigo canjeado" };
}
