import type { ResourceAmounts, ResourceKey } from "@/core/types/game";

export const STEWARD = {
  // Budova, ze které se správci řídí
  buildingKey: "radnice",
  // Nejvyšší počet správců podle nejvyšší funkční radnice; index 0 = úroveň 1
  maxByLevel: [2, 4, 6],
  hireCost: { zlato: 20 } as ResourceAmounts,
  // Plat jednoho pracujícího správce za herní minutu
  salary: { zlato: 2 } as ResourceAmounts,
  // Suroviny, které lze správci přidělit na stavbu
  resources: ["drevo", "kamen", "zelezo", "stribro", "zlato"] as ResourceKey[],
  // Úroveň radnice, od které může správce čerpat přímo z pokladny
  autoDrawLevel: 2,
  // Výchozí nejvyšší podíl zásoby, který smí odčerpat na jednu stavbu, a krok jeho nastavení
  defaultDrawShare: 0.2,
  drawShareStep: 0.05,
  // Když jídlo ubývá a zásoba nevydrží tolik sekund, správce nepřidává obyvatele
  minFoodSeconds: 600,
};
