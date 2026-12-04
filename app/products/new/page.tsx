import ProductForm from "../product-form";

export const metadata = { title: "Add laptop" };

export default function AddProductPage() {
  return (
    <section className="page">
      <div className="pageHeading">
        <div>
          <h1>Add laptop</h1>
        </div>
      </div>
      <ProductForm />
    </section>
  );
}
