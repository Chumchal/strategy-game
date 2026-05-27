"use client";

import { useState } from "react";
import Image from "next/image";
import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";

type FallbackState =
  | { kind: "level"; tryLevel: number; format: "png" | "svg" }
  | { kind: "category" };

type BaseProps = {
  buildingKey: string;
  level: number;
  alt: string;
  className?: string;
};

type Props = BaseProps & ({ fill: true } | { fill?: false; width: number; height: number });

function getSrc(state: FallbackState, buildingKey: string): string {
  const category = getBuildingConfig(buildingKey)?.category ?? "food";
  if (state.kind === "level") {
    return `/buildings/${category}/${buildingKey}_lv${state.tryLevel}.${state.format}`;
  }
  return `/buildings/${category}/${category}.png`;
}

export function BuildingImage(props: Props) {
  const { buildingKey, level, alt, className } = props;
  const [fallback, setFallback] = useState<FallbackState>({ kind: "level", tryLevel: level, format: "png" });
  const [prevKey, setPrevKey] = useState(buildingKey);
  const [prevLevel, setPrevLevel] = useState(level);

  // Reset fallback stage při změně budovy nebo úrovně (vzor "storing information from previous renders")
  if (prevKey !== buildingKey || prevLevel !== level) {
    setPrevKey(buildingKey);
    setPrevLevel(level);
    setFallback({ kind: "level", tryLevel: level, format: "png" });
  }

  function handleError() {
    setFallback((current) => {
      if (current.kind === "category") return current;
      if (current.format === "png") return { kind: "level", tryLevel: current.tryLevel, format: "svg" };
      if (current.tryLevel > 1) return { kind: "level", tryLevel: current.tryLevel - 1, format: "png" };
      return { kind: "category" };
    });
  }

  const src = getSrc(fallback, buildingKey);

  if (props.fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className={className}
        onError={handleError}
        unoptimized
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={(props as { width: number }).width}
      height={(props as { height: number }).height}
      className={className}
      onError={handleError}
      unoptimized
    />
  );
}
