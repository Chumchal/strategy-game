// Řádek nad deskou minihry: kdo je na tahu nebo co má hráč udělat, vpravo doplňující údaj
export function GameStatus({ text, detail }: { text: string | null; detail?: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-3 text-xs">
      <span className="text-roman-parchment min-h-4">{text}</span>
      {detail && <span className="text-roman-stone/50 shrink-0">{detail}</span>}
    </div>
  );
}
