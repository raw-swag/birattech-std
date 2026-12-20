import { Badge, EmptyState } from '../design-system';

export function NotImplemented({
  title,
  description,
  phase,
}: {
  title: string;
  description: string;
  phase: string;
}) {
  return (
    <div className="p-6">
      <EmptyState
        title={title}
        description={`${description} — Not implemented yet (planned in ${phase}).`}
        action={<Badge tone="accent">Planned: {phase}</Badge>}
      />
    </div>
  );
}
