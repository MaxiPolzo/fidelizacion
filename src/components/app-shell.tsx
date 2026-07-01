"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Gift, Home, ListChecks, LogIn, UserRound } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/challenges", label: "Desafios", icon: ListChecks },
  { href: "/rewards", label: "Recompensas", icon: Gift },
  { href: "/achievements", label: "Logros", icon: Award },
  { href: "/profile", label: "Perfil", icon: UserRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, user } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth");
    }
  }, [loading, router, user]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f5ef] px-5 text-center text-stone-950">
        <div>
          <LogIn className="mx-auto size-8 text-emerald-700" />
          <p className="mt-3 font-black">Preparando tu sesion</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-stone-950">
      <main className="mx-auto min-h-screen max-w-5xl pb-24">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-5xl grid-cols-5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-stone-500",
                  active && "text-emerald-700",
                )}
                href={item.href}
                key={item.href}
              >
                <Icon className="size-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
