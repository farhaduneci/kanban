// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { renderMarkdownToHtml } from "../../src/utils/markdown";

describe("markdown rendering is sanitized", () => {
  it("strips event handlers from raw html", () => {
    const html = renderMarkdownToHtml('<img src=x onerror="alert(1)">');
    expect(html).not.toMatch(/onerror/i);
  });

  it("strips script tags", () => {
    expect(renderMarkdownToHtml("<script>alert(1)</script>hi")).not.toMatch(/<script/i);
  });

  it("neutralizes javascript: links", () => {
    expect(renderMarkdownToHtml("[x](javascript:alert(1))")).not.toMatch(/javascript:/i);
  });

  it("keeps normal markdown, callouts and task checkboxes", () => {
    const html = renderMarkdownToHtml("# Title\n\n- [ ] todo\n\n:::info\nhello\n:::\n");
    expect(html).toContain("<h1");
    expect(html).toMatch(/<input[^>]*type="checkbox"/);
    expect(html).toContain("callout-info");
  });
});
