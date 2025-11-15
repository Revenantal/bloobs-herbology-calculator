import fs from "fs";
import path from "path";

export const GAME_VERSION = "0.2.6.4";
export const GAME_VERSION_NAME = "Mouse Bloobimization";

export function getGameVersionLabel(): string {
  return `${GAME_VERSION} "${GAME_VERSION_NAME}"`;
}

export function getDataLastUpdatedLabel(): string {
  // Best-effort: derive from the data JSON files on the server.
  try {
    const itemsPath = path.join(process.cwd(), "data", "items.json");
    const recipesPath = path.join(process.cwd(), "data", "recipes.json");

    const itemsStat = fs.statSync(itemsPath);
    const recipesStat = fs.statSync(recipesPath);

    const latest =
      itemsStat.mtimeMs > recipesStat.mtimeMs ? itemsStat.mtime : recipesStat.mtime;

    return latest.toISOString().slice(0, 10);
  } catch {
    // Fallback if file metadata is not available.
    return "unknown";
  }
}
