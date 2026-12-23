interface GridModeBannerProps {
  onCancel: () => void;
  children: React.ReactNode;
}

// Pruh nad mřížkou při umisťování stavby nebo přesunu budovy
export function GridModeBanner({ onCancel, children }: GridModeBannerProps) {
  return (
    <div className="bg-roman-gold/5 border-roman-gold/25 text-roman-gold/80 absolute top-2 right-2 left-2 z-10 flex items-center justify-between rounded border px-3 py-1.5 text-xs backdrop-blur-sm">
      <span>{children}</span>
      <button
        onClick={onCancel}
        className="ml-3 text-red-400/80 transition-colors hover:text-red-400"
      >
        Zrušit
      </button>
    </div>
  );
}
