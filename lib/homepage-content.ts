import "server-only";
import { getRedisClient } from "@/lib/redis";

export interface HomepageContent {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction: string;
  highlights: Array<{ title: string; description: string }>;
  note: string;
}

const HOMEPAGE_CACHE_KEY = "laptop-ledger:homepage:v1";

const initialHomepageContent: HomepageContent = {
  eyebrow: "A simpler way to manage your inventory",
  title: "Every laptop, accounted for.",
  description:
    "Keep your product catalogue in one calm, clear place. Browse the range, update the details, and see your stock at a glance.",
  primaryAction: "Browse laptops",
  secondaryAction: "Add a product",
  highlights: [
    {
      title: "One clear catalogue",
      description: "Find every model, brand, and price from a single product list.",
    },
    {
      title: "Changes stay in sync",
      description: "Create, update, and remove products backed by PocketBase.",
    },
    {
      title: "Stock, at a glance",
      description: "Compare the number of laptops available from each brand.",
    },
  ],
  note: "Product information is stored in PocketBase. This homepage copy is read from Redis.",
};

export async function getHomepageContent(): Promise<HomepageContent> {
  const redis = await getRedisClient();
  let content = await redis.get(HOMEPAGE_CACHE_KEY);

  if (content === null) {
    await redis.set(HOMEPAGE_CACHE_KEY, JSON.stringify(initialHomepageContent), {
      NX: true,
    });
    content = await redis.get(HOMEPAGE_CACHE_KEY);
  }

  if (content === null) {
    throw new Error("Redis did not return the cached homepage content.");
  }

  try {
    const parsed: unknown = JSON.parse(content);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("highlights" in parsed) ||
      !Array.isArray(parsed.highlights)
    ) {
      throw new Error("Cached homepage content has an invalid shape.");
    }

    return parsed as HomepageContent;
  } catch (error) {
    console.error("Could not read homepage content from Redis:", error);
    throw new Error("The Redis homepage content is invalid.");
  }
}
