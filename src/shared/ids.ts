declare const crypto: {
  randomUUID(): string;
};

/**
 * Generates a unique identifier using Web Crypto's randomUUID.
 * Works in both Node/main and browser/renderer environments without Node-only imports.
 */
export function createId(): string {
  return crypto.randomUUID();
}
