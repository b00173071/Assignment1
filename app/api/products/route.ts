import { NextResponse } from "next/server";
import { authenticate, db } from "@/lib/database";
import type { Product } from "@/lib/products";
import { validateProductInput } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await authenticate();
    const products = await db
      .collection<Product>("products")
      .getFullList({ sort: "brand,model" });
    return NextResponse.json(products);
  } catch (error) {
    console.error("Failed to list products:", error);
    return NextResponse.json(
      { error: "Unable to load products from PocketBase." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const validation = validateProductInput(body);
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    await authenticate();
    const product = await db
      .collection<Product>("products")
      .create(validation.data);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Failed to create product:", error);
    return NextResponse.json(
      { error: "Unable to save the product to PocketBase." },
      { status: 500 }
    );
  }
}
