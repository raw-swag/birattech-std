// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { AssetSummary } from '@shared/schemas/media-metadata';
import { AssetLibraryView } from '@renderer/features/assets/AssetLibraryPage';

afterEach(cleanup);

describe('AssetLibraryView virtualization', () => {
  it('handles 5,000 synthetic asset rows without rendering all DOM nodes', () => {
    const assets: AssetSummary[] = Array.from({ length: 5000 }, (_, i) => ({
      id: `asset-${i}`,
      kind: 'image',
      displayName: `clip-${i}.png`,
      storedPath: `/tmp/clip-${i}.png`,
      storageMode: 'copied',
      mime: 'image/png',
      sizeBytes: 2048,
      sha256: `hash-${i}`,
      width: 1080,
      height: 1920,
      durationMs: null,
      fps: null,
      codec: null,
      hasAudio: null,
      createdAt: 1000 + i,
      deletedAt: null,
    }));

    const { container } = render(<AssetLibraryView assets={assets} />);
    expect(container).toBeInTheDocument();
    // In jsdom with 0px clientHeight, virtualizer renders 0 or a small overscan slice, never 5000
    expect(screen.queryAllByRole('button').length).toBeLessThan(100);
  });
});
