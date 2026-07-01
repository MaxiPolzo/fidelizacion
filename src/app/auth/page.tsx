"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, LockKeyhole, LogIn, Mail, Phone, UserPlus, UserRound } from "lucide-react";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

type Mode = "login" | "register";

export default function AuthPage() {
  const router = useRouter();
  const { user, profile, loading, refreshProfile } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && profile) {
      const staff = profile.role === "admin" || profile.role === "employee" || profile.role === "super_admin";
      router.replace(staff ? "/admin" : "/");
    }
  }, [loading, profile, router, user]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    if (mode === "register") {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            role: "customer",
            restaurant_id: process.env.NEXT_PUBLIC_RESTAURANT_ID,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setBusy(false);
        return;
      }

      if (!data.session) {
        setError("Usuario creado. Revisa tu email para confirmar la cuenta y luego inicia sesion.");
        setBusy(false);
        return;
      }

      await refreshProfile();
      setBusy(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setBusy(false);
      return;
    }

    await refreshProfile();
    setBusy(false);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f5ef] px-5 py-8 text-stone-950">
      <section className="w-full max-w-md rounded-lg bg-white p-5 shadow-sm">
        <div className="grid size-14 place-items-center rounded-lg bg-emerald-700 text-white">
          {mode === "login" ? <LogIn className="size-7" /> : <UserPlus className="size-7" />}
        </div>
        <h1 className="mt-5 text-3xl font-black">
          {mode === "login" ? "Iniciar sesion" : "Crear cuenta"}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {mode === "login"
            ? "Entra con tu mail y contrasena."
            : "Registrate como cliente y guarda tu progreso."}
        </p>

        <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
          {mode === "register" && (
            <>
              <label className="grid gap-2 text-sm font-black">
                Nombre
                <span className="relative">
                  <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                  <input
                    className="h-11 w-full rounded-lg border border-stone-200 pl-10 pr-3 outline-none focus:border-emerald-700"
                    onChange={(event) => setFullName(event.target.value)}
                    required
                    value={fullName}
                  />
                </span>
              </label>
              <label className="grid gap-2 text-sm font-black">
                Telefono opcional
                <span className="relative">
                  <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                  <input
                    className="h-11 w-full rounded-lg border border-stone-200 pl-10 pr-3 outline-none focus:border-emerald-700"
                    onChange={(event) => setPhone(event.target.value)}
                    value={phone}
                  />
                </span>
              </label>
            </>
          )}

          <label className="grid gap-2 text-sm font-black">
            Email
            <span className="relative">
              <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
              <input
                autoComplete="email"
                className="h-11 w-full rounded-lg border border-stone-200 pl-10 pr-3 outline-none focus:border-emerald-700"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </span>
          </label>

          <label className="grid gap-2 text-sm font-black">
            Contrasena
            <span className="relative">
              <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
              <input
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="h-11 w-full rounded-lg border border-stone-200 pl-10 pr-11 outline-none focus:border-emerald-700"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label="Mostrar contrasena"
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg hover:bg-stone-100"
                onClick={() => setShowPassword((value) => !value)}
                type="button"
              >
                <Eye className="size-4 text-stone-500" />
              </button>
            </span>
          </label>

          {error && <div className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</div>}

          <Button disabled={busy} type="submit">
            {busy ? "Procesando..." : mode === "login" ? "Entrar" : "Crear usuario"}
          </Button>
        </form>

        <button
          className="mt-5 w-full text-sm font-black text-emerald-700"
          onClick={() => {
            setError(null);
            setMode(mode === "login" ? "register" : "login");
          }}
          type="button"
        >
          {mode === "login" ? "Crear cuenta de cliente" : "Ya tengo cuenta"}
        </button>

        <div className="mt-5 rounded-lg bg-stone-100 p-3 text-xs text-stone-600">
          Admin demo: admin@verdebistro.com. Empleado demo: empleado@verdebistro.com.
        </div>
      </section>
    </main>
  );
}
