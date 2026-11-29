export const ZOOM_KEY = "kanban_interface_scale";
export const ZOOM_CHANGED_EVENT = "kanban:zoom-changed";
export const DEFAULT_ZOOM = 1;
export const ZOOM_LEVELS = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3] as const;

const MIN_ZOOM = ZOOM_LEVELS[0];
const MAX_ZOOM = ZOOM_LEVELS[ZOOM_LEVELS.length - 1];

export function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_ZOOM;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
}

/** Steps to the neighbouring preset level, so repeated shortcuts walk the same ladder as other apps. */
export function stepZoom(current: number, direction: 1 | -1): number {
  const value = clampZoom(current);
  if (direction === 1) {
    return ZOOM_LEVELS.find((l) => l > value + 1e-6) ?? MAX_ZOOM;
  }
  return [...ZOOM_LEVELS].reverse().find((l) => l < value - 1e-6) ?? MIN_ZOOM;
}

export function getStoredZoom(): number {
  try {
    const raw = localStorage.getItem(ZOOM_KEY);
    if (raw !== null) return clampZoom(parseFloat(raw));
  } catch {}
  return DEFAULT_ZOOM;
}

/** Maps a zoom shortcut keydown to its action; null when the event is not a zoom shortcut. */
export function zoomShortcutAction(e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey">): "in" | "out" | "reset" | null {
  if (!(e.metaKey || e.ctrlKey) || e.altKey) return null;
  if (e.key === "=" || e.key === "+") return "in";
  if (e.key === "-" || e.key === "_") return "out";
  if (e.key === "0") return "reset";
  return null;
}

async function applyToWebview(zoom: number): Promise<void> {
  try {
    const { isTauri } = await import("@tauri-apps/api/core");
    if (isTauri()) {
      const { getCurrentWebview } = await import("@tauri-apps/api/webview");
      await getCurrentWebview().setZoom(zoom);
      return;
    }
  } catch {}
  // Plain-browser fallback (dev server, e2e): CSS zoom approximates native page zoom.
  document.documentElement.style.zoom = String(zoom);
}

/** Applies and persists the interface scale, and tells open settings UI about it. */
export async function setZoom(value: number): Promise<number> {
  const zoom = clampZoom(value);
  try {
    localStorage.setItem(ZOOM_KEY, String(zoom));
  } catch {}
  await applyToWebview(zoom);
  window.dispatchEvent(new CustomEvent(ZOOM_CHANGED_EVENT, { detail: zoom }));
  return zoom;
}

export function zoomIn(): Promise<number> {
  return setZoom(stepZoom(getStoredZoom(), 1));
}

export function zoomOut(): Promise<number> {
  return setZoom(stepZoom(getStoredZoom(), -1));
}

export function resetZoom(): Promise<number> {
  return setZoom(DEFAULT_ZOOM);
}

/** Restores the saved scale at startup without re-persisting it. */
export function restoreZoom(): Promise<void> {
  const zoom = getStoredZoom();
  return zoom === DEFAULT_ZOOM ? Promise.resolve() : applyToWebview(zoom);
}
