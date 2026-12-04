"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { PRODUCT_BRANDS, type Product, type ProductBrand } from "@/lib/products";

interface ProductFormProps {
  productId?: string;
}

export default function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const [brand, setBrand] = useState<ProductBrand>("Dell");
  const [model, setModel] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) return;
    let active = true;
    fetch(`/api/products/${encodeURIComponent(productId)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Product could not be loaded.");
        return (await response.json()) as Product;
      })
      .then((product) => {
        if (!active) return;
        setBrand(product.brand);
        setModel(product.model);
        setPrice(String(product.price));
        setDescription(product.description);
      })
      .catch(() => {
        if (active) setError("Product could not be loaded. Check the PocketBase connection.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch(
        productId ? `/api/products/${encodeURIComponent(productId)}` : "/api/products",
        {
          method: productId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brand, model, price, description }),
        }
      );
      const result = (await response.json()) as Product | { error?: string };
      if (!response.ok) {
        throw new Error("error" in result && result.error ? result.error : "Could not save product.");
      }
      const savedProduct = result as Product;
      router.push(`/products/${encodeURIComponent(savedProduct.id)}`);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="loadingState">Loading product…</div>;

  return (
    <div className="formCard">
      <form className="productForm" onSubmit={handleSubmit}>
        {error ? <div className="alert" role="alert">{error}</div> : null}
        <div className="formGrid">
          <div className="formField">
            <label htmlFor="brand">Brand</label>
            <select id="brand" onChange={(event) => setBrand(event.target.value as ProductBrand)} required value={brand}>
              {PRODUCT_BRANDS.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
          <div className="formField">
            <label htmlFor="model">Model</label>
            <input id="model" maxLength={100} onChange={(event) => setModel(event.target.value)} required value={model} />
          </div>
          <div className="formField">
            <label htmlFor="price">Price (€)</label>
            <input id="price" min="0.01" onChange={(event) => setPrice(event.target.value)} required step="0.01" type="number" value={price} />
          </div>
        </div>
        <div className="formField">
          <label htmlFor="description">Description</label>
          <textarea id="description" maxLength={2000} onChange={(event) => setDescription(event.target.value)} required value={description} />
          <span className="fieldHint">{description.length}/2,000 characters</span>
        </div>
        <div className="formActions">
          <button className="button" disabled={saving} type="submit">
            {saving ? "Saving…" : productId ? "Save changes" : "Add laptop"}
          </button>
          <Link className="button buttonSecondary" href={productId ? `/products/${encodeURIComponent(productId)}` : "/products"}>Cancel</Link>
        </div>
      </form>
    </div>
  );
}
