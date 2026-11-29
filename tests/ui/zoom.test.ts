import { describe, it, expect } from "vitest";
import { clampZoom, stepZoom, zoomShortcutAction, ZOOM_LEVELS } from "../../src/utils/zoom";

describe("interface zoom", () => {
  it("clamps to supported range and rejects NaN", () => {
    expect(clampZoom(0.1)).toBe(0.5);
    expect(clampZoom(9)).toBe(3);
    expect(clampZoom(Number.NaN)).toBe(1);
  });

  it("steps through preset levels in both directions", () => {
    expect(stepZoom(1, 1)).toBe(1.1);
    expect(stepZoom(1, -1)).toBe(0.9);
    expect(stepZoom(1.05, 1)).toBe(1.1);
    expect(stepZoom(1.05, -1)).toBe(1);
  });

  it("stops at the ends", () => {
    expect(stepZoom(3, 1)).toBe(3);
    expect(stepZoom(0.5, -1)).toBe(0.5);
    expect(ZOOM_LEVELS).toContain(1);
  });

  it("maps shortcuts", () => {
    const key = (k: string, extra = {}) => ({ key: k, metaKey: true, ctrlKey: false, altKey: false, ...extra });
    expect(zoomShortcutAction(key("="))).toBe("in");
    expect(zoomShortcutAction(key("+"))).toBe("in");
    expect(zoomShortcutAction(key("-"))).toBe("out");
    expect(zoomShortcutAction(key("0"))).toBe("reset");
    expect(zoomShortcutAction(key("r"))).toBeNull();
    expect(zoomShortcutAction(key("=", { metaKey: false }))).toBeNull();
  });
});
