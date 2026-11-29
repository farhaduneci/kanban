// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { ConfirmProvider, useConfirm } from "../../src/components/common/ConfirmDialog";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

function setup() {
  let ask!: () => Promise<boolean>;
  const Probe = () => {
    const confirm = useConfirm();
    ask = () => confirm({ title: "Delete X", message: "sure?" });
    return null;
  };
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(<ConfirmProvider><Probe /></ConfirmProvider>));
  return { ask: () => ask(), host };
}

describe("ConfirmProvider", () => {
  it("resolves true on confirm and false on cancel", async () => {
    const { ask } = setup();
    let result!: Promise<boolean>;
    act(() => { result = ask(); });
    expect(document.querySelector('[data-testid="confirm-dialog"]')).not.toBeNull();
    await act(async () => { (document.querySelector('[data-testid="confirm-ok"]') as HTMLElement).click(); });
    expect(await result).toBe(true);
    expect(document.querySelector('[data-testid="confirm-dialog"]')).toBeNull();

    act(() => { result = ask(); });
    await act(async () => { (document.querySelector('[data-testid="confirm-cancel"]') as HTMLElement).click(); });
    expect(await result).toBe(false);
  });
});
