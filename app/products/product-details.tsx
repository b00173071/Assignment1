"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/products";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default function ProductDetails({ productId }: { productId: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${encodeURIComponent(productId)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 404 ? "Laptop not found." : "Unable to load laptop details.");
        return (await response.json()) as Product;
      })
      .then(setProduct)
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Unable to load laptop details."))
      .finally(() => setLoading(false));
  }, [productId]);

  async function deleteProduct() {
    if (!product || !window.confirm(`Delete ${product.model}?`)) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete the laptop.");
      router.push("/products");
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the laptop.");
      setDeleting(false);
    }
  }

  if (loading) return <div className="loadingState">Loading laptop…</div>;
  if (error && !product) return <div className="errorState" role="alert">{error}</div>;
  if (!product) return <div className="emptyState">Laptop not found.</div>;

  return (
    <div className="detailCard">
      <span className="productBrand">{product.brand}</span>
      <h2>{product.model}</h2>
      <p className="detailDescription">{product.description}</p>
      <p className="detailPrice">{formatPrice(product.price)}</p>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <div className="detailActions">
        <Link className="button" href={`/products/${encodeURIComponent(product.id)}/edit`}>Edit laptop</Link>
        <button className="button buttonDanger" disabled={deleting} onClick={deleteProduct} type="button">
          {deleting ? "Deleting…" : "Delete laptop"}
        </button>
        <Link className="button buttonSecondary" href="/products">Back to products</Link>
      </div>
    </div>
  );
}
