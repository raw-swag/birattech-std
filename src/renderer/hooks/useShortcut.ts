import { useEffect } from 'react';

export interface ShortcutDef {
  id: string;
  keys: string;
  description: string;
  scope: string;
  handler: (e: KeyboardEvent) => void;
}

const registry = new Map<string, ShortcutDef>();

export function registerShortcut(def: ShortcutDef): () => void {
  for (const existing of registry.values()) {
    if (existing.id !== def.id && existing.keys === def.keys && existing.scope === def.scope) {
      throw new Error(
        `Shortcut conflict: "${def.keys}" in scope "${def.scope}" is already registered by "${existing.id}".`,
      );
    }
  }
  registry.set(def.id, def);
  return () => {
    registry.delete(def.id);
  };
}

export function listShortcuts(): ShortcutDef[] {
  return Array.from(registry.values());
}

export function useShortcut(def: ShortcutDef): void {
  useEffect(() => {
    const unregister = registerShortcut(def);
    const onKeyDown = (e: KeyboardEvent) => {
      const parts: string[] = [];
      if (e.ctrlKey || e.metaKey) parts.push('Mod');
      if (e.shiftKey) parts.push('Shift');
      if (e.altKey) parts.push('Alt');
      parts.push(e.key.toLowerCase());
      if (parts.join('+') === def.keys.toLowerCase()) {
        def.handler(e);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unregister();
    };
  }, [def]);
}
