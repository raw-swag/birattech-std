import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Input } from '../../design-system';
import { api } from '../../lib/api';

export function TagEditor({ assetId }: { assetId: string }) {
  const queryClient = useQueryClient();
  const [tagName, setTagName] = useState('');

  const tagsQuery = useQuery({
    queryKey: ['assets:listTags', assetId],
    queryFn: () => api.invoke('assets:listTags', { assetId }),
  });

  const addTag = useMutation({
    mutationFn: (name: string) => api.invoke('assets:addTag', { assetId, tagName: name }),
    onSuccess: () => {
      setTagName('');
      void queryClient.invalidateQueries({ queryKey: ['assets:listTags', assetId] });
    },
  });

  const removeTag = useMutation({
    mutationFn: (tagId: string) => api.invoke('assets:removeTag', { assetId, tagId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['assets:listTags', assetId] });
    },
  });

  return (
    <div className="space-y-2 pt-2">
      <div className="text-xs font-medium text-[var(--color-text)]">Tags</div>
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (tagName.trim()) addTag.mutate(tagName.trim());
        }}
      >
        <Input
          placeholder="Add tag..."
          value={tagName}
          onChange={(e) => setTagName(e.target.value)}
        />
        <Button type="submit" size="sm" disabled={!tagName.trim()}>
          Add
        </Button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {(tagsQuery.data?.tags ?? []).map((t) => (
          <Badge key={t.id} tone="accent">
            <span>{t.name}</span>
            <button
              type="button"
              aria-label={`Remove tag ${t.name}`}
              onClick={() => removeTag.mutate(t.id)}
              className="ml-1 inline-flex items-center"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
