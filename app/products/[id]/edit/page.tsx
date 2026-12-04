import ProductForm from "../../product-form";

export const metadata = { title: "Edit laptop | Laptop Ledger" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <section className="page">
      <div className="pageHeading">
        <div>
          <p className="eyebrow">Product details</p>
          <h1>Edit laptop</h1>
          <p className="pageDescription">Update the information saved in your catalogue.</p>
        </div>
      </div>
      <ProductForm productId={id} />
    </section>
  );
}
