"use client";

import { LogOut, Mail, Phone, Shield, UserRound } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { getLevelProgress } from "@/lib/data";
import { formatPoints } from "@/lib/utils";
import { useDemoStore } from "@/store/demo-store";

export default function ProfilePage() {
  const { customer, restaurant, redemptions } = useDemoStore();
  const { profile, user, signOut } = useAuth();
  const name = profile?.full_name ?? customer.name;
  const email = user?.email ?? customer.email;
  const phone = profile?.phone ?? customer.phone;
  const points = profile?.points ?? customer.points;
  const level = getLevelProgress(points);

  return (
    <AppShell>
      <div className="px-5 py-6">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-lg bg-emerald-700 text-2xl font-black text-white">
              {name[0]}
            </div>
            <div>
              <h1 className="text-3xl font-black">{name}</h1>
              <p className="text-stone-500">Miembro {level.current.name} en {restaurant.name}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-stone-100 p-4">
              <UserRound className="size-5 text-emerald-700" />
              <strong className="mt-2 block">{formatPoints(points)}</strong>
              <span className="text-sm text-stone-500">puntos</span>
            </div>
            <div className="rounded-lg bg-stone-100 p-4">
              <Shield className="size-5 text-emerald-700" />
              <strong className="mt-2 block">{redemptions.length}</strong>
              <span className="text-sm text-stone-500">canjes</span>
            </div>
            <div className="rounded-lg bg-stone-100 p-4">
              <Phone className="size-5 text-emerald-700" />
              <strong className="mt-2 block">{phone ?? "Sin telefono"}</strong>
              <span className="text-sm text-stone-500">telefono</span>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-2 text-sm text-stone-500">
            <Mail className="size-4" />
            {email}
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Button asChild variant="outline">
            <Link href="/admin">Entrar al panel administrativo</Link>
          </Button>
          <Button onClick={signOut} variant="danger">
            <LogOut className="size-4" />
            Cerrar sesion
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
