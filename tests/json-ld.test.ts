import { describe, expect, test } from "vitest";

import {
  aboutPageGraphJsonLd,
  homePageGraphJsonLd,
  siteGraphJsonLd,
} from "@/lib/json-ld";

function graphTypes(data: Record<string, unknown>): string[] {
  const graph = data["@graph"];
  if (!Array.isArray(graph)) return [];
  return graph
    .map((node) =>
      node && typeof node === "object" && "@type" in node
        ? String((node as { "@type": unknown })["@type"])
        : "",
    )
    .filter(Boolean);
}

describe("structured data graphs", () => {
  test("root site graph stays site-wide without route-only FAQPage or ProfilePage", () => {
    const types = graphTypes(siteGraphJsonLd());
    expect(types).toEqual(["Person", "WebSite"]);
  });

  test("home page graph emits ProfilePage and FAQPage matching visible FAQ", () => {
    const types = graphTypes(homePageGraphJsonLd());
    expect(types).toEqual(["ProfilePage", "FAQPage"]);
  });

  test("about page graph does not duplicate Person from root layout", () => {
    const types = graphTypes(aboutPageGraphJsonLd());
    expect(types).not.toContain("Person");
    expect(types).toContain("ProfilePage");
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("FAQPage");
    expect(types).toContain("WebPage");
  });
});
