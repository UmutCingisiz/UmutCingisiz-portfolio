import { getRedis } from "@/lib/redis";

const PREFIX = "portfolio:blog:views";

export function blogViewKey(slug: string): string {
  return `${PREFIX}:${slug}`;
}

export async function getBlogViews(slug: string): Promise<number | null> {
  const redis = getRedis();
  if (!redis) return null;

  try {
    const raw = await redis.get<number | string>(blogViewKey(slug));
    if (raw == null) return 0;
    const n = typeof raw === "number" ? raw : Number(raw);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return null;
  }
}

/** Redis yoksa veya geçici olarak erişilemezse hata üretmez; çağıran uygun kod döndürmeli. */
export async function incrementBlogViews(slug: string): Promise<number | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    return await redis.incr(blogViewKey(slug));
  } catch {
    return null;
  }
}

const RESUME_KEY = "portfolio:resume:downloads";

export async function incrementResumeDownloads(): Promise<number | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    return await redis.incr(RESUME_KEY);
  } catch {
    return null;
  }
}
