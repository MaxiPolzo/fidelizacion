"use client";

import { create } from "zustand";
import {
  Achievement,
  Level,
  Mission,
  Redemption,
  Restaurant,
  Reward,
  achievements as seedAchievements,
  customer as seedCustomer,
  levels as seedLevels,
  missions as seedMissions,
  redemptions as seedRedemptions,
  restaurant as seedRestaurant,
  rewards as seedRewards,
} from "@/lib/data";
import { makeRedemptionCode } from "@/lib/utils";

type Customer = typeof seedCustomer;

type DemoState = {
  restaurant: Restaurant;
  customer: Customer;
  levels: Level[];
  missions: Mission[];
  rewards: Reward[];
  achievements: Achievement[];
  redemptions: Redemption[];
  redeemReward: (reward: Reward) => { ok: boolean; message: string; code?: string };
  validateCode: (code: string, employee: string) => { ok: boolean; message: string };
  updateMission: (mission: Mission) => void;
  addMission: (mission: Mission) => void;
  updateReward: (reward: Reward) => void;
  addReward: (reward: Reward) => void;
  updateLevel: (level: Level) => void;
  addLevel: (level: Level) => void;
  updateAchievement: (achievement: Achievement) => void;
  addAchievement: (achievement: Achievement) => void;
  updateRestaurant: (restaurant: Restaurant) => void;
};

export const useDemoStore = create<DemoState>((set, get) => ({
  restaurant: seedRestaurant,
  customer: seedCustomer,
  levels: seedLevels,
  missions: seedMissions,
  rewards: seedRewards,
  achievements: seedAchievements,
  redemptions: seedRedemptions,
  redeemReward: (reward) => {
    const { customer, redemptions } = get();

    if (customer.points < reward.cost) {
      return { ok: false, message: "Puntos insuficientes" };
    }

    const code = makeRedemptionCode();
    const redemption: Redemption = {
      id: crypto.randomUUID(),
      rewardId: reward.id,
      rewardName: reward.name,
      code,
      status: "Pendiente",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    set({
      customer: { ...customer, points: customer.points - reward.cost },
      redemptions: [redemption, ...redemptions],
      rewards: get().rewards.map((item) =>
        item.id === reward.id && typeof item.stock === "number"
          ? { ...item, stock: Math.max(item.stock - 1, 0) }
          : item,
      ),
    });

    return { ok: true, message: "Canje generado", code };
  },
  validateCode: (rawCode, employee) => {
    const code = rawCode.trim().toUpperCase();
    const redemption = get().redemptions.find((item) => item.code === code);

    if (!redemption) {
      return { ok: false, message: "El codigo no existe" };
    }

    if (redemption.status !== "Pendiente") {
      return { ok: false, message: `El canje esta ${redemption.status.toLowerCase()}` };
    }

    set({
      redemptions: get().redemptions.map((item) =>
        item.id === redemption.id
          ? {
              ...item,
              status: "Utilizada",
              validatedAt: new Date().toISOString(),
              employee,
            }
          : item,
      ),
    });

    return { ok: true, message: "Canje validado correctamente" };
  },
  updateMission: (mission) =>
    set({ missions: get().missions.map((item) => (item.id === mission.id ? mission : item)) }),
  addMission: (mission) => set({ missions: [mission, ...get().missions] }),
  updateReward: (reward) =>
    set({ rewards: get().rewards.map((item) => (item.id === reward.id ? reward : item)) }),
  addReward: (reward) => set({ rewards: [reward, ...get().rewards] }),
  updateLevel: (level) =>
    set({ levels: get().levels.map((item) => (item.id === level.id ? level : item)) }),
  addLevel: (level) => set({ levels: [...get().levels, level].sort((a, b) => a.minPoints - b.minPoints) }),
  updateAchievement: (achievement) =>
    set({
      achievements: get().achievements.map((item) =>
        item.id === achievement.id ? achievement : item,
      ),
    }),
  addAchievement: (achievement) => set({ achievements: [achievement, ...get().achievements] }),
  updateRestaurant: (restaurant) => set({ restaurant }),
}));
