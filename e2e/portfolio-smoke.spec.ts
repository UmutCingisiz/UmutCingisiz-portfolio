import { expect, test } from "@playwright/test";

test("home page exposes hiring proof and project CTAs", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Umut Cingisiz/i })).toBeVisible();
  await expect(page.getByText("hiring.proof")).toBeVisible();
  await expect(page.getByText("reviewer_path")).toBeVisible();
  await expect(page.getByRole("link", { name: /Projeleri incele/i })).toBeVisible();
});

test("projects page splits the live window from the workbench", async ({ page }) => {
  await page.goto("/projects");

  await expect(page.getByRole("heading", { name: "Projeler", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Yayında", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Geliştiriliyor", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Qid Game/i }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Dyt\. Bilal Ayten/i }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Aras Mali/i }).first()).toBeVisible();
});

test("dyt-web project detail links to live dytbilalayten.com domain", async ({ page }) => {
  await page.goto("/projects/dyt-web");

  await expect(page.getByRole("heading", { name: /Dyt\. Bilal Ayten/i })).toBeVisible();
  const liveLink = page.getByRole("link", { name: /Canlı site/i });
  await expect(liveLink).toBeVisible();
  await expect(liveLink).toHaveAttribute("href", "https://dytbilalayten.com");
});

test("about page renders profile and recruiter FAQ", async ({ page }) => {
  await page.goto("/about");

  await expect(page.getByRole("heading", { name: /Umut Cingisiz/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Sık sorulan sorular/i })).toBeVisible();
});

test("project detail exposes architectural decision cards", async ({ page }) => {
  await page.goto("/projects/portfolio-web");

  await expect(page.getByRole("heading", { name: /Bu portfolyo: Kişisel Web Uygulaması/i })).toBeVisible();
  await expect(page.getByText("architecture.decisions")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Problem → karar → etki/i })).toBeVisible();
  await expect(page.getByText("product.screens")).toBeVisible();
});

test("project gallery lightbox closes with Escape", async ({ page }) => {
  await page.goto("/projects/bloomedu");

  const gallery = page.locator("section").filter({ hasText: "product.screens" });
  const thumb = gallery.getByRole("button").first();
  await expect(thumb).toBeVisible();
  await thumb.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("blog and guestbook public flows are reachable", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.getByRole("heading", { name: "Blog", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Server Actions/i }).first()).toBeVisible();

  await page.goto("/guestbook");
  await expect(page.getByRole("heading", { name: /Ziyaretçi defteri/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /GitHub ile giriş/i })).toBeVisible();
});
