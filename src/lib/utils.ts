import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPoints(points: number) {
  return new Intl.NumberFormat("es-AR").format(points);
}

export function makeRedemptionCode() {
  const middle = Math.floor(10000 + Math.random() * 89999);
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `RW-${middle}-${suffix}`;
}
