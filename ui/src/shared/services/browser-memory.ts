/**
 * Small choices that are still there after a reload, such as the grid. Never
 * put names, tokens or links here. A browser can forbid it, and then the
 * choices last until the page closes.
 */
const KEY_PREFIX = 'filegrove:';

export function readChoice(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(KEY_PREFIX + key) ?? 'null');
  } catch {
    return null;
  }
}

export function keepChoice(key: string, choice: unknown): void {
  try {
    localStorage.setItem(KEY_PREFIX + key, JSON.stringify(choice));
  } catch {
    // Nothing is lost but the choice.
  }
}
