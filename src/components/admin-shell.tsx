"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChartNoAxesCombined,
  Gift,
  Layers3,
  ListChecks,
  Palette,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/components/providers";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: ChartNoAxesCombined },
  { href: "/admin/validate", label: "Validar", icon: ShieldCheck },
  { href: "/admin/missions", label: "Misiones", icon: ListChecks },
  { href: "/admin/rewards", label: "Premios", icon: Gift },
  { href: "/admin/levels", label: "Niveles", icon: Layers3 },
  { href: "/admin/achievements", label: "Logros", icon: Trophy },
  { href: "/admin/brand", label: "Marca", icon: Palette },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, profile } = useAuth();
  const canAccess = profile?.role === "super_admin" || profile?.role === "admin" || profile?.role === "employee";

  useEffect(() => {
    if (!loading && !canAccess) {
      router.replace("/auth");
    }
  }, [canAccess, loading, router]);

  if (loading || !canAccess) {
    return (
      <div className="grid min-h-screen place-items-center bg-stone-100 px-5 text-center">
        <div>
          <ShieldCheck className="mx-auto size-8 text-emerald-700" />
          <p className="mt-3 font-black">Verificando permisos</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-950">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[240px_1fr]">
        <aside className="border-b border-stone-200 bg-white p-4 lg:border-b-0 lg:border-r">
          <Link className="mb-5 flex items-center gap-3" href="/admin">
            <span className="grid size-10 place-items-center rounded-lg bg-emerald-700 text-white">
              <BadgeCheck className="size-5" />
            </span>
            <span>
              <strong className="block">Loyalty OS</strong>
              <small className="text-stone-500">Panel restaurante</small>
            </span>
          </Link>
          <nav className="flex gap-2 overflow-x-auto lg:grid lg:overflow-visible">
            {links.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  className={cn(
                    "flex min-w-max items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-stone-600",
                    active && "bg-emerald-50 text-emerald-800",
                  )}
                  href={link.href}
                  key={link.href}
                >
                  <Icon className="size-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
