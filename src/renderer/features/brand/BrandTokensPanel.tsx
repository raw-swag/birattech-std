import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  COLOR_ROLES,
  FONT_ROLES,
  contrastRatio,
  type ColorRole,
  type FontRole,
} from '@shared/schemas/brand-tokens';
import {
  Badge,
  Button,
  Input,
  Panel,
  Select,
  Skeleton,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';

export function BrandTokensPanel() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const tokensQuery = useQuery({
    queryKey: ['brand:getTokens'],
    queryFn: () => api.invoke('brand:getTokens', {}),
  });

  const [colorName, setColorName] = useState('');
  const [colorHex, setColorHex] = useState('#0F2544');
  const [colorRole, setColorRole] = useState<ColorRole>('primary');

  const [fontRole, setFontRole] = useState<FontRole>('heading');
  const [fontFamily, setFontFamily] = useState('Segoe UI');

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ['brand:getTokens'] });

  const upsertColor = useMutation({
    mutationFn: () =>
      api.invoke('brand:upsertColor', {
        name: colorName.trim() || colorRole,
        hex: colorHex,
        role: colorRole,
        sort: 0,
      }),
    onSuccess: () => {
      setColorName('');
      invalidate();
      pushToast('Brand color saved', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const deleteColor = useMutation({
    mutationFn: (id: string) => api.invoke('brand:deleteColor', { id }),
    onSuccess: invalidate,
  });

  const upsertFont = useMutation({
    mutationFn: () =>
      api.invoke('brand:upsertFont', {
        role: fontRole,
        family: fontFamily.trim(),
        assetId: null,
      }),
    onSuccess: () => {
      invalidate();
      pushToast('Brand font saved', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  if (tokensQuery.isLoading || !tokensQuery.data) {
    return <Skeleton className="h-48 w-full" />;
  }

  const { tokens, colors, fonts } = tokensQuery.data;
  const ratio = contrastRatio(tokens.colors.text ?? '#0F172A', tokens.colors.background ?? '#F0F6FC');

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Panel title="Brand Colors">
          <form
            className="mb-4 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              upsertColor.mutate();
            }}
          >
            <Select
              className="w-36"
              value={colorRole}
              onChange={(e) => setColorRole(e.target.value as ColorRole)}
              options={COLOR_ROLES.map((r) => ({ value: r, label: r }))}
            />
            <Input
              className="w-36"
              placeholder="Label"
              value={colorName}
              onChange={(e) => setColorName(e.target.value)}
            />
            <Input
              className="w-32 font-mono"
              placeholder="#0F2544"
              value={colorHex}
              onChange={(e) => setColorHex(e.target.value)}
            />
            <Button type="submit" size="sm">
              Save Color
            </Button>
          </form>

          <div className="mb-3 flex items-center gap-2 text-xs">
            <span>Text/Background Contrast:</span>
            <Badge tone={ratio >= 4.5 ? 'success' : 'warning'}>
              {ratio}:1 {ratio >= 4.5 ? '(WCAG AA Pass)' : '(Low Contrast Warning)'}
            </Badge>
          </div>

          <ul className="divide-y divide-[var(--color-border)] text-sm">
            {colors.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-4 w-4 rounded border border-[var(--color-border)]"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className="font-medium">{c.name}</span>
                  <Badge>{c.role}</Badge>
                  <span className="font-mono text-xs text-[var(--color-text-muted)]">{c.hex}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteColor.mutate(c.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Typography">
          <form
            className="mb-4 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (fontFamily.trim()) upsertFont.mutate();
            }}
          >
            <Select
              className="w-36"
              value={fontRole}
              onChange={(e) => setFontRole(e.target.value as FontRole)}
              options={FONT_ROLES.map((r) => ({ value: r, label: r }))}
            />
            <Input
              className="flex-1"
              placeholder="Font family (e.g. Segoe UI)"
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
            />
            <Button type="submit" size="sm">
              Save Font
            </Button>
          </form>
          <ul className="divide-y divide-[var(--color-border)] text-sm">
            {fonts.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-2">
                <span>
                  <Badge>{f.role}</Badge> <span className="ml-2 font-medium">{f.family}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="9:16 Reel Preview">
        <div
          className="mx-auto flex aspect-[9/16] w-48 flex-col justify-between rounded-lg border border-[var(--color-border)] p-4 shadow-sm"
          style={{
            backgroundColor: tokens.colors.background,
            color: tokens.colors.text,
            fontFamily: tokens.fonts.body,
          }}
        >
          <div className="text-xs font-semibold" style={{ color: tokens.colors.primary }}>
            BIRATECH
          </div>
          <div>
            <div
              className="text-base font-bold leading-tight"
              style={{ color: tokens.colors.primary, fontFamily: tokens.fonts.heading }}
            >
              Sample Reel Hook
            </div>
            <div
              className="mt-2 inline-block rounded px-2 py-0.5 text-xs font-medium text-white"
              style={{ backgroundColor: tokens.colors.accent }}
            >
              Call to Action
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
