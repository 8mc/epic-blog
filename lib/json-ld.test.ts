import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "@/lib/json-ld";

describe("serializeJsonLd", () => {
  it("escapes characters that can break out of an inline script tag", () => {
    const output = serializeJsonLd({
      headline: '</script><img src=x onerror="alert(1)"> & 测试',
    });

    expect(output).not.toContain("</script>");
    expect(output).toContain("\\u003c/script\\u003e");
    expect(output).toContain("\\u0026");
    expect(JSON.parse(output)).toEqual({
      headline: '</script><img src=x onerror="alert(1)"> & 测试',
    });
  });

  it("escapes Unicode line separators while preserving valid JSON", () => {
    const value = { description: "第一行\u2028第二行\u2029结束" };
    const output = serializeJsonLd(value);

    expect(output).not.toMatch(/[\u2028\u2029]/);
    expect(JSON.parse(output)).toEqual(value);
  });
});
