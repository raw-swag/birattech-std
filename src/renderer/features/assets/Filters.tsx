import { Input, Select } from '../../design-system';

export function AssetFilters({
  q,
  kind,
  orientation,
  onChange,
}: {
  q: string;
  kind: string;
  orientation: string;
  onChange: (next: { q: string; kind: string; orientation: string }) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Input
        className="min-w-52 flex-1"
        placeholder="Search assets (FTS5)..."
        value={q}
        onChange={(e) => onChange({ q: e.target.value, kind, orientation })}
      />
      <Select
        className="w-36"
        value={kind}
        onChange={(e) => onChange({ q, kind: e.target.value, orientation })}
        options={[
          { value: '', label: 'All kinds' },
          { value: 'video', label: 'Video' },
          { value: 'image', label: 'Image' },
          { value: 'audio', label: 'Audio' },
          { value: 'font', label: 'Font' },
        ]}
      />
      <Select
        className="w-36"
        value={orientation}
        onChange={(e) => onChange({ q, kind, orientation: e.target.value })}
        options={[
          { value: '', label: 'Any orientation' },
          { value: 'portrait', label: 'Portrait (9:16)' },
          { value: 'landscape', label: 'Landscape' },
          { value: 'square', label: 'Square' },
        ]}
      />
    </div>
  );
}
