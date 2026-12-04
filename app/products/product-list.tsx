"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/products";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load products.");
        return (await response.json()) as Product[];
      })
      .then(setProducts)
      .catch(() => setError("Products could not be loaded. Check the PocketBase connection."))
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return products;
    return products.filter((product) =>
      `${product.brand} ${product.model} ${product.description}`
        .toLocaleLowerCase()
        .includes(needle)
    );
  }, [products, query]);

  return (
    <>
      <div className="toolbar">
        <input
          aria-label="Search products"
          className="searchInput"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search brand, model, or description"
          type="search"
          value={query}
        />
        <span className="mutedText">{products.length} {products.length === 1 ? "laptop" : "laptops"}</span>
      </div>
      {loading ? <div className="loadingState">Loading products…</div> : null}
      {error ? <div className="errorState" role="alert">{error}</div> : null}
      {!loading && !error && filteredProducts.length === 0 ? (
        <div className="emptyState">{query ? "No laptops match that search." : "No products yet. Add your first laptop to get started."}</div>
      ) : null}
      {!loading && !error && filteredProducts.length > 0 ? (
        <div className="productGrid">
          {filteredProducts.map((product) => (
            <article className="productCard" key={product.id}>
              <span className="productBrand">{product.brand}</span>
              <h2>{product.model}</h2>
              <p>{product.description}</p>
              <div className="productCardBottom">
                <span className="price">{formatPrice(product.price)}</span>
                <Link className="textLink" href={`/products/${encodeURIComponent(product.id)}`}>View details <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </>
  );
}
