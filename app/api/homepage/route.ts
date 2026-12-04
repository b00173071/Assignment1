import { NextResponse } from "next/server";
import { getHomepageContent } from "@/lib/homepage-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getHomepageContent());
  } catch (error) {
    console.error("Failed to load homepage content from Redis:", error);
    return NextResponse.json(
      { error: "Homepage content is unavailable. Check the Redis connection." },
      { status: 503 }
    );
  }
}
