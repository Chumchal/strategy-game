import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";

interface CategoryIconProps {
  className?: string;
}

function FoodCategoryIcon({ className }: CategoryIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <line
        x1="12"
        y1="20"
        x2="12"
        y2="11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse cx="12" cy="7.5" rx="2" ry="3.5" fill="currentColor" />
      <ellipse
        cx="8.5"
        cy="9.5"
        rx="1.6"
        ry="3"
        fill="currentColor"
        opacity="0.8"
        transform="rotate(-25 8.5 9.5)"
      />
      <ellipse
        cx="15.5"
        cy="9.5"
        rx="1.6"
        ry="3"
        fill="currentColor"
        opacity="0.8"
        transform="rotate(25 15.5 9.5)"
      />
      <path
        d="M8.5 17.5 Q12 16 15.5 17.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProductionCategoryIcon({ className }: CategoryIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <g transform="rotate(-45 12 12)">
        <rect x="7" y="2" width="10" height="5" rx="1" fill="currentColor" />
        <rect x="11" y="7" width="2" height="15" rx="1" fill="currentColor" />
      </g>
    </svg>
  );
}

function HousingCategoryIcon({ className }: CategoryIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M3 11 L12 3 L21 11" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="4" y="11" width="16" height="10" fill="currentColor" opacity="0.7" />
      <rect x="6" y="11" width="2" height="10" fill="currentColor" />
      <rect x="16" y="11" width="2" height="10" fill="currentColor" />
      <rect x="10" y="16" width="4" height="5" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function PublicCategoryIcon({ className }: CategoryIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M1 9 L12 3 L23 9Z" fill="currentColor" />
      <rect x="2" y="9" width="20" height="2" fill="currentColor" />
      <rect x="3.5" y="11" width="2.5" height="10" fill="currentColor" />
      <rect x="10.75" y="11" width="2.5" height="10" fill="currentColor" />
      <rect x="18" y="11" width="2.5" height="10" fill="currentColor" />
      <rect x="2" y="21" width="20" height="1.5" fill="currentColor" />
    </svg>
  );
}

// Štít se zkříženými meči
function MilitaryCategoryIcon({ className }: CategoryIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 4 L18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 4 L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3 17 L7 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M21 17 L17 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M12 7 L16.5 8.5 V12.5 C16.5 15.5 14.5 17.5 12 18.5 C9.5 17.5 7.5 15.5 7.5 12.5 V8.5 Z"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  );
}

export const CATEGORY_ICONS: Record<
  BuildingCategory,
  (props: CategoryIconProps) => React.ReactNode
> = {
  food: FoodCategoryIcon,
  production: ProductionCategoryIcon,
  housing: HousingCategoryIcon,
  public: PublicCategoryIcon,
  military: MilitaryCategoryIcon,
};
