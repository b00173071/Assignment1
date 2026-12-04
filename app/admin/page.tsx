"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/products";

const BrandBarChart = dynamic(() => import("./brand-bar-chart"), {
  ssr: false,
  loading: () => <div className="chartLoading">Loading…</div>,
});

const BrandLineChart = dynamic(() => import("./brand-line-chart"), {
  ssr: false,
  loading: () => <div className="chartLoading">Loading…</div>,
});

const BRANDS = ["Dell", "Lenovo", "Acer"] as const;

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load inventory statistics.");
        return (await response.json()) as Product[];
      })
      .then(setProducts)
      .catch(() => setError("Inventory statistics could not be loaded. Check the PocketBase connection."))
      .finally(() => setLoading(false));
  }, []);

  const quantities = useMemo(
    () => BRANDS.map((brand) => ({
      brand,
      count: products.filter((product) => product.brand === brand).length,
    })),
    [products]
  );
  const totalValue = products.reduce((sum, product) => sum + product.price, 0);

  return (
    <section className="page">
      <div className="pageHeading">
        <div>
          <h1>Statistics</h1>
        </div>
      </div>
      {error ? <div className="errorState" role="alert">{error}</div> : null}
      {!error && loading ? <div className="loadingState">Loading inventory statistics…</div> : null}
      {!error && !loading ? (
        <>
          <div className="statsGrid">
            <div className="statCard"><span>Total products</span><strong>{products.length}</strong></div>
            <div className="statCard"><span>Brands</span><strong>{quantities.filter(({ count }) => count > 0).length}</strong></div>
            <div className="statCard"><span>Catalogue value</span><strong>{new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(totalValue)}</strong></div>
          </div>
          <div aria-label="Product quantities by brand" className="brandSummary">
            {quantities.map(({ brand, count }) => (
              <div className="brandSummaryItem" key={brand}>
                <span>{brand}</span>
                <strong aria-label={`${brand} quantity`}>{count}</strong>
              </div>
            ))}
          </div>
          <div className="chartGrid">
            <section aria-label="Bar chart showing quantity of each brand" className="chartCard">
              <h2>By brand</h2>
              <BrandBarChart data={quantities} />
            </section>
            <section aria-label="Line chart showing quantity of each brand" className="chartCard">
              <h2>Comparison</h2>
              <BrandLineChart data={quantities} />
            </section>
          </div>
        </>
      ) : null}
    </section>
  );
}
