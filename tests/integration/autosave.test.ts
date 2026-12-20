import { describe, expect, it } from 'vitest';
import { AutosaveController } from '@shared/timeline/autosave';

describe('AutosaveController', () => {
  it('serializes rapid edits and transitions to saved', async () => {
    const saved: number[] = [];
    const controller = new AutosaveController<number>({
      debounceMs: 10,
      onSave: async (val) => {
        saved.push(val);
      },
    });

    controller.markDirty(1);
    controller.markDirty(2);
    controller.markDirty(3);
    expect(controller.getStatus()).toBe('dirty');

    await controller.flush();
    expect(saved).toEqual([3]);
    expect(controller.getStatus()).toBe('saved');
    controller.dispose();
  });

  it('retries on failure and preserves error state if all retries fail', async () => {
    let attempts = 0;
    const controller = new AutosaveController<string>({
      debounceMs: 10,
      maxRetries: 2,
      onSave: async () => {
        attempts++;
        throw new Error('disk full');
      },
    });

    controller.markDirty('draft');
    await expect(controller.flush()).rejects.toThrow('disk full');
    expect(attempts).toBe(3);
    expect(controller.getStatus()).toBe('error');
    controller.dispose();
  });
});
