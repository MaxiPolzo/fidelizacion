"use client";

import { CheckCircle2, Gift, Search, ShieldCheck, XCircle } from "lucide-react";
import { FormEvent, useState } from "react";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { DbRedemption, findRedemptionByCode, validateRedemptionCode } from "@/lib/redemptions";

export default function ValidatePage() {
  const { profile } = useAuth();
  const [code, setCode] = useState("");
  const [redemption, setRedemption] = useState<DbRedemption | null>(null);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSearch(event: FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;

    setBusy(true);
    setResult(null);
    setRedemption(null);

    const found = await findRedemptionByCode(code);

    if (found.error) {
      setResult({ ok: false, message: found.error });
    } else if (found.redemption) {
      const nextRedemption = found.redemption;
      setRedemption(nextRedemption);

      if (nextRedemption.status !== "pending") {
        setResult({ ok: false, message: "Codigo utilizado" });
      }
    } else {
      setResult({ ok: false, message: "Codigo no encontrado" });
    }

    setBusy(false);
  }

  async function onValidate() {
    if (!profile || !redemption) return;

    setBusy(true);
    const nextResult = await validateRedemptionCode(redemption.code, profile.id);
    setResult(nextResult);
    setBusy(false);

    if (nextResult.ok) {
      setRedemption(null);
      setCode("");
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-black">Validar canje</h1>
      <p className="mt-1 text-stone-500">Ingresa el codigo para ver que recompensa canjeo el cliente.</p>

      <form className="mt-6 rounded-lg bg-white p-5 shadow-sm" onSubmit={onSearch}>
        <label className="text-sm font-black" htmlFor="code">
          Codigo
        </label>
        <input
          autoFocus
          className="mt-2 h-14 w-full rounded-lg border border-stone-200 px-3 text-center text-xl font-black uppercase tracking-widest outline-none focus:border-emerald-700"
          id="code"
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            setResult(null);
            setRedemption(null);
          }}
          placeholder="RW-92817-KQ"
          value={code}
        />
        <Button className="mt-5 w-full" disabled={busy || !code.trim()} type="submit">
          <Search className="size-4" />
          {busy ? "Buscando..." : "Buscar codigo"}
        </Button>
      </form>

      {redemption && (
        <section className="mt-5 rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="grid size-14 place-items-center rounded-lg bg-emerald-50">
              <Gift className="size-8 text-emerald-700" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-emerald-700">El cliente canjeo</p>
              <h2 className="mt-1 text-2xl font-black">{redemption.rewards?.name ?? "Recompensa"}</h2>
              <p className="mt-1 text-sm text-stone-500">{redemption.rewards?.description}</p>
              <p className="mt-3 text-sm font-semibold text-stone-500">
                Codigo {redemption.code} · {redemption.rewards?.cost ?? 0} puntos
              </p>
            </div>
          </div>

          {redemption.status === "pending" && (
            <Button className="mt-5 w-full" disabled={busy} onClick={onValidate} type="button">
              <ShieldCheck className="size-4" />
              {busy ? "Validando..." : "Confirmar canje"}
            </Button>
          )}
        </section>
      )}

      {result && (
        <div
          className={`mt-5 flex items-center justify-center gap-2 rounded-lg p-5 text-lg font-black ${
            result.ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"
          }`}
        >
          {result.ok ? <CheckCircle2 className="size-6" /> : <XCircle className="size-6" />}
          {result.message}
        </div>
      )}
    </div>
  );
}
