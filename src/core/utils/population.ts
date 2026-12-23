import type { Population, PopulationClass } from "@/core/types/game";

export const POPULATION_CLASSES: PopulationClass[] = ["otroci", "plebejci", "patricijove"];

export const EMPTY_POPULATION: Population = { otroci: 0, plebejci: 0, patricijove: 0 };

// Složí novou populaci výpočtem hodnoty pro každou sociální třídu
export function mapPopulation(getValue: (cls: PopulationClass) => number): Population {
  return {
    otroci: getValue("otroci"),
    plebejci: getValue("plebejci"),
    patricijove: getValue("patricijove"),
  };
}

export function addPopulation(a: Population, b: Population): Population {
  return mapPopulation((cls) => a[cls] + b[cls]);
}

export function subtractPopulation(a: Population, b: Population): Population {
  return mapPopulation((cls) => a[cls] - b[cls]);
}

export function sumPopulations(populations: Population[]): Population {
  return populations.reduce(addPopulation, EMPTY_POPULATION);
}

export function countPeople(population: Population): number {
  return population.otroci + population.plebejci + population.patricijove;
}
