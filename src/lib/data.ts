import {
  Award,
  BadgeCheck,
  CakeSlice,
  Coffee,
  Crown,
  Flame,
  Gem,
  Gift,
  Handshake,
  Medal,
  Pizza,
  Rocket,
  Salad,
  Sparkles,
  Star,
  Trophy,
  Utensils,
} from "lucide-react";

export type MissionType = "daily" | "weekly" | "monthly";
export type RedemptionStatus = "Pendiente" | "Utilizada" | "Expirada" | "Cancelada";

export type Restaurant = {
  id: string;
  name: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  banner: string;
  pointsRules: { action: string; points: number }[];
};

export type Level = {
  id: string;
  name: string;
  icon: string;
  minPoints: number;
  color: string;
  benefits: string[];
};

export type Mission = {
  id: string;
  name: string;
  description: string;
  type: MissionType;
  goal: number;
  progress: number;
  rewardPoints: number;
  expiresAt: string;
};

export type Reward = {
  id: string;
  name: string;
  description: string;
  image: string;
  cost: number;
  stock?: number;
  expiresAt?: string;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  badge: string;
  reward: string;
  unlocked: boolean;
};

export type Redemption = {
  id: string;
  rewardId: string;
  rewardName: string;
  code: string;
  status: RedemptionStatus;
  createdAt: string;
  validatedAt?: string;
  employee?: string;
};

export const iconMap = {
  Award,
  BadgeCheck,
  CakeSlice,
  Coffee,
  Crown,
  Flame,
  Gem,
  Gift,
  Handshake,
  Medal,
  Pizza,
  Rocket,
  Salad,
  Sparkles,
  Star,
  Trophy,
  Utensils,
};

export const restaurant: Restaurant = {
  id: "verde-bistro",
  name: "Verde Bistro",
  logo: "VB",
  primaryColor: "#168a5b",
  secondaryColor: "#f4b942",
  banner:
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80",
  pointsRules: [
    { action: "Compra realizada", points: 100 },
    { action: "Reserva confirmada", points: 45 },
    { action: "Referir amigo", points: 300 },
    { action: "Completar mision", points: 150 },
  ],
};

export const customer = {
  id: "user-1",
  name: "Mica",
  email: "mica@example.com",
  phone: "+54 11 5555 0110",
  joinedAt: "2026-02-14",
  points: 2840,
  streakWeeks: 4,
};

export const levels: Level[] = [
  {
    id: "bronze",
    name: "Bronce",
    icon: "Medal",
    minPoints: 0,
    color: "#ba7a45",
    benefits: ["Descuentos sorpresa", "Misiones semanales"],
  },
  {
    id: "silver",
    name: "Plata",
    icon: "Award",
    minPoints: 1200,
    color: "#8b96a8",
    benefits: ["Prioridad en reservas", "Regalo de cumpleanos"],
  },
  {
    id: "gold",
    name: "Oro",
    icon: "Crown",
    minPoints: 3000,
    color: "#d89b19",
    benefits: ["Postre mensual", "Eventos privados"],
  },
  {
    id: "diamond",
    name: "Diamante",
    icon: "Gem",
    minPoints: 6500,
    color: "#2ea6ff",
    benefits: ["Menu degustacion", "Mesa preferencial"],
  },
];

export const missions: Mission[] = [
  {
    id: "fan-week",
    name: "Fan de la Semana",
    description: "Visita el restaurante 3 veces esta semana.",
    type: "weekly",
    goal: 3,
    progress: 1,
    rewardPoints: 420,
    expiresAt: "Domingo",
  },
  {
    id: "green-lunch",
    name: "Almuerzo Verde",
    description: "Prueba dos platos vegetarianos.",
    type: "monthly",
    goal: 2,
    progress: 1,
    rewardPoints: 300,
    expiresAt: "30 Jun",
  },
  {
    id: "bring-friend",
    name: "Mesa Compartida",
    description: "Invita a un amigo que venga por primera vez.",
    type: "monthly",
    goal: 1,
    progress: 0,
    rewardPoints: 500,
    expiresAt: "15 Jul",
  },
  {
    id: "daily-coffee",
    name: "Cafe de Hoy",
    description: "Suma una bebida a tu pedido.",
    type: "daily",
    goal: 1,
    progress: 0,
    rewardPoints: 90,
    expiresAt: "Hoy",
  },
];

export const rewards: Reward[] = [
  {
    id: "free-coffee",
    name: "Cafe gratis",
    description: "Cualquier cafe de la carta.",
    image: "Coffee",
    cost: 650,
    stock: 18,
  },
  {
    id: "dessert",
    name: "Postre de la casa",
    description: "Canjeable con una comida principal.",
    image: "CakeSlice",
    cost: 1350,
    stock: 9,
  },
  {
    id: "discount",
    name: "20% de descuento",
    description: "Para mesas de hasta cuatro personas.",
    image: "Gift",
    cost: 2200,
    stock: 12,
    expiresAt: "31 Jul",
  },
  {
    id: "special-menu",
    name: "Menu especial",
    description: "Experiencia de temporada para miembros Oro.",
    image: "Utensils",
    cost: 4200,
    stock: 4,
  },
];

export const achievements: Achievement[] = [
  {
    id: "first-order",
    name: "Primer Pedido",
    description: "Hiciste tu primera compra.",
    badge: "BadgeCheck",
    reward: "120 puntos",
    unlocked: true,
  },
  {
    id: "frequent",
    name: "Cliente Frecuente",
    description: "Cinco visitas en un mes.",
    badge: "Flame",
    reward: "Cafe gratis",
    unlocked: true,
  },
  {
    id: "explorer",
    name: "Explorador",
    description: "Probaste platos de tres categorias.",
    badge: "Rocket",
    reward: "300 puntos",
    unlocked: false,
  },
  {
    id: "ambassador",
    name: "Embajador",
    description: "Referiste a tres amigos.",
    badge: "Handshake",
    reward: "Postre premium",
    unlocked: false,
  },
  {
    id: "fanatic",
    name: "Fanatico",
    description: "Doce semanas de racha.",
    badge: "Trophy",
    reward: "Menu especial",
    unlocked: false,
  },
];

export const redemptions: Redemption[] = [
  {
    id: "red-1",
    rewardId: "free-coffee",
    rewardName: "Cafe gratis",
    code: "RW-92817-KQ",
    status: "Pendiente",
    createdAt: "2026-06-18",
  },
];

export function getLevelProgress(points: number) {
  const current = [...levels].reverse().find((level) => points >= level.minPoints) ?? levels[0];
  const next = levels.find((level) => level.minPoints > points) ?? current;
  const span = Math.max(next.minPoints - current.minPoints, 1);
  const progress = current.id === next.id ? 100 : ((points - current.minPoints) / span) * 100;

  return {
    current,
    next,
    progress: Math.min(Math.round(progress), 100),
    pointsToNext: Math.max(next.minPoints - points, 0),
  };
}
