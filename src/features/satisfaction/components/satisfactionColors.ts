// Barva hodnoty spokojenosti: zelená zvyšuje produkci, červená ji snižuje
export function getSatisfactionColor(satisfaction: number): string {
  if (satisfaction >= 80) return "text-green-400";
  return satisfaction >= 50 ? "text-roman-stone" : "text-red-400";
}

// Barva kladné a záporné změny
export function getChangeColor(change: number): string {
  if (Math.abs(change) < 0.005) return "text-roman-stone/60";
  return change > 0 ? "text-green-400" : "text-red-400";
}
