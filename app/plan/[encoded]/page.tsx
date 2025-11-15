import type { Metadata } from "next";
import { decodePlanState } from "@/lib/planEncoding";
import { createPlan } from "@/lib/planner";
import { getItemById } from "@/lib/gameData";
import { PlanPageClient } from "@/components/PlanPageClient";

interface PlanPageParams {
  encoded: string;
}

interface PlanPageProps {
  params: Promise<PlanPageParams>;
}

export async function generateMetadata({ params }: PlanPageProps): Promise<Metadata> {
  const { encoded } = await params;
  const state = decodePlanState(encoded);
  if (!state) {
    return {
      title: "Invalid plan – Herboloy Calculator",
      description:
        "The requested plan link could not be decoded. Create a new Herbology plan in the Herboloy Calculator.",
    };
  }

  const item = getItemById(state.itemId);
  const name = item?.name ?? "Unknown potion";

  const plan = createPlan(state);
  const totalXp = plan?.totalXp ?? 0;

  const ingredientsSummary = plan?.baseIngredients
    .slice(0, 3)
    .map((ing) => `${ing.totalQty}x ${ing.item.name}`)
    .join(", ");

  const descriptionParts = [
    `Plan for ${state.quantity}x ${name}`,
    totalXp ? `total XP: ${totalXp.toLocaleString()}` : null,
    ingredientsSummary ? `key ingredients: ${ingredientsSummary}` : null,
    "Bloobs Adventure Idle Herbology calculator.",
  ].filter(Boolean);

  return {
    title: `${name} plan – Herboloy Calculator`,
    description: descriptionParts.join(" – "),
  };
}

export default async function PlanPage({ params }: PlanPageProps) {
  const { encoded } = await params;
  return <PlanPageClient encoded={encoded} />;
}
