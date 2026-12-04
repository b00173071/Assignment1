import ProductList from "./product-list";
import Link from "next/link";

export const metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <section className="page">
      <div className="pageHeading">
        <div>
          <h1>Products</h1>
        </div>
        <Link className="button" href="/products/new">Add</Link>
      </div>
      <ProductList />
    </section>
  );
}
