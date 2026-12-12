import { describe, expect, test } from "vitest";

import {
  getAllPostsMeta,
  getPostMetaBySlug,
  getPostSlugs,
  getRelatedPosts,
} from "@/lib/content/posts";
import {
  filterProjectsByCategory,
  getAdjacentProjects,
  getAllProjectsMeta,
  getFeaturedProjects,
  getMdxProjectsMeta,
  getProjectMetaBySlug,
  getProjectSlugs,
} from "@/lib/content/projects";
import { mergeProjectMeta } from "@/lib/project-overrides";
import type { ProjectMeta } from "@/lib/content/projects";

const sampleBase: ProjectMeta = {
  slug: "demo",
  title: "Demo",
  description: "Desc",
  date: "2026-01-01",
  tags: ["Next.js"],
  category: "full-stack",
  problem: "P",
  decision: "D",
  impact: "I",
  status: "live",
  featured: true,
};

describe("content loaders", () => {
  test("returns expected project slugs", () => {
    const slugs = getProjectSlugs();
    expect(slugs).toContain("aras-mali");
    expect(slugs).toContain("bloomedu");
    expect(slugs).toContain("dyt-web");
    expect(slugs).toContain("portfolio-web");
    expect(slugs).toContain("qid-game");
    expect(slugs).toContain("zeki-dekorasyon");
  });

  test("dyt-web project is marked live with production domain", async () => {
    const project = await getProjectMetaBySlug("dyt-web");
    expect(project).not.toBeNull();
    expect(project?.status).toBe("live");
    expect(project?.demo).toBe("https://dytbilalayten.com");
    expect(project?.featured).toBe(true);
  });

  test("returns expected blog slugs", () => {
    const slugs = getPostSlugs();
    expect(slugs).toHaveLength(2);
    expect(slugs).toContain("bloomedu-bigg-sureci");
    expect(slugs).toContain("nextjs-server-actions-guvenlik");
  });

  test("project list is sorted by descending date", async () => {
    const projects = await getAllProjectsMeta();
    const dates = projects.map((p) => new Date(p.date).getTime());
    const sorted = [...dates].sort((a, b) => b - a);
    expect(dates).toEqual(sorted);
  });

  test("post list is sorted by descending date", () => {
    const posts = getAllPostsMeta();
    const dates = posts.map((p) => new Date(p.date).getTime());
    const sorted = [...dates].sort((a, b) => b - a);
    expect(dates).toEqual(sorted);
  });

  test("meta lookup returns null for unknown slug and metadata for valid blog slug", async () => {
    expect(await getProjectMetaBySlug("missing-project")).toBeNull();
    expect(getPostMetaBySlug("missing-post")).toBeNull();

    const post = getPostMetaBySlug("nextjs-server-actions-guvenlik");
    expect(post).not.toBeNull();
    expect(post?.slug).toBe("nextjs-server-actions-guvenlik");
    expect(post?.readingMinutes).toBeGreaterThanOrEqual(1);
  });

  test("related posts return peer posts without self and empty for missing slug", () => {
    const related = getRelatedPosts("nextjs-server-actions-guvenlik", 3);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((p) => p.slug !== "nextjs-server-actions-guvenlik")).toBe(true);
    expect(getRelatedPosts("missing-post")).toEqual([]);
  });

  test("featured projects respect limit, spotlight ordering, and non-featured filler", async () => {
    const items = await getFeaturedProjects(3);
    expect(items).toHaveLength(3);
    expect(items.every((p) => p.featured)).toBe(true);
    expect(items.map((p) => p.slug)).toEqual(["qid-game", "bloomedu", "dyt-web"]);

    const expanded = await getFeaturedProjects(5);
    expect(expanded).toHaveLength(5);
    expect(expanded.slice(0, 3).map((p) => p.slug)).toEqual(["qid-game", "bloomedu", "dyt-web"]);
    expect(new Set(expanded.map((p) => p.slug)).size).toBe(5);
  });

  test("category filter, adjacent lookup, and admin MDX baseline behave consistently", async () => {
    const all = await filterProjectsByCategory("all");
    const mobile = await filterProjectsByCategory("mobile");
    expect(mobile.length).toBeGreaterThan(0);
    expect(mobile.every((p) => p.category === "mobile")).toBe(true);
    expect(all.length).toBeGreaterThan(mobile.length);

    const middleSlug = all[1]?.slug ?? "dyt-web";
    const adjacent = await getAdjacentProjects(middleSlug);
    expect(adjacent.prev).not.toBeNull();
    expect(adjacent.next).not.toBeNull();
    expect(await getAdjacentProjects("missing-project")).toEqual({
      prev: null,
      next: null,
    });

    const mdxAll = getMdxProjectsMeta();
    expect(mdxAll.some((p) => p.status === "archived")).toBe(true);
    expect(all.every((p) => p.status !== "archived")).toBe(true);
  });

  test("all project cards expose case-study signals", async () => {
    const projects = await getAllProjectsMeta();

    for (const project of projects) {
      expect(project.problem).toBeTruthy();
      expect(project.decision).toBeTruthy();
      expect(project.impact).toBeTruthy();
      expect(project.status).toBeTruthy();
    }
  });
});

describe("mergeProjectMeta", () => {
  test("returns base when override is missing", () => {
    expect(mergeProjectMeta(sampleBase, null)).toEqual(sampleBase);
    expect(mergeProjectMeta(sampleBase, undefined)).toEqual(sampleBase);
  });

  test("applies status override only", () => {
    const merged = mergeProjectMeta(sampleBase, {
      status: "testing",
      featured: null,
    });
    expect(merged.status).toBe("testing");
    expect(merged.featured).toBe(true);
  });

  test("applies featured override only", () => {
    const merged = mergeProjectMeta(sampleBase, {
      status: null,
      featured: false,
    });
    expect(merged.status).toBe("live");
    expect(merged.featured).toBe(false);
  });

  test("applies both overrides", () => {
    const merged = mergeProjectMeta(sampleBase, {
      status: "in-progress",
      featured: false,
    });
    expect(merged.status).toBe("in-progress");
    expect(merged.featured).toBe(false);
  });
});
