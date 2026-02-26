interface GenerationCounterProps {
  generation: number;
}

export function GenerationCounter({ generation }: GenerationCounterProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[var(--text-secondary)] text-xs font-medium uppercase tracking-wider">Gen</span>
      <span
        className="text-[var(--text)] text-sm font-semibold min-w-[4ch] text-right"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {generation.toLocaleString()}
      </span>
    </div>
  );
}
