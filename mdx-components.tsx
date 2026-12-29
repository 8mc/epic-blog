import type { MDXComponents } from "mdx/types";
import { createMDXComponents } from "@/lib/mdx";

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return createMDXComponents(components ?? {});
}
