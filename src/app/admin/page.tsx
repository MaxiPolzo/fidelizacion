"use client";

import { UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Metric } from "@/components/metric";
import { useAuth } from "@/components/providers";
import { supabase } from "@/lib/supabase";

export default function AdminDashboardPage() {
  const { profile } = useAuth();
  const [customers, setCustomers] = useState<number | null>(null);

  useEffect(() => {
    async function loadCustomers() {
      if (!profile?.restaurant_id) return;

      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", profile.restaurant_id)
        .eq("role", "customer");

      setCustomers(count ?? 0);
    }

    loadCustomers();
  }, [profile?.restaurant_id]);

  return (
    <div>
      <h1 className="text-3xl font-black">Dashboard</h1>
      <p className="mt-1 text-stone-500">Resumen real del restaurante.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={UsersRound} label="Clientes registrados" value={customers === null ? "..." : String(customers)} />
      </div>
    </div>
  );
}
