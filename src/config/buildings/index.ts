import food from "./food";
import production from "./production";
import housing from "./housing";
import publicBuildings from "./public";
import military from "./military";
import type { BuildingCategory } from "@/features/buildings/types";
import type { RawBuildingMap } from "./types";

function tag<T extends RawBuildingMap>(map: T, category: BuildingCategory) {
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { ...v, category }]));
}

const buildingsConfig = {
  ...tag(food, "food"),
  ...tag(production, "production"),
  ...tag(housing, "housing"),
  ...tag(publicBuildings, "public"),
  ...tag(military, "military"),
};

export default buildingsConfig;
