import { NextResponse } from "next/server";
import { authenticate, db } from "@/lib/database";
import type { Product } from "@/lib/products";
import { validateProductInput } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    await authenticate();
    const product = await db.collection<Product>("products").getOne(id);
    return NextResponse.json(product);
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404
        ? 404
        : 500;
    if (status === 500) console.error(`Failed to load product ${id}:`, error);
    return NextResponse.json(
      { error: status === 404 ? "Product not found." : "Unable to load the product." },
      { status }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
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
      .update(id, validation.data);
    return NextResponse.json(product);
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404
        ? 404
        : 500;
    if (status === 500) console.error(`Failed to update product ${id}:`, error);
    return NextResponse.json(
      { error: status === 404 ? "Product not found." : "Unable to update the product." },
      { status }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    await authenticate();
    await db.collection<Product>("products").delete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404
        ? 404
        : 500;
    if (status === 500) console.error(`Failed to delete product ${id}:`, error);
    return NextResponse.json(
      { error: status === 404 ? "Product not found." : "Unable to delete the product." },
      { status }
    );
  }
}
