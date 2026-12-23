import type { ComponentType } from "react";
import type { ResourceKey } from "@/core/types/game";
import { FoodIcon } from "./FoodIcon";
import { GoldIcon } from "./GoldIcon";
import { InfluenceIcon } from "./InfluenceIcon";
import { IronIcon } from "./IronIcon";
import { SilverIcon } from "./SilverIcon";
import { StoneIcon } from "./StoneIcon";
import { WoodIcon } from "./WoodIcon";
import type { ResourceIconProps } from "./types";

export const RESOURCE_ICONS: Record<ResourceKey, ComponentType<ResourceIconProps>> = {
  jidlo: FoodIcon,
  drevo: WoodIcon,
  kamen: StoneIcon,
  zelezo: IronIcon,
  stribro: SilverIcon,
  zlato: GoldIcon,
  vliv: InfluenceIcon,
};
