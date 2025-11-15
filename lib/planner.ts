import { getItemById, getRecipesProducing, type Item, type Recipe } from "@/lib/gameData";

export interface PlanUrlState {
  itemId: string;
  quantity: number;
}

export interface PlanStepIngredient {
  item: Item;
  perCraftQty: number;
  totalQty: number;
}

export interface PlanStep {
  recipe: Recipe;
  crafts: number;
  stepXp: number;
  ingredients: PlanStepIngredient[];
}

export interface IngredientTotal {
  item: Item;
  totalQty: number;
}

export interface PlannerGraphNode {
  id: string;
  kind: "item" | "process";
  itemId?: string;
  recipeId?: string;
  label: string;
  depth: number;
}

export interface PlannerGraphEdge {
  id: string;
  from: string;
  to: string;
}

export interface PlannerGraph {
  nodes: PlannerGraphNode[];
  edges: PlannerGraphEdge[];
}

export interface PlanResult {
  target: Item;
  quantity: number;
  steps: PlanStep[];
  totalXp: number;
  baseIngredients: IngredientTotal[];
  allIngredients: IngredientTotal[];
  graph: PlannerGraph;
}

interface MutablePlanContext {
  steps: PlanStep[];
  totalXp: number;
  baseTotals: Map<string, number>;
  allTotals: Map<string, number>;
  itemNodeDepth: Map<string, number>;
  processNodeDepth: Map<string, number>;
  edges: PlannerGraphEdge[];
  visited: Set<string>;
}

export function createPlan(state: PlanUrlState): PlanResult | null {
  const target = getItemById(state.itemId);
  if (!target) return null;

  const ctx: MutablePlanContext = {
    steps: [],
    totalXp: 0,
    baseTotals: new Map(),
    allTotals: new Map(),
    itemNodeDepth: new Map(),
    processNodeDepth: new Map(),
    edges: [],
    visited: new Set(),
  };

  planForItem(target.id, state.quantity, 0, ctx);

  const graph = buildGraph(ctx, target.id);

  const baseIngredients = totalsToArray(ctx.baseTotals);
  const allIngredients = totalsToArray(ctx.allTotals);

  return {
    target,
    quantity: state.quantity,
    steps: ctx.steps,
    totalXp: ctx.totalXp,
    baseIngredients,
    allIngredients,
    graph,
  };
}

function planForItem(
  itemId: string,
  quantity: number,
  depth: number,
  ctx: MutablePlanContext
): void {
  const item = getItemById(itemId);
  if (!item) return;

  // Track an item node depth (even layers).
  const existingDepth = ctx.itemNodeDepth.get(itemId);
  if (existingDepth === undefined || depth < existingDepth) {
    ctx.itemNodeDepth.set(itemId, depth);
  }

  const [recipe] = getRecipesProducing(itemId);
  if (!recipe) {
    // Base item: accumulate totals and stop recursion.
    ctx.baseTotals.set(itemId, (ctx.baseTotals.get(itemId) ?? 0) + quantity);
    ctx.allTotals.set(itemId, (ctx.allTotals.get(itemId) ?? 0) + quantity);
    return;
  }

  const crafts = Math.ceil(quantity / recipe.output.qty);
  const stepIngredients: PlanStepIngredient[] = [];

  const processNodeId = `process-${recipe.id}`;
  const processDepth = depth + 1;

  const existingProcessDepth = ctx.processNodeDepth.get(processNodeId);
  if (existingProcessDepth === undefined || processDepth < existingProcessDepth) {
    ctx.processNodeDepth.set(processNodeId, processDepth);
  }

  for (const ing of recipe.ingredients) {
    const ingItem = getItemById(ing.itemId);
    if (!ingItem) continue;

    const totalQty = ing.qty * crafts;
    stepIngredients.push({
      item: ingItem,
      perCraftQty: ing.qty,
      totalQty,
    });

    // Track aggregate ingredient totals (all ingredients).
    ctx.allTotals.set(ingItem.id, (ctx.allTotals.get(ingItem.id) ?? 0) + totalQty);

    // Graph: ingredient item -> this process node.
    const itemNodeId = `item-${ingItem.id}`;
    const edgeId = `${itemNodeId}->${processNodeId}`;
    if (!ctx.edges.find((e) => e.id === edgeId)) {
      ctx.edges.push({
        id: edgeId,
        from: itemNodeId,
        to: processNodeId,
      });
    }

    // Recurse for the ingredient itself (deeper layer).
    planForItem(ing.itemId, totalQty, depth + 2, ctx);
  }

  const stepXp = recipe.xp * crafts;
  ctx.totalXp += stepXp;
  ctx.steps.push({
    recipe,
    crafts,
    stepXp,
    ingredients: stepIngredients,
  });

  // Graph: this process node -> output item.
  const outputItem = getItemById(recipe.output.itemId);
  if (outputItem) {
    const outputItemNodeId = `item-${outputItem.id}`;
    const edgeId = `${processNodeId}->${outputItemNodeId}`;
    if (!ctx.edges.find((e) => e.id === edgeId)) {
      ctx.edges.push({
        id: edgeId,
        from: processNodeId,
        to: outputItemNodeId,
      });
    }
  }
}

function totalsToArray(totals: Map<string, number>): IngredientTotal[] {
  const result: IngredientTotal[] = [];
  for (const [itemId, qty] of totals) {
    const item = getItemById(itemId);
    if (!item) continue;
    result.push({
      item,
      totalQty: qty,
    });
  }
  // Sort by name for stable display.
  result.sort((a, b) => a.item.name.localeCompare(b.item.name));
  return result;
}

function buildGraph(ctx: MutablePlanContext, targetItemId: string): PlannerGraph {
  const nodes: PlannerGraphNode[] = [];

  // Item nodes.
  for (const [itemId, depth] of ctx.itemNodeDepth.entries()) {
    const item = getItemById(itemId);
    if (!item) continue;
    nodes.push({
      id: `item-${itemId}`,
      kind: "item",
      itemId,
      label: item.name,
      depth,
    });
  }

  // Process nodes.
  for (const [processNodeId, depth] of ctx.processNodeDepth.entries()) {
    const recipeId = processNodeId.replace(/^process-/, "");
    const [recipe] = ctx.steps
      .map((s) => s.recipe)
      .filter((r) => r.id === recipeId);

    const outputItem = recipe ? getItemById(recipe.output.itemId) : undefined;
    const label = outputItem ? outputItem.name : recipeId;

    nodes.push({
      id: processNodeId,
      kind: "process",
      recipeId,
      label,
      depth,
    });
  }

  // Ensure the target item node exists with minimal depth.
  if (!ctx.itemNodeDepth.has(targetItemId)) {
    nodes.push({
      id: `item-${targetItemId}`,
      kind: "item",
      itemId: targetItemId,
      label: getItemById(targetItemId)?.name ?? targetItemId,
      depth: 0,
    });
  }

  return {
    nodes,
    edges: ctx.edges,
  };
}

