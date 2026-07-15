interface StatTileProps {
  value: string | number;
  label: string;
  sub: string;
}

export function StatTile({ value, label, sub }: StatTileProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-1 hover:border-border-h transition-colors">
      <div className="font-display font-bold text-3xl text-amber">{value}</div>
      <div className="font-display font-semibold text-sm text-text">{label}</div>
      <div className="font-mono text-xs text-muted">↑ {sub}</div>
    </div>
  );
}
