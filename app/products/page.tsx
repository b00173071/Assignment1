import ProductList from "./product-list";
import Link from "next/link";

export const metadata = { title: "Products | Laptop Ledger" };

export default function ProductsPage() {
  return (
    <section className="page">
      <div className="pageHeading">
        <div>
          <p className="eyebrow">Inventory</p>
          <h1>All laptops</h1>
          <p className="pageDescription">Browse the models currently in your catalogue.</p>
        </div>
        <Link className="button" href="/products/new">Add a laptop <span aria-hidden="true">＋</span></Link>
      </div>
      <ProductList />
    </section>
  );
}
