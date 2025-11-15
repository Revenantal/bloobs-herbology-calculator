// src/lib/gameData.ts
import itemsJson from "@/data/items.json";
import recipesJson from "@/data/recipes.json";

// ---- Types ----

export type ItemType = "herb" | "material" | "unf" | "potion";

export interface Item {
  id: string;
  name: string;
  type: ItemType;
}

export interface IngredientRef {
  itemId: string;
  qty: number;
}

export interface Recipe {
  id: string;
  name?: string;
  output: IngredientRef;
  xp: number;
  level: number;
  skill: "herbology";
  ingredients: IngredientRef[];
}

// ---- Loaded data (sync, usable on server or client) ----

const items: Item[] = (itemsJson as { items: Item[] }).items;
const recipes: Recipe[] = (recipesJson as { recipes: Recipe[] }).recipes;

// Helpful lookup maps
const itemById = new Map(items.map((i) => [i.id, i]));
const recipeById = new Map(recipes.map((r) => [r.id, r]));

// ---- Public API ----

/** Main loader – if you just want *everything* */
export function loadGameData() {
  return {
    items,
    recipes,
  };
}

/** Get a single item */
export function getItemById(id: string): Item | undefined {
  return itemById.get(id);
}

/** Get a single recipe */
export function getRecipeById(id: string): Recipe | undefined {
  return recipeById.get(id);
}

/** All recipes that produce a given item */
export function getRecipesProducing(itemId: string): Recipe[] {
  return recipes.filter((r) => r.output.itemId === itemId);
}

/** All recipes that use a given item as an ingredient */
export function getRecipesUsing(itemId: string): Recipe[] {
  return recipes.filter((r) =>
    r.ingredients.some((ing) => ing.itemId === itemId)
  );
}
