import ProductForm from "../../product-form";

export const metadata = { title: "Edit laptop" };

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
          <h1>Edit laptop</h1>
        </div>
      </div>
      <ProductForm productId={id} />
    </section>
  );
}
