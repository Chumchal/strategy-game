import type { Journey } from "../../utils/travelUtils";
import { hexToPoint } from "../../utils/hexUtils";

// Trasa postavy na cestě, čárky běží k cíli
export function TravellerRoute({ journey, color }: { journey: Journey; color: string }) {
  return (
    <polyline
      points={journey.path
        .map(hexToPoint)
        .map((p) => `${p.x},${p.y}`)
        .join(" ")}
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="14 10"
      className="animate-map-march"
      pointerEvents="none"
    />
  );
}
