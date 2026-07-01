"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDemoStore } from "@/store/demo-store";

export default function AdminBrandPage() {
  const { restaurant, updateRestaurant } = useDemoStore();
  const [name, setName] = useState(restaurant.name);
  const [primaryColor, setPrimaryColor] = useState(restaurant.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(restaurant.secondaryColor);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    updateRestaurant({ ...restaurant, name, primaryColor, secondaryColor });
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Marca visual</h1>
      <form className="mt-6 rounded-lg bg-white p-5 shadow-sm" onSubmit={onSubmit}>
        <label className="text-sm font-black" htmlFor="name">
          Nombre del restaurante
        </label>
        <input
          className="mt-2 h-11 w-full rounded-lg border border-stone-200 px-3 outline-none focus:border-emerald-700"
          id="name"
          onChange={(event) => setName(event.target.value)}
          value={name}
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-black">
            Color principal
            <input
              className="mt-2 h-11 w-full rounded-lg border border-stone-200"
              onChange={(event) => setPrimaryColor(event.target.value)}
              type="color"
              value={primaryColor}
            />
          </label>
          <label className="text-sm font-black">
            Color secundario
            <input
              className="mt-2 h-11 w-full rounded-lg border border-stone-200"
              onChange={(event) => setSecondaryColor(event.target.value)}
              type="color"
              value={secondaryColor}
            />
          </label>
        </div>
        <div className="mt-5 rounded-lg p-5 text-white" style={{ background: primaryColor }}>
          <strong className="text-2xl">{name}</strong>
          <div className="mt-3 h-3 rounded-full" style={{ background: secondaryColor }} />
        </div>
        <Button className="mt-5" type="submit">
          Guardar marca
        </Button>
      </form>
    </div>
  );
}
