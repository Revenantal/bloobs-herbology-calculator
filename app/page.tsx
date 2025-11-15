import { Suspense } from "react";
import { loadGameData } from "@/lib/gameData";
import { PotionSelection } from "@/components/PotionSelection";

export default function HomePage() {
  const { items } = loadGameData();

  return (
    <Suspense fallback={null}>
      <PotionSelection items={items} />
    </Suspense>
  );
}
