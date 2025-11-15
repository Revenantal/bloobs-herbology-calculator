'use client';

import { useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { Item } from "@/lib/gameData";
import { getRecipesProducing } from "@/lib/gameData";
import { encodePlanState } from "@/lib/planEncoding";
import { GiPotionBall } from "react-icons/gi";
import { motion } from "framer-motion";

interface PotionSelectionProps {
  items: Item[];
}

export function PotionSelection({ items }: PotionSelectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const potions = useMemo(
    () => items.filter((item) => item.type === "potion"),
    [items]
  );

  const [search, setSearch] = useState(() => searchParams.get("s") ?? "");
  const [selectedPotionId, setSelectedPotionId] = useState<string | null>(null);
  const [quantityInput, setQuantityInput] = useState<string>("");

  const potionMeta = useMemo(() => {
    const meta = new Map<string, { level: number; xp: number } | null>();

    for (const potion of potions) {
      const [recipe] = getRecipesProducing(potion.id);
      if (!recipe) {
        meta.set(potion.id, null);
      } else {
        meta.set(potion.id, { level: recipe.level, xp: recipe.xp });
      }
    }

    return meta;
  }, [potions]);

  const filteredPotions = useMemo(() => {
    const term = search.trim().toLowerCase();
    const base = term
      ? potions.filter((p) => p.name.toLowerCase().includes(term))
      : potions.slice();

    base.sort((a, b) => {
      const metaA = potionMeta.get(a.id);
      const metaB = potionMeta.get(b.id);
      const levelA = metaA?.level ?? Number.MAX_SAFE_INTEGER;
      const levelB = metaB?.level ?? Number.MAX_SAFE_INTEGER;
      if (levelA !== levelB) return levelA - levelB;
      return a.name.localeCompare(b.name);
    });

    return base;
  }, [potions, potionMeta, search]);

  const selectedPotion = selectedPotionId
    ? potions.find((p) => p.id === selectedPotionId) ?? null
    : null;

  const parsedQuantity = useMemo(() => {
    if (!quantityInput) return null;
    const num = Number(quantityInput);
    if (!Number.isFinite(num) || num <= 0) return null;
    return Math.floor(num);
  }, [quantityInput]);

  function handleSelectPotion(potionId: string) {
    setSelectedPotionId(potionId);
  }

  function handleSearchChange(value: string) {
    setSearch(value);

    const params = new URLSearchParams(Array.from(searchParams.entries()));
    const trimmed = value.trim();

    if (trimmed) {
      params.set("s", trimmed);
    } else {
      params.delete("s");
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleCreatePlan() {
    if (!selectedPotion || parsedQuantity === null) return;
    const encoded = encodePlanState({
      itemId: selectedPotion.id,
      quantity: parsedQuantity,
    });
    router.push(`/plan/${encoded}`);
  }

  function handleQuantityChange(value: string) {
    const digitsOnly = value.replace(/[^0-9]/g, "");
    setQuantityInput(digitsOnly);
  }

  return (
    <motion.div
      className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl px-4 py-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Select a potion
          </h1>
          <p className="max-w-xl text-sm text-foreground/70">
            Search and choose a potion to plan its crafting steps and XP.
          </p>
        </div>
        <div className="mt-2 w-full sm:mt-0 sm:w-auto">
          <label className="flex w-full items-center gap-2 rounded-full bg-foreground/5 px-4 py-2 text-sm backdrop-blur-md ring-1 ring-foreground/10 sm:w-auto">
            <span className="sr-only">Search potions</span>
            <input
              type="search"
              placeholder="Search potions..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/40 sm:w-64"
            />
          </label>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPotions.map((potion) => {
          const isSelected = potion.id === selectedPotionId;
          const meta = potionMeta.get(potion.id) ?? null;

          return (
            <button
              key={potion.id}
              type="button"
              onClick={() => handleSelectPotion(potion.id)}
              className={`cursor-pointer flex flex-col items-start gap-3 rounded-2xl px-4 py-4 text-left shadow-md transition-transform
                ${
                  isSelected
                    ? "border-[#0f46e1] bg-[#0f46e1]/60 shadow-blue-600/60 ring-1 ring-[#0f46e1]/70"
                : "border-foreground/25 bg-[#0f46e1]/5 hover:border-[#0f46e1]/60 hover:bg-[#0f46e1]/20 hover:-translate-y-1 hover:shadow-lg"
                }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl ${
                    isSelected
                      ? "bg-[#0f46e1] text-white"
                      : "bg-foreground/10 text-foreground/80"
                  }`}
                >
                  <GiPotionBall />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold leading-tight">
                    {potion.name}
                  </span>
                  {meta && (
                    <span className="text-[0.7rem] uppercase tracking-wide text-foreground/50">
                      Level <span className="font-bold text-[0.8rem]">{meta.level}</span> ·{" "}
                      {meta.xp.toLocaleString("en-US")} XP / craft
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {filteredPotions.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed border-foreground/15 bg-background/40 px-4 py-6 text-center text-sm text-foreground/60 backdrop-blur-xl">
            No potions match your search. Try a different name.
          </p>
        )}
      </section>

      <section
        className="glass-panel sticky bottom-13 z-40 mt-2 flex items-center justify-between gap-4 rounded-2xl
        bg-background/70 px-4 py-3 text-sm shadow-lg backdrop-blur-2xl sm:bottom-6 flex-col sm:flex-row"
      >
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <span className="text-xs uppercase tracking-wide text-foreground/50">
            Selected potion
          </span>
          <span className="text-sm font-medium">
            {selectedPotion ? selectedPotion.name : "None selected"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-foreground/70">
            <span>Quantity</span>
            <input
              type="number"
              value={quantityInput}
              placeholder="1000"
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="sm:w-24 w-30 rounded-full bg-background/70 px-3 py-1 text-right text-sm outline-none ring-1 ring-foreground/15 focus:ring-foreground/40"
            />
          </label>
          <button
            type="button"
            onClick={handleCreatePlan}
            disabled={!selectedPotion || parsedQuantity === null}
            className="inline-flex items-center gap-2 rounded-full bg-[#0f46e1] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/40 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-foreground/20 disabled:text-foreground/50 disabled:shadow-none cursor-pointer"
          >
            Plan crafting
          </button>
        </div>
      </section>
    </motion.div>
  );
}
