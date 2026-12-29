import { describe, expect, it } from "vitest";
import { extractHeadings } from "@/lib/toc";

describe("extractHeadings", () => {
  it("extracts level two and three headings with stable ids", () => {
    const headings = extractHeadings(
      "# Title\n\n## Hello World\n\n### Hello World\n\n```md\n## not a heading\n```",
    );
    expect(headings).toEqual([
      { id: "hello-world", text: "Hello World", level: 2 },
      { id: "hello-world-1", text: "Hello World", level: 3 },
    ]);
  });

  it("ignores plain text and code fences", () => {
    expect(extractHeadings("plain text\n## Real\n```\n## Fake\n```")).toHaveLength(1);
  });
});
