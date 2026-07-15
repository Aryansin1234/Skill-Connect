interface SkillBarProps {
  level: string;
}

const config: Record<string, { width: string; color: string }> = {
  Beginner:     { width: 'w-[30%]', color: 'bg-blue' },
  Intermediate: { width: 'w-[60%]', color: 'bg-amber' },
  Advanced:     { width: 'w-full',  color: 'bg-green' },
  Expert:       { width: 'w-full',  color: 'bg-green' },
};

export function SkillBar({ level }: SkillBarProps) {
  const cfg = config[level] ?? config.Beginner;
  return (
    <div className="h-1 rounded-full bg-border overflow-hidden w-full mt-1">
      <div className={`h-full rounded-full ${cfg.width} ${cfg.color}`} />
    </div>
  );
}
