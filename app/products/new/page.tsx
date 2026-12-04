import ProductForm from "../product-form";

export const metadata = { title: "Add laptop | Laptop Ledger" };

export default function AddProductPage() {
  return (
    <section className="page">
      <div className="pageHeading">
        <div>
          <p className="eyebrow">Product details</p>
          <h1>Add a laptop</h1>
          <p className="pageDescription">Enter the product information to add it to your catalogue.</p>
        </div>
      </div>
      <ProductForm />
    </section>
  );
}
