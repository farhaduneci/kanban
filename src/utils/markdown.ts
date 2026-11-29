import { marked } from "marked";
import DOMPurify from "dompurify";

/**
 * Markdown comes from MCP agents, backup restores and pasted text, so it is untrusted:
 * strip scripts, event handlers and javascript: URLs before it reaches dangerouslySetInnerHTML.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

/**
 * Pre-processes custom callout boxes (e.g., > [!NOTE] or :::info) and renders markdown to HTML.
 */
export function renderMarkdownToHtml(rawMarkdown: string): string {
  if (!rawMarkdown || !rawMarkdown.trim()) return "";

  let text = rawMarkdown;

  // Convert GitHub alert syntax > [!NOTE], > [!TIP], etc. into styled div wrappers
  text = text.replace(
    /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n((?:>.*\n?)*)/gim,
    (_match, type, body) => {
      const cleanBody = body
        .split("\n")
        .map((l: string) => l.replace(/^>\s?/, ""))
        .join("\n");
      return `\n<div class="callout-box callout-${type.toLowerCase()}"><div class="callout-title">${type}</div>\n\n${cleanBody}\n</div>\n`;
    }
  );

  // Convert :::box or :::info syntax
  text = text.replace(
    /:::(info|warning|success|note|danger|box|tip)\s*\n([\s\S]*?):::/gi,
    (_match, type, body) => {
      return `\n<div class="callout-box callout-${type.toLowerCase()}">\n\n${body}\n</div>\n`;
    }
  );

  try {
    marked.setOptions({
      gfm: true,
      breaks: true,
    });
    const parsed = marked.parse(text, { async: false }) as string;
    // Remove disabled from task checkboxes so they can be clicked interactively
    const html = parsed
      .replace(/<input\s+([^>]*?)disabled(?:=""|="disabled")?([^>]*?)type="checkbox"/gi, '<input $1$2type="checkbox"')
      .replace(/<input\s+([^>]*?)type="checkbox"([^>]*?)disabled(?:=""|="disabled")?/gi, '<input $1type="checkbox"$2');
    return sanitizeHtml(html);
  } catch (e) {
    console.error("Markdown parsing error:", e);
    return sanitizeHtml(text);
  }
}
